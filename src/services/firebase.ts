/**
 * Firebase Integration Layer for Educate Africa Institute (EAI) Research Platform
 * 
 * Supports:
 * 1. Live Production Mode: Real Firebase Authentication & Cloud Firestore synchronization
 *    when VITE_FIREBASE_* environment variables are supplied.
 * 2. Institutional Demo Mode: Seamless local persistence and role-based simulation
 *    when running without Firebase cloud credentials.
 */

import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore, doc, getDocFromServer } from 'firebase/firestore';

export interface FirebaseConfigStatus {
  isConfigured: boolean;
  isInitialized: boolean;
  apiKeySet: boolean;
  projectIdSet: boolean;
  authDomainSet: boolean;
  statusMessage: string;
}

// Helper to detect if a variable was accidentally populated with an API key (starts with AIzaSy)
function sanitizeConfigValue(val: any, fallback: string): string {
  if (!val || typeof val !== 'string') return fallback;
  const trimmed = val.trim();
  // If the user or environment mistakenly pasted the API key into this field, use the project fallback
  if (trimmed.startsWith('AIzaSy') || trimmed.length === 0) {
    return fallback;
  }
  return trimmed;
}

function sanitizeOptionalValue(val: any, fallback?: string): string | undefined {
  if (!val || typeof val !== 'string') return fallback;
  const trimmed = val.trim();
  if (trimmed.startsWith('AIzaSy') || trimmed.length === 0) {
    return fallback;
  }
  return trimmed;
}

// Safely extract Vite environment variables with automatic sanitization
const env =
  (typeof import.meta !== 'undefined' && (import.meta as any).env) ||
  (typeof process !== 'undefined' && process.env) ||
  {};
const rawApiKey = env.VITE_FIREBASE_API_KEY;
const rawAuthDomain = env.VITE_FIREBASE_AUTH_DOMAIN;
const rawProjectId = env.VITE_FIREBASE_PROJECT_ID;
const rawStorageBucket = env.VITE_FIREBASE_STORAGE_BUCKET;
const rawMessagingSenderId = env.VITE_FIREBASE_MESSAGING_SENDER_ID;
const rawAppId = env.VITE_FIREBASE_APP_ID;
const rawMeasurementId = env.VITE_FIREBASE_MEASUREMENT_ID;

const apiKey = rawApiKey && typeof rawApiKey === 'string' && rawApiKey.trim() !== 'MY_FIREBASE_API_KEY'
  ? rawApiKey.trim()
  : '';

const projectId = sanitizeConfigValue(rawProjectId, 'eai-ai');
const authDomain = sanitizeConfigValue(rawAuthDomain, `${projectId}.firebaseapp.com`);
const storageBucket = sanitizeConfigValue(rawStorageBucket, `${projectId}.firebasestorage.app`);
const messagingSenderId = sanitizeOptionalValue(rawMessagingSenderId, '26450160611');
const appId = sanitizeOptionalValue(rawAppId, '1:26450160611:web:eai-ai');
const measurementId = sanitizeOptionalValue(rawMeasurementId, 'G-59220MDT7G');

export const hasFirebaseConfig = Boolean(
  apiKey &&
  projectId &&
  typeof apiKey === 'string' &&
  apiKey.trim().length > 0 &&
  apiKey !== 'MY_FIREBASE_API_KEY'
);

let firebaseAppInstance: FirebaseApp | null = null;
let firebaseAuthInstance: Auth | null = null;
let firestoreDbInstance: Firestore | null = null;
let initError: string | null = null;

if (hasFirebaseConfig) {
  try {
    if (!getApps().length) {
      firebaseAppInstance = initializeApp({
        apiKey,
        authDomain: authDomain || `${projectId}.firebaseapp.com`,
        projectId,
        storageBucket: storageBucket || `${projectId}.appspot.com`,
        messagingSenderId,
        appId,
        measurementId,
      });
    } else {
      firebaseAppInstance = getApp();
    }

    firebaseAuthInstance = getAuth(firebaseAppInstance);
    firestoreDbInstance = getFirestore(firebaseAppInstance);
  } catch (err: any) {
    initError = err?.message || 'Initialization failed';
    console.error('[EAI Firebase] Initialization failed gracefully:', initError);
    firebaseAppInstance = null;
    firebaseAuthInstance = null;
    firestoreDbInstance = null;
  }
}

export const app: FirebaseApp | null = firebaseAppInstance;
export const auth: Auth | null = firebaseAuthInstance;
export const db: Firestore | null = firestoreDbInstance;

export function isFirebaseConfigured(): boolean {
  return hasFirebaseConfig;
}

export function isFirebaseInitialized(): boolean {
  return Boolean(firebaseAppInstance && firebaseAuthInstance && firestoreDbInstance);
}

export function getFirebaseStatus(): FirebaseConfigStatus {
  const isInit = isFirebaseInitialized();
  return {
    isConfigured: hasFirebaseConfig,
    isInitialized: isInit,
    apiKeySet: Boolean(apiKey),
    projectIdSet: Boolean(projectId),
    authDomainSet: Boolean(authDomain),
    statusMessage: isInit
      ? `Connected to Firebase project: ${projectId}`
      : hasFirebaseConfig
      ? `Firebase config detected but initialization failed: ${initError}`
      : Boolean((import.meta as any).env?.PROD)
      ? 'Firebase is not initialized. Production mode requires valid Firebase configuration; demo persistence is disabled.'
      : 'Demo Mode: Running locally. Add VITE_FIREBASE_* environment variables to activate cloud persistence.',
  };
}

export async function testConnection(): Promise<boolean> {
  if (!firestoreDbInstance) return false;
  try {
    await getDocFromServer(doc(firestoreDbInstance, 'test', 'connection'));
    return true;
  } catch (error: any) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('[EAI Firebase] Firestore is offline or check network configuration.');
    }
    return false;
  }
}

// Error Handling Specification
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const currentAuthUser = firebaseAuthInstance?.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: currentAuthUser?.uid ?? null,
      email: currentAuthUser?.email ?? null,
      emailVerified: currentAuthUser?.emailVerified ?? null,
      isAnonymous: currentAuthUser?.isAnonymous ?? null,
    },
    operationType,
    path,
  };
  console.error('[EAI Firestore Error]:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}
