import { initializeApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyDbVRKIivRbqf36FP-N-ELqumvZammb9sk",
  authDomain: "ultra-mobile-652ff.firebaseapp.com",
  projectId: "ultra-mobile-652ff",
  storageBucket: "ultra-mobile-652ff.firebasestorage.app",
  messagingSenderId: "595013417103",
  appId: "1:595013417103:web:ecce68caa74e357fa298fa",
};

const app = getApps().length
  ? getApps()[0]
  : initializeApp(firebaseConfig);

export const auth = getAuth(app);