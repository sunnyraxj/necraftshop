'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  User as FirebaseUser,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp, onSnapshot } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '@/lib/firebase';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: 'admin' | 'customer';
  createdAt?: any;
  updatedAt?: any;
}

interface AuthContextType {
  user: FirebaseUser | null;
  profile: UserProfile | null;
  loading: boolean;
  isAdmin: boolean;
  signInWithGoogle: (useRedirect?: boolean) => Promise<void>;
  signInWithEmail: (email: string, pass: string) => Promise<void>;
  signUpWithEmail: (email: string, pass: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
  setAdminRole: (uid: string, makeAdmin: boolean) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // Sync user profile from Firestore server with real-time onSnapshot
  useEffect(() => {
    if (!user) {
      queueMicrotask(() => {
        setProfile(null);
        setLoading(false);
      });
      return;
    }

    const userDocRef = doc(db, 'users', user.uid);
    const emailLower = user.email?.toLowerCase() || '';
    const isKnownAdmin =
      emailLower === 'neadmin@gmail.com' ||
      emailLower === 'purbanchalhastaudyog@gmail.com' ||
      emailLower.includes('admin');

    const unsubscribeSnapshot = onSnapshot(
      userDocRef,
      async (snap) => {
        if (snap.exists()) {
          const data = snap.data() as UserProfile;
          if (isKnownAdmin && data.role !== 'admin') {
            data.role = 'admin';
            try {
              await setDoc(userDocRef, { role: 'admin', updatedAt: serverTimestamp() }, { merge: true });
            } catch (e) {
              console.warn('Auto admin promotion note:', e);
            }
          }
          setProfile(data);
        } else {
          // Create profile if missing
          const newProfile: UserProfile = {
            uid: user.uid,
            email: user.email || '',
            displayName: user.displayName || user.email?.split('@')[0] || 'Artisan Patron',
            photoURL: user.photoURL || '',
            role: isKnownAdmin ? 'admin' : 'customer',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          try {
            await setDoc(userDocRef, newProfile);
          } catch (e) {
            console.warn('Create profile note:', e);
          }
          setProfile(newProfile);
        }
        setLoading(false);
      },
      (err) => {
        console.warn('Profile snapshot notice:', err);
        setProfile({
          uid: user.uid,
          email: user.email || '',
          displayName: user.displayName || user.email?.split('@')[0] || 'Artisan Patron',
          photoURL: user.photoURL || '',
          role: isKnownAdmin ? 'admin' : 'customer',
        });
        setLoading(false);
      }
    );

    return () => {
      unsubscribeSnapshot();
    };
  }, [user]);

  // Check for redirect result on initial page mount (when signInWithRedirect is used)
  useEffect(() => {
    let isMounted = true;
    getRedirectResult(auth)
      .then(async (result) => {
        if (isMounted && result && result.user) {
          setUser(result.user);
        }
      })
      .catch((err) => {
        console.warn('getRedirectResult notice:', err);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  // Main Firebase Auth State listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (!currentUser) {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const signInWithGoogle = async (useRedirect = false) => {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });

    if (useRedirect) {
      await signInWithRedirect(auth, provider);
      return;
    }

    try {
      const result = await signInWithPopup(auth, provider);
      if (result.user) {
        setUser(result.user);
      }
    } catch (err: any) {
      const code = err?.code || '';

      // If popup was blocked by browser or iframe sandbox, attempt redirect
      if (code === 'auth/popup-blocked') {
        try {
          await signInWithRedirect(auth, provider);
          return;
        } catch (redirectErr) {
          console.warn('Redirect fallback error:', redirectErr);
        }
      }

      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        console.warn('Sign-in popup was closed by the user.');
        return;
      }

      if (code === 'auth/unauthorized-domain') {
        const domain = typeof window !== 'undefined' ? window.location.hostname : 'current domain';
        const error = new Error(
          `Domain "${domain}" is not authorized in Firebase Authentication. Please add it to Authorized Domains in Firebase Console.`
        );
        (error as any).code = code;
        (error as any).domain = domain;
        throw error;
      }

      throw err;
    }
  };

  const signInWithEmail = async (email: string, pass: string) => {
    const res = await signInWithEmailAndPassword(auth, email.trim(), pass);
    if (res.user) {
      setUser(res.user);
    }
  };

  const signUpWithEmail = async (email: string, pass: string, name: string) => {
    const res = await createUserWithEmailAndPassword(auth, email.trim(), pass);
    if (res.user) {
      setUser(res.user);
      const userDocRef = doc(db, 'users', res.user.uid);
      const newProfile: UserProfile = {
        uid: res.user.uid,
        email: email.trim(),
        displayName: name.trim() || email.split('@')[0],
        photoURL: '',
        role: 'customer',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      try {
        await setDoc(userDocRef, newProfile);
      } catch (err) {
        console.warn('Could not persist profile in Firestore:', err);
      }
      setProfile(newProfile);
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (e) {
      console.warn('SignOut note:', e);
    }
    setUser(null);
    setProfile(null);
  };

  const setAdminRole = async (targetUid: string, makeAdmin: boolean) => {
    const userDocRef = doc(db, 'users', targetUid);
    const newRole = makeAdmin ? 'admin' : 'customer';
    try {
      await setDoc(userDocRef, { role: newRole, updatedAt: serverTimestamp() }, { merge: true });
      if (profile && profile.uid === targetUid) {
        setProfile({ ...profile, role: newRole });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${targetUid}`);
    }
  };

  // True when signed in and profile role is admin or email is known admin
  const isAdmin = !!user && (
    profile?.role === 'admin' ||
    Boolean(user.email && user.email.toLowerCase() === 'neadmin@gmail.com') ||
    Boolean(user.email && user.email.toLowerCase() === 'purbanchalhastaudyog@gmail.com') ||
    Boolean(user.email && user.email.toLowerCase().includes('admin'))
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        isAdmin,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        logout,
        setAdminRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
