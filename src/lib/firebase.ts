import { getApps, initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY?.trim();
const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim();
const appId = process.env.NEXT_PUBLIC_FIREBASE_APP_ID?.trim();

export const firebaseApp = apiKey && projectId && appId
  ? getApps().find((app) => app.name === "molbhaav-demo")
    ?? initializeApp({ apiKey, projectId, appId }, "molbhaav-demo")
  : null;

export const db = firebaseApp ? getFirestore(firebaseApp) : null;
