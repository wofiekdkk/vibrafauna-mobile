# VibraFauna Mobile — ERI Hardware App

Expo Go companion app for the VibraFauna ERI prototype. The app displays live readings from two MPU6050 IMUs and one SW-420 vibration module connected to an Arduino Uno, through the FastAPI backend on the laptop.

## Hardware and data path

- Arduino Uno connected to the laptop over USB.
- MPU6050 #1 and #2 share I2C (AD0 selects addresses 0x68 and 0x69).
- SW-420 digital output is connected to Arduino D2.
- Serial communication uses 115200 baud.
- Data path: sensors → Arduino Uno → USB serial → FastAPI on laptop → local Wi-Fi → iPhone Expo Go.

## App screens

- **Hardware:** live connection state, accelerometer and gyroscope readings for both MPU6050 modules, and SW-420 state.
- **Alerts:** local movement alert history generated from physical sensor changes. Demo incidents are not shown.
- **Settings:** laptop backend URL and local notification/haptic preferences.

The app polls the backend while in the foreground. Background push notifications are not configured. Thresholds are prototype movement-severity rules, not validated animal identification; the SW-420 is a binary threshold sensor, not a calibrated vibration-intensity meter.

## Start the app on iPhone

Requirements: Node.js/npm, Expo Go, and iPhone and laptop on the same Wi-Fi or phone hotspot.

```powershell
cd D:\vibrafauna-mobile
git pull origin main
npm install
npx expo start -c
```

Scan the QR code in Expo Go. If the old screens remain, fully close Expo Go, stop the Expo terminal with Ctrl+C, then start again using the clean-cache command above and scan the new QR code.

## Start the ERI backend

Keep Arduino connected by USB and close Arduino IDE Serial Monitor. In a separate PowerShell window:

```powershell
cd D:\ERI-Project\backend
.\.venv\Scripts\Activate.ps1
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

Connect the Arduino to the backend using its COM port at 115200 baud. Find the laptop's current Wi-Fi IPv4 address with `ipconfig`. In the app's Settings, enter:

`http://YOUR-LAPTOP-IP:8000`

The last reported laptop address was `172.20.10.5`; use it only if it is still the active Wi-Fi IPv4 address. If it changes, update Settings. Allow Python/Uvicorn through Windows Defender Firewall for Private networks.

Test from iPhone Safari:
- `http://YOUR-LAPTOP-IP:8000/api/health`
- `http://YOUR-LAPTOP-IP:8000/api/sensors`

## Validate the app

```powershell
npm run typecheck
npm run lint
```
