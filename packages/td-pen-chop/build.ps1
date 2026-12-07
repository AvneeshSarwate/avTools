# Builds PenInputCHOP.dll with the newest installed MSBuild (VS or Build Tools).
# Usage: .\build.ps1 [-Configuration Release|Debug] [-Toolset v145]
param(
	[ValidateSet('Release', 'Debug')]
	[string]$Configuration = 'Release',
	[string]$Toolset = ''
)
$ErrorActionPreference = 'Stop'

$vswhere = Join-Path ${env:ProgramFiles(x86)} 'Microsoft Visual Studio\Installer\vswhere.exe'
if (-not (Test-Path $vswhere)) { throw 'vswhere.exe not found; install Visual Studio or Build Tools with the C++ workload.' }

$msbuild = & $vswhere -latest -products * -requires Microsoft.VisualStudio.Component.VC.Tools.x86.x64 -find 'MSBuild\**\Bin\MSBuild.exe' | Select-Object -First 1
if (-not $msbuild) { throw 'No MSBuild with the MSVC x64 tools found.' }

$project = Join-Path $PSScriptRoot 'PenInputCHOP.vcxproj'
$msbuildArgs = @($project, '/nologo', '/v:minimal', "/p:Configuration=$Configuration", '/p:Platform=x64')
if ($Toolset) { $msbuildArgs += "/p:PlatformToolset=$Toolset" }

& $msbuild @msbuildArgs
if ($LASTEXITCODE -ne 0) { throw "MSBuild failed with exit code $LASTEXITCODE" }

Write-Host "Built $(Join-Path $PSScriptRoot "build\$Configuration\PenInputCHOP.dll")"
