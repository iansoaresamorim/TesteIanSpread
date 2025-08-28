export interface Environment {
  production: boolean;
  apiUrl: string;
  name: string;
  enableDevTools: boolean;
  logLevel: 'debug' | 'info' | 'warn' | 'error';
}

import { environment as devEnv } from './environment';
import { environment as prodEnv } from './environment.prod';

export const getCurrentEnvironment = (): Environment => {
  if (import.meta.env.MODE === 'production') {
    return prodEnv;
  }
  return devEnv;
};

export const env = getCurrentEnvironment();
