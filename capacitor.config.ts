import type {CapacitorConfig} from '@capacitor/cli';
const config:CapacitorConfig={
  appId:'com.imran.amarjanala',
  appName:'Chokh',
  webDir:'dist',
  backgroundColor:'#07070a',
  android:{allowMixedContent:true},
  server:{androidScheme:'http',cleartext:true},
};
export default config;
