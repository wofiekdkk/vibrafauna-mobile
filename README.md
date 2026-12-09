# VibraFauna Mobile

Standalone iOS companion application for VibraFauna.

## Project Structure

- assets/images: App image assets
- assets/icons: SVG icons
- scripts: Development automation
- app: Expo Router screens
- components: Reusable UI components
- constants: Theme and configuration
- hooks: Custom React hooks
- services: API integration layer
- store: Application state
- types: TypeScript types
- utils: Helper functions

## Development

Install dependencies:

```powershell
.\scripts\setup.ps1
```

Start application:

```powershell
.\scripts\start.ps1
```

Start with clean cache:

```powershell
.\scripts\start.ps1 -Clear
```

Start using tunnel:

```powershell
.\scripts\start.ps1 -Tunnel
```

Run validation:

```powershell
.\scripts\check.ps1
```


## Live ERI hardware alerts

The app can poll the ERI FastAPI backend while the app is open/active. In Settings, set the ERI Backend LAN Address to the PC's IPv4 address, for example `http://192.168.1.25:8000`. The example address is not your actual PC address.

On the PC, start the ERI backend bound to the LAN interface:

```powershell
cd D:\ERI-Project\backend
.\.venv\Scripts\Activate.ps1
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

Find the PC IPv4 address with `ipconfig` and use the IPv4 address under the active Wi-Fi adapter. Allow Python/Uvicorn through Windows Defender Firewall on a private network. Keep the phone and PC on the same Wi-Fi. Confirm that opening `http://PC-IP:8000/api/sensors` in the phone browser returns live JSON before testing the app.

Install the matching Expo Notifications package for the project's Expo SDK and refresh the lockfile:

```powershell
npx expo install expo-notifications
npx expo start -c
```

The app generates local notifications and stores physical events while it is active. Mobile polling is paused by iOS/Android when the app is backgrounded or terminated; guaranteed background alerts require an always-running server-side event processor plus Expo Push token registration and a development/production build. Expo Go foreground testing does not prove background push delivery.

### Alert bands (initial demonstration thresholds)

- Green / low: MPU acceleration-vector change from 0.08 g to below 0.16 g.
- Yellow / moderate: 0.16 g to below 0.35 g.
- Red / high: 0.35 g or higher, or SW-420 digital vibration active.
- Black / critical: 0.65 g or higher, or SW-420 and MPU activity in the same poll.

These are uncalibrated movement-severity rules, not animal identification. The SW-420 is a binary threshold output. Alert cooldowns reduce duplicate notifications; not every raw sensor sample becomes a separate alert.
