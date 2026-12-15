# Builds a throwaway .toe whose Execute DAT runs a fixture script on start and
# quits TouchDesigner afterwards, so a test can run without touching the UI.
# Usage: .\make_fixture_toe.ps1 -Script m1_thread_check.py -Out <dir>\fixture.toe [-QuitAfterFrames 300]
param(
	[Parameter(Mandatory)][string]$Script,
	[Parameter(Mandatory)][string]$Out,
	[int]$QuitAfterFrames = 300
)
$ErrorActionPreference = 'Stop'

$tdBin = 'C:\Program Files\Derivative\TouchDesigner\bin'
$repo = Resolve-Path (Join-Path $PSScriptRoot '..\..\..')
$starter = Join-Path $repo 'packages\native-webgpu\native\td\example\Sketch.toe'
$scriptPath = (Resolve-Path (Join-Path $PSScriptRoot $Script)).Path

$outDir = Split-Path -Parent $Out
$name = Split-Path -Leaf $Out
New-Item -ItemType Directory -Force $outDir | Out-Null
Push-Location $outDir
try {
	Remove-Item -Recurse -Force "$name.dir", "$name.toc", $name -ErrorAction SilentlyContinue
	Copy-Item $starter $name
	& (Join-Path $tdBin 'toeexpand.exe') $name | Out-Null
	Remove-Item $name

	# Drop the starter's example component; keep project1 and its bootstrap Execute DAT.
	Remove-Item -Recurse -Force "$name.dir\project1\avtools_sketch_example*"
	$toc = Get-Content "$name.toc" | Where-Object { $_ -notlike 'project1/avtools_sketch_example*' }
	# toecollapse needs LF line endings; CRLF makes it look for ".build`r".
	[IO.File]::WriteAllText("$outDir\$name.toc", (($toc -join "`n") + "`n"))

	# -QuitAfterFrames 0: the fixture script quits TD itself.
	$quitLine = if ($QuitAfterFrames -gt 0) { "`n`trun('project.quit(force=True)', delayFrames=$QuitAfterFrames)" } else { '' }
	$py = @"
def onStart():
	exec(open(r'$scriptPath').read(), globals())$quitLine
	return
"@
	# DAT text file: fixed header, big-endian byte length, UTF-8 body.
	$body = [Text.Encoding]::UTF8.GetBytes($py.Replace("`r`n", "`n"))
	$header = [byte[]](0x32,0x0A,0x2A, 0,0,0,1, 0,0,0,1, 0,0,0,1, 0,0,0,1, 0,0,0,2)
	$len = [BitConverter]::GetBytes([uint32]$body.Length); [Array]::Reverse($len)
	[IO.File]::WriteAllBytes("$outDir\$name.dir\project1\bootstrap.text", $header + $len + $body)

	& (Join-Path $tdBin 'toecollapse.exe') $name | Out-Null
	if (-not (Test-Path $name) -or (Get-Item $name).Length -eq 0) { throw "toecollapse did not produce $name" }
	Remove-Item -Recurse -Force "$name.dir", "$name.toc" -ErrorAction SilentlyContinue
}
finally { Pop-Location }
Write-Host "Fixture: $Out"
