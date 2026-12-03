export interface TabRouteConfig {
  name: string;
  title: string;
  subtitle: string;
}

export const TAB_ROUTES: Record<string, TabRouteConfig> = {
  index: {
    name: 'index',
    title: 'Dashboard',
    subtitle: 'Green Valley Farm Bio-Radar Overview',
  },
  monitor: {
    name: 'monitor',
    title: 'Monitor',
    subtitle: 'Live Seismic & Acoustic Array Telemetry',
  },
  incidents: {
    name: 'incidents',
    title: 'Incidents',
    subtitle: 'Intrusion Triage & Threat Response Log',
  },
  cameras: {
    name: 'cameras',
    title: 'Cameras',
    subtitle: 'Optical & Thermal Perimeter Feeds',
  },
  settings: {
    name: 'settings',
    title: 'Settings',
    subtitle: 'System Calibration, Nodes & Demo Controls',
  },
};