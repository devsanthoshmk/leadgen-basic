import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.devsanthoshmk.leadgen',
  appName: 'LeadGen',
  webDir: 'dist',
  plugins: {
    CapacitorHttp: {
      enabled: true,
    },
    LocalNotifications: {
      smallIcon: 'ic_notification',
      iconColor: '#E8FF00',
    },
  },
};

export default config;
