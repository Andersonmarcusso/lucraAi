
import { initializeApp, getApps, App as FirebaseAdminApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import type { Profile } from '@/lib/types';

// This function initializes Firebase Admin.
// It's safe to be in a separate file, and doesn't need 'use server'.
export function getFirebaseAdminApp(): FirebaseAdminApp {
  if (getApps().length > 0) {
    return getApps()[0];
  }
  
  // Check if the service account key is available in environment variables
  const serviceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;

  if (serviceAccountKey) {
    try {
      const serviceAccount = JSON.parse(serviceAccountKey);
      return initializeApp({
        credential: cert(serviceAccount)
      });
    } catch (e) {
      console.error("Failed to parse FIREBASE_SERVICE_ACCOUNT_KEY:", e);
      throw new Error("Could not initialize Firebase Admin SDK. Service account key is invalid.");
    }
  }

  // Fallback for environments where the SDK can auto-discover credentials (like Google Cloud Functions)
  console.log("No FIREBASE_SERVICE_ACCOUNT_KEY found, attempting to initialize with default credentials.");
  return initializeApp();
}

/**
 * Checks if a user has the 'admin' role based on their UID.
 * This is a secure, server-side check.
 * @param uid The user's UID.
 * @returns A promise that resolves to true if the user is an admin, false otherwise.
 */
export async function verifyAdmin(uid: string): Promise<boolean> {
    try {
        const adminApp = getFirebaseAdminApp();
        const db = getFirestore(adminApp);
        const profileRef = db.doc(`profiles/${uid}`);
        const profileSnap = await profileRef.get();

        if (!profileSnap.exists) {
            console.warn(`Admin verification failed: Profile not found for UID ${uid}`);
            return false;
        }

        const profile = profileSnap.data() as Profile;
        return profile.role === 'admin';
    } catch (error) {
        console.error(`Error during admin verification for UID ${uid}:`, error);
        return false;
    }
}
