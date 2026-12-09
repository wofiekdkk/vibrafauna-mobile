# VibraFauna Mobile — ERI Hardware Companion

Expo / React Native companion app for the VibraFauna ERI prototype. The live app reads the two MPU6050 modules and SW-420 vibration module through the Arduino Uno and the FastAPI service running on the laptop.

## Real hardware data path

MPU6050 #1 (I2C 0x68) + MPU6050 #2 (I2C 0x69) + SW-420 (Arduino D2) → Arduino Uno USB serial (115200 baud) → FastAPI on laptop (port 8000) → local Wi-Fi → Expo Go app.

The phone does not connect directly to the Arduino USB port. The laptop must remain powered on, the FastAPI process must remain running, and the phone and laptop must be on the same Wi-Fi network or phone hotspot.

## App features

- **Hardware dashboard:** live backend status, request latency, last update, accelerometer and gyroscope values for both MPU6050 modules, temperature readings, and SW-420 digital state.
- **Alerts:** movement and vibration events derived from changes in the physical sensor readings.
- **Connection settings:** editable laptop backend URL, connection test, status, latency, and readable connection errors.
- **Preferences:** local notifications and haptic feedback.

The app polls `GET /api/sensors` while it is in the foreground. Alerts are prototype threshold alerts, not validated animal/species identification. SW-420 is a binary threshold sensor, not a calibrated vibration-intensity meter. Background push notifications and live camera feeds are not part of this hardware companion build.

## Start the FastAPI backend

1. Connect the Arduino Uno to the laptop by USB.
2. Close Arduino IDE Serial Monitor / Serial Plotter so the backend can own the COM port.
3. In PowerShell:

```powershell
cd D:\ERI-Project\backend
.\.venv\Scripts\Activate.ps1
python -m uvicorn main:app --host 0.0.0.0 --port 8000
```

4. In a second PowerShell window, connect the Arduino (replace COM3 if Windows assigned another port):

```powershell
Invoke-RestMethod -Method Post -Uri "http://127.0.0.1:8000/api/connect?port=COM3&baud=115200"
```

5. Find the laptop's current Wi-Fi IPv4 address with `ipconfig`. Do not use the Expo Metro URL's port; the backend uses port 8000.

6. Test the backend from the laptop browser first:

- `http://127.0.0.1:8000/api/health`
- `http://127.0.0.1:8000/api/sensors`

Then test `http://YOUR-LAPTOP-IP:8000/api/sensors` from the phone browser. If it does not open on the phone, check same Wi-Fi, Windows Defender Firewall (allow Python/Uvicorn on Private networks), and that Uvicorn is bound to `0.0.0.0`.

## Start the Expo app

Open a separate PowerShell window:

```powershell
cd D:\VibraFauna-Mobile
npm install
npx expo-doctor
npx expo start --clear
```

Scan the QR code with Expo Go. Keep both the backend and Metro terminals running.

## Connection troubleshooting

- In the app, open **Settings → Laptop backend URL** and enter `http://YOUR-LAPTOP-IP:8000`.
- Use the laptop's current Wi-Fi IPv4 address; it may change when the network changes. The previously observed `172.20.10.5` is only valid if `ipconfig` still shows it.
- Tap **Test backend connection**. The app also polls `/api/sensors` once per second while open.
- If the phone browser cannot open the API URL, fix network/firewall/backend access before changing Expo settings. Expo Metro and the FastAPI backend are separate services.
- If the API opens on the phone but the app is offline, check the URL saved in app Settings and restart Expo after any dependency/configuration change.

## Validate

```powershell
npm run typecheck
npm run lint
npx expo-doctor
```
