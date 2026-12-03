$ErrorActionPreference = "Stop"
Set-Location -Path (Split-Path -Parent $PSScriptRoot)

Write-Host "Installing VibraFauna Mobile dependencies..." -ForegroundColor Cyan

npm install
if ($LASTEXITCODE -ne 0) { throw "npm install failed." }

npx expo install expo-router react-native-safe-area-context react-native-screens expo-linking expo-constants expo-status-bar react-native-svg expo-linear-gradient expo-haptics expo-secure-store expo-font expo-splash-screen expo-system-ui react-native-gesture-handler react-native-reanimated

if ($LASTEXITCODE -ne 0) { throw "Expo dependencies installation failed." }

Write-Host "Dependency installation complete!" -ForegroundColor Green
