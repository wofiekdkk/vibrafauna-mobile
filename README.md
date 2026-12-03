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
