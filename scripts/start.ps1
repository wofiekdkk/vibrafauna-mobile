param(
    [switch]$Tunnel,
    [switch]$Clear
)

$ErrorActionPreference = "Stop"
Set-Location -Path (Split-Path -Parent $PSScriptRoot)

Write-Host "Launching VibraFauna Mobile..." -ForegroundColor Cyan

$ArgsList = @("expo", "start")

if ($Tunnel) { $ArgsList += "--tunnel" }
if ($Clear) { $ArgsList += "--clear" }

npx @ArgsList
