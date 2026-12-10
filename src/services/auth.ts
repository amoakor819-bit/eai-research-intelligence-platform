/**
 * Authentication Service for Educate Africa Institute (EAI)
 * 
 * Provides:
 * - Real Firebase Authentication (Email/Password, Google OAuth Popup, Auth state persistence)
 * - Firestore User Profile resolution under `users/{firebaseAuthUid}` with safe default 'staff' role
 * - Graceful fallback to Institutional Demo Mode when Firebase is not configured
 */

import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut as firebaseSignOut,
  sendPasswordResetEmail,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { auth, db, isFirebaseInitialized } from './firebase';
import { UserProfile, UserRole } from '../types';
import { getPermissionsForRole } from './permissions';

export interface AuthState {
  isAuthenticated: boolean;
  currentUser: UserProfile | null;
  isDemoMode: boolean;
  firebaseConfigured: boolean;
}

export const INSTITUTIONAL_DEMO_PROFILES: UserProfile[] = [
  {
    id: 'usr-admin-001',
    name: 'Dr. Kwame Mensah-Bonsu',
    title: 'Executive Director & Head of Advocacy Strategy',
    email: 'kwame.mensah@educateafricainstitute.org',
    role: 'administrator',
    department: 'Executive Directorate & Policy Strategy',
    organization: 'Educate Africa Institute (EAI) - NGO',
    orcid: '0000-0002-8819-3211',
    permissions: getPermissionsForRole('administrator'),
  },
  {
    id: 'usr-super-002',
    name: 'Prof. Nana Ama Serwaa',
    title: 'Director of Policy Reform & Ethics',
    email: 'nana.serwaa@educateafricainstitute.org',
    role: 'supervisor',
    department: 'Directorate of Policy Reform & Social Justice',
    organization: 'Educate Africa Institute (EAI) - NGO',
    orcid: '0000-0001-9430-1928',
    permissions: getPermissionsForRole('supervisor'),
  },
  {
    id: 'usr-res-003',
    name: 'Dr. Kofi Boateng',
    title: 'Lead Policy Analyst & Education Research Lead',
    email: 'kofi.boateng@educateafricainstitute.org',
    role: 'researcher',
    department: 'Directorate of Education & AI Initiatives',
    organization: 'Educate Africa Institute (EAI) - NGO',
    orcid: '0000-0003-4512-8876',
    permissions: getPermissionsForRole('researcher'),
  },
  {
    id: 'usr-staff-004',
    name: 'Akosua Appiah',
    title: 'Advocacy Campaigns & Field Documentation Officer',
    email: 'akosua.appiah@educateafricainstitute.org',
    role: 'staff',
    department: 'Advocacy Outreach & Field Records',
    organization: 'Educate Africa Institute (EAI) - NGO',
    orcid: '0009-0007-1123-0941',
    permissions: getPermissionsForRole('staff'),
  },
];

const DEMO_AUTH_STORAGE_KEY = 'eai_authenticated_user_v3';

export { isFirebaseConfigured } from './firebase';

/**
 * Load demo profile from localStorage when explicitly running in Institutional Role Preview
 */
export function loadStoredDemoAuth(): UserProfile | null {
  try {
    const raw = localStorage.getItem(DEMO_AUTH_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...parsed,
        permissions: getPermissionsForRole(parsed.role),
      };
    }
  } catch (e) {
    console.warn('Failed to parse stored demo auth', e);
  }
  return null;
}

export function saveStoredDemoAuth(user: UserProfile | null) {
  try {
    if (user) {
      localStorage.setItem(DEMO_AUTH_STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(DEMO_AUTH_STORAGE_KEY);
    }
  } catch (e) {
    console.warn('Failed to persist demo user auth', e);
  }
}

/**
 * Fetch or bootstrap a user profile in Firestore under `users/{firebaseAuthUid}`.
 * Enforces safe default role 'staff' for new accounts.
 */
export async function getOrCreateFirestoreUserProfile(firebaseUser: FirebaseUser): Promise<UserProfile> {
  if (!db) {
    throw new Error('Firestore is not initialized.');
  }

  const userDocRef = doc(db, 'users', firebaseUser.uid);
  const snap = await getDoc(userDocRef);

  if (snap.exists()) {
    const data = snap.data();
    const role: UserRole = (data.role as UserRole) || 'staff';
    return {
      id: firebaseUser.uid,
      name: data.name || firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Institutional Officer',
      title: data.title || 'Institutional Staff Member',
      email: firebaseUser.email || data.email || '',
      role,
      department: data.department || 'Directorate of Policy, Education & Advocacy',
      organization: data.organization || 'Educate Africa Institute (EAI) - NGO',
      orcid: data.orcid || '',
      avatarUrl: data.avatarUrl || firebaseUser.photoURL || undefined,
      permissions: getPermissionsForRole(role),
    };
  }

  // Create new profile with safe default role 'staff'
  const defaultRole: UserRole = 'staff';
  const newProfileData = {
    id: firebaseUser.uid,
    name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Institutional Staff Member',
    title: 'Advocacy & Operations Staff',
    email: firebaseUser.email || '',
    role: defaultRole,
    department: 'Directorate of Policy, Education & Advocacy',
    organization: 'Educate Africa Institute (EAI) - NGO',
    orcid: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await setDoc(userDocRef, newProfileData);

  return {
    id: firebaseUser.uid,
    name: newProfileData.name,
    title: newProfileData.title,
    email: newProfileData.email,
    role: defaultRole,
    department: newProfileData.department,
    organization: newProfileData.organization,
    orcid: '',
    avatarUrl: firebaseUser.photoURL || undefined,
    permissions: getPermissionsForRole(defaultRole),
  };
}

/**
 * Real Firebase Sign In with Email & Password
 */
export async function signInWithEmail(email: string, pass: string): Promise<UserProfile> {
  if (!auth || !db) {
    throw new Error(Boolean((import.meta as any).env?.PROD) ? 'Firebase Authentication is unavailable. Contact the EAI platform administrator.' : 'Firebase Authentication is not configured. Running in Demo Mode.');
  }
  const cred = await signInWithEmailAndPassword(auth, email, pass);
  return await getOrCreateFirestoreUserProfile(cred.user);
}

/**
 * Real Firebase Sign Up with Email & Password
 * Automatically sets safe default role 'staff'
 */
export async function signUpWithEmail(email: string, pass: string, fullName?: string): Promise<UserProfile> {
  if (!auth || !db) {
    throw new Error(Boolean((import.meta as any).env?.PROD) ? 'Firebase Authentication is unavailable. Contact the EAI platform administrator.' : 'Firebase Authentication is not configured. Running in Demo Mode.');
  }
  const cred = await createUserWithEmailAndPassword(auth, email, pass);
  const user = cred.user;
  
  const userDocRef = doc(db, 'users', user.uid);
  const profileData = {
    id: user.uid,
    name: fullName?.trim() || email.split('@')[0],
    title: 'Research & Operations Staff',
    email: email,
    role: 'staff' as UserRole, // Safe default
    department: 'Directorate of Research & Innovation',
    organization: 'Educate Africa Institute (EAI) - Ghana',
    orcid: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  await setDoc(userDocRef, profileData);

  return {
    id: user.uid,
    name: profileData.name,
    title: profileData.title,
    email: profileData.email,
    role: 'staff',
    department: profileData.department,
    organization: profileData.organization,
    orcid: '',
    permissions: getPermissionsForRole('staff'),
  };
}

/**
 * Real Firebase Google Sign-In via Popup
 */
export async function signInWithGoogle(): Promise<UserProfile> {
  if (!auth || !db) {
    throw new Error(Boolean((import.meta as any).env?.PROD) ? 'Firebase Authentication is unavailable. Contact the EAI platform administrator.' : 'Firebase Authentication is not configured. Running in Demo Mode.');
  }
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  try {
    const cred = await signInWithPopup(auth, provider);
    return await getOrCreateFirestoreUserProfile(cred.user);
  } catch (error: any) {
    if (error?.code === 'auth/unauthorized-domain' || error?.message?.includes('auth/unauthorized-domain')) {
      const hostname = typeof window !== 'undefined' ? window.location.hostname : 'current domain';
      const customErr: any = new Error(
        `Firebase domain unauthorized: "${hostname}" is not yet added to your Firebase project's Authorized Domains.`
      );
      customErr.code = 'auth/unauthorized-domain';
      customErr.domain = hostname;
      customErr.originalError = error;
      throw customErr;
    }
    throw error;
  }
}

/**
 * Password Reset via Firebase Auth
 */
export async function requestPasswordReset(email: string): Promise<void> {
  if (!auth) {
    throw new Error('Firebase Authentication is not configured.');
  }
  await sendPasswordResetEmail(auth, email);
}

/**
 * Sign Out
 */
export async function signOutUser(): Promise<void> {
  if (auth) {
    await firebaseSignOut(auth);
  }
}

/**
 * Subscribe to Auth State changes
 */
export function subscribeToAuthState(
  onUserChanged: (user: UserProfile | null) => void,
  onError?: (err: Error) => void
): () => void {
  if (!isFirebaseInitialized() || !auth) {
    // Demo Mode: immediate emit of stored demo auth
    const demoUser = loadStoredDemoAuth();
    onUserChanged(demoUser);
    return () => {};
  }

  const unsubscribe = onAuthStateChanged(
    auth,
    async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const profile = await getOrCreateFirestoreUserProfile(firebaseUser);
          onUserChanged(profile);
        } catch (err: any) {
          console.error('[EAI Auth] Error fetching user profile:', err);
          if (onError) onError(err);
          // In case profile read failed due to permission or offline, fallback to minimal safe profile
          onUserChanged({
            id: firebaseUser.uid,
            name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Institutional Officer',
            title: 'Advocacy & Operations Staff',
            email: firebaseUser.email || '',
            role: 'staff',
            department: 'Directorate of Policy, Education & Advocacy',
            organization: 'Educate Africa Institute (EAI) - NGO',
            permissions: getPermissionsForRole('staff'),
          });
        }
      } else {
        onUserChanged(null);
      }
    },
    (error) => {
      console.error('[EAI Auth] Auth state listener error:', error);
      if (onError) onError(error);
    }
  );

  return unsubscribe;
}

/**
 * Retrieve verified Firebase ID Token for the currently signed-in user.
 * Returns null if running in demo mode or user is not signed in.
 */
export async function getValidAuthToken(): Promise<string | null> {
  if (auth && auth.currentUser) {
    try {
      return await auth.currentUser.getIdToken();
    } catch (err) {
      console.warn('[EAI Auth] Failed to fetch ID token from Firebase user:', err);
      return null;
    }
  }
  return null;
}

/**
 * Returns HTTP headers including the Authorization Bearer token if user is signed in.
 */
export async function getAuthHeaders(additionalHeaders?: Record<string, string>): Promise<Record<string, string>> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(additionalHeaders || {}),
  };
  const token = await getValidAuthToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}
