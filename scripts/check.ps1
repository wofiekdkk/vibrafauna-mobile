$ErrorActionPreference = "Stop"
Set-Location -Path (Split-Path -Parent $PSScriptRoot)

Write-Host "Checking TypeScript..." -ForegroundColor Cyan

npx tsc --noEmit
if ($LASTEXITCODE -ne 0) { throw "TypeScript check failed." }

Write-Host "Checking ESLint..." -ForegroundColor Cyan

npx eslint . --ext .ts,.tsx
if ($LASTEXITCODE -ne 0) { throw "ESLint check failed." }

Write-Host "Checking Expo..." -ForegroundColor Cyan

npx expo-doctor
if ($LASTEXITCODE -ne 0) { throw "Expo Doctor reported an issue." }

Write-Host "All checks completed!" -ForegroundColor Green
