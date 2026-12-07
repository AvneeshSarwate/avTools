# Opens a fixture .toe in a separate TouchDesigner instance and waits for it to
# quit (the fixture quits itself) or for the timeout. Other open TD windows are
# left alone.
# Usage: .\run_fixture.ps1 -Toe <path>\m1.toe -Result m1_result.json [-TimeoutSec 120]
param(
	[Parameter(Mandatory)][string]$Toe,
	[Parameter(Mandatory)][string]$Result,
	[int]$TimeoutSec = 120
)
$ErrorActionPreference = 'Stop'

$resultPath = Join-Path $PSScriptRoot $Result
Remove-Item $resultPath -ErrorAction SilentlyContinue

$td = Start-Process -PassThru 'C:\Program Files\Derivative\TouchDesigner\bin\TouchDesigner.exe' -ArgumentList "`"$Toe`""
if (-not $td.WaitForExit($TimeoutSec * 1000)) {
	Write-Warning "TouchDesigner (pid $($td.Id)) still running after $TimeoutSec s; a dialog may be waiting. Leaving it open."
}
else {
	Write-Host "TouchDesigner exited with code $($td.ExitCode)"
}

if (Test-Path $resultPath) { Get-Content $resultPath }
else { Write-Warning "No result at $resultPath" }
