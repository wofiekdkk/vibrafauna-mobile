# VibraFauna Mobile — ERI Hardware App

Expo / React Native companion for the VibraFauna ERI prototype. It displays readings from two MPU6050 IMUs and one SW-420 vibration module connected to an Arduino Uno through the FastAPI backend on the laptop.

## Hardware and data path

- Arduino Uno connected to the laptop over USB.
- MPU6050 #1 and #2 share I2C (AD0 selects addresses 0x68 and 0x69).
- SW-420 digital output is connected to Arduino D2.
- Serial communication uses 115200 baud.
- Data path: sensors → Arduino Uno → USB serial → FastAPI backend → local Wi-Fi → iPhone.

## App screens

- **Hardware:** live readings, sensor connection status, adjustable simulator map coordinates, startle-response setting, and one-shot south-gate sensor demo.
- **Monitor:** detailed acceleration, angular-velocity, temperature, and SW-420 digital-state readouts.
- **Alerts:** local movement alert history generated from physical sensor changes. Demo incidents are not shown.
- **Settings:** laptop backend URL, local notification/haptic preferences, and startle-response control.

Sensor coordinates are illustrative simulator coordinates, stored in iOS secure storage. They are not GPS coordinates or verified physical mounting measurements.

The gate workflow is a one-shot demo: arm it, then the next MPU6050 acceleration change or SW-420 threshold event creates a **simulated gate-exit alert**. It does not identify a cow, measure its direction, or prove a real animal crossed the gate. The optional startle-response setting gates ordinary movement alerts and simulated response behavior; it does not operate a physical deterrent.

The app polls the backend while in the foreground. Local notifications can be generated on the device while the app is active. Remote/background push delivery is not configured. MPU6050 movement thresholds are prototype rules, not validated animal identification; SW-420 is a binary threshold output, not a calibrated vibration-intensity meter.

## Start the app on iPhone

Requirements: Node.js/npm, Expo Go, and iPhone and laptop on the same Wi-Fi or phone hotspot.

```powershell
cd D:\vibrafauna-mobile
git checkout feature/eri-sensor-gate-workflow
git pull origin feature/eri-sensor-gate-workflow
npm install
npx expo start -c
```

Scan the QR code in Expo Go. If old screens remain, fully close Expo Go, stop the Expo terminal with Ctrl+C, then restart with the clean-cache command.

## Start the ERI backend

Keep Arduino connected by USB and close Arduino IDE Serial Monitor. In a separate PowerShell window:

```powershell
cd D:\ERI-Project\backend
.\.venv\Scripts\Activate.ps1
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

Connect the Arduino to the backend using its COM port at 115200 baud. Find the laptop's current Wi-Fi IPv4 address with `ipconfig`. In the app's Settings, enter:

`http://YOUR-LAPTOP-IP:8000`

Test from iPhone Safari:
- `http://YOUR-LAPTOP-IP:8000/api/health`
- `http://YOUR-LAPTOP-IP:8000/api/sensors`

## Validate the app

```powershell
npm run typecheck
npm run lint
```

The repository changes are implemented remotely; run these checks locally after checking out the feature branch. A simulator, device, and live hardware test are still required to validate actual iPhone behavior.
