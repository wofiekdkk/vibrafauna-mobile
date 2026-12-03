$ErrorActionPreference = "Stop"
Set-Location -Path (Split-Path -Parent $PSScriptRoot)

Write-Host "Clearing Expo and Metro cache..." -ForegroundColor Yellow

if (Test-Path ".expo") {
    Remove-Item -Recurse -Force ".expo"
}

if (Test-Path "node_modules.cache") {
    Remove-Item -Recurse -Force "node_modules.cache"
}

npx expo start --clear
