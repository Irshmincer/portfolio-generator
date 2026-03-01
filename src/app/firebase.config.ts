import { initializeApp, getApp, getApps } from 'firebase/app';
import { environment } from '../environments/environment';

export const getFirebaseApp = () => {
  if (getApps().length > 0) {
    return getApp();
  }

  return initializeApp(environment.firebase);
};
