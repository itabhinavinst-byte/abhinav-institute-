/**
 * AITM Firebase Configuration
 * ---------------------------------------------------------------------------
 * Paste your Firebase Web App credentials from:
 * Firebase Console -> Project Settings -> General -> Your apps -> SDK setup
 *
 * When real credentials are pasted here (or provided via VITE_FIREBASE_* env vars),
 * AITM's contentStore automatically syncs all CMS edits in real time via Firestore
 * and uploads media/PDF files to Firebase Storage so changes appear immediately for
 * all visitors.
 *
 * Until keys are provided, the site automatically falls back to browser localStorage
 * (with compressed WebP base64 images) so both the public site and /admin CMS work
 * completely out of the box in preview.
 */

import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getStorage, type FirebaseStorage } from 'firebase/storage';

export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'YOUR_FIREBASE_API_KEY',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'YOUR_PROJECT_ID.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'YOUR_PROJECT_ID',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'YOUR_PROJECT_ID.appspot.com',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || 'YOUR_MESSAGING_SENDER_ID',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || 'YOUR_FIREBASE_APP_ID',
};

export function isFirebaseConfigured(): boolean {
  return Boolean(
    firebaseConfig.apiKey &&
      !firebaseConfig.apiKey.startsWith('YOUR_') &&
      firebaseConfig.projectId &&
      !firebaseConfig.projectId.startsWith('YOUR_')
  );
}

let appInstance: FirebaseApp | null = null;
let dbInstance: Firestore | null = null;
let storageInstance: FirebaseStorage | null = null;

export function getFirebaseServices(): {
  app: FirebaseApp;
  db: Firestore;
  storage: FirebaseStorage;
} | null {
  if (!isFirebaseConfigured()) {
    return null;
  }
  try {
    if (!appInstance) {
      appInstance = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
    }
    if (!dbInstance) {
      dbInstance = getFirestore(appInstance);
    }
    if (!storageInstance) {
      storageInstance = getStorage(appInstance);
    }
    return { app: appInstance, db: dbInstance, storage: storageInstance };
  } catch (err) {
    console.warn('Firebase initialization failed; falling back to localStorage.', err);
    return null;
  }
}
