# VibraFauna Mobile — ERI Hardware Companion

Expo Go companion app for the VibraFauna ERI prototype. It displays live readings from two MPU6050 IMUs and one SW-420 digital vibration module connected to an Arduino Uno through the FastAPI backend.

## Physical hardware data path

Arduino Uno (USB serial) → FastAPI gateway on laptop → local Wi-Fi → iPhone running Expo Go.

- MPU6050 modules share I2C (AD0 selects addresses 0x68 and 0x69).
- SW-420 digital output is connected to Arduino D2.
- Serial communication uses 115200 baud.
- The app reads `/api/sensors` from the configured backend endpoint.

## App screens

- **Hardware:** gateway state, latest accelerometer and gyroscope values, and SW-420 state.
- **Monitor:** live MPU6050 acceleration values, simple per-packet signal bars, sensor availability and SW-420 status. It uses received telemetry only; no generated waveform is represented as physical data.
- **Alerts:** event history generated from changes in physical sensor readings. Events indicate movement/vibration only; they do not confirm an animal species.
- **Settings:** laptop backend URL, local notification and haptic preferences.

Polling and local notifications operate while the app is foregrounded. Background push notifications are not configured. The SW-420 is a binary threshold sensor, not a calibrated vibration-intensity meter. Movement thresholds are prototype rules and must be calibrated against field recordings before making animal-identification claims.

## Run on Windows

Requirements: Node.js/npm, Expo Go, and laptop + iPhone on the same Wi-Fi network or phone hotspot.

```powershell
cd D:\vibrafauna-mobile
git pull origin main
npm install
npx expo start -c
```

Scan the QR code in Expo Go. Fully close Expo Go and restart Expo with `-c` if a stale bundle is shown.

## Start the ERI backend

Keep Arduino connected by USB and close Arduino IDE Serial Monitor. In a separate PowerShell window:

```powershell
cd D:\ERI-Project\backend
.\.venv\Scripts\Activate.ps1
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

Connect Arduino to the backend using its COM port at 115200 baud. Find the laptop's current Wi-Fi IPv4 address with `ipconfig`. In app Settings, enter `http://YOUR-LAPTOP-IP:8000`. The phone and laptop must share a network. Allow Python/Uvicorn through Windows Defender Firewall for Private networks.

Check the backend from iPhone Safari:
- `http://YOUR-LAPTOP-IP:8000/api/health`
- `http://YOUR-LAPTOP-IP:8000/api/sensors`

## Validate

```powershell
npm run check
```
