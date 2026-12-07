<#
.SYNOPSIS
    Creates and configures the LogHawk AI development environment on Windows.
#>

$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $PSScriptRoot
$venvPath = Join-Path $projectRoot ".venv"
$requirementsPath = Join-Path $projectRoot "requirements.txt"

if (-not (Test-Path -LiteralPath $venvPath)) {
    python -m venv $venvPath
}

& (Join-Path $venvPath "Scripts\Activate.ps1")
python -m pip install --upgrade pip
python -m pip install -r $requirementsPath
