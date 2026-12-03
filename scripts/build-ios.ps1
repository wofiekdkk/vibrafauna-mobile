param(
    [ValidateSet("development", "preview", "production")]
    [string]$Profile = "preview"
)

$ErrorActionPreference = "Stop"

Set-Location (Split-Path -Parent $PSScriptRoot)

Write-Host "`n=== VIBRAFAUNA IOS CLOUD BUILD ===" -ForegroundColor Cyan
Write-Host "Profile: $Profile" -ForegroundColor Cyan

if (-not (Test-Path "app.json")) {
    throw "app.json not found."
}

if (-not (Test-Path "eas.json")) {
    throw "eas.json not found."
}

$App = Get-Content "app.json" -Raw | ConvertFrom-Json
$ProjectId = $App.expo.extra.eas.projectId

if ([string]::IsNullOrWhiteSpace($ProjectId)) {
    Write-Host "`nEAS project is not linked yet." -ForegroundColor Yellow
    Write-Host "Initialize it with:"
    Write-Host "npx eas-cli@latest init" -ForegroundColor White
    throw "Missing EAS project ID. No build was started."
}

if ([string]::IsNullOrWhiteSpace($App.expo.ios.bundleIdentifier)) {
    throw "Missing iOS bundle identifier."
}

Write-Host "App: $($App.expo.name)" -ForegroundColor Green
Write-Host "Bundle ID: $($App.expo.ios.bundleIdentifier)" -ForegroundColor Green
Write-Host "EAS Project ID: $ProjectId" -ForegroundColor Green

Write-Host "`nChecking EAS CLI..." -ForegroundColor Cyan
& npx --yes eas-cli@latest --version

if ($LASTEXITCODE -ne 0) {
    throw "Unable to run EAS CLI."
}

Write-Host "`nStarting iOS cloud build..." -ForegroundColor Cyan
Write-Host "EAS may ask you to sign in or configure Apple credentials." -ForegroundColor Yellow

& npx --yes eas-cli@latest build --platform ios --profile $Profile

if ($LASTEXITCODE -ne 0) {
    throw "EAS iOS build failed. Review the EAS output."
}

Write-Host "`nEAS BUILD COMMAND COMPLETED." -ForegroundColor Green
Write-Host "Check the EAS build dashboard for the actual build result."
