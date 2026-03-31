import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  addDoc, 
  serverTimestamp, 
  doc, 
  setDoc, 
  getDocFromServer,
  getDoc,
  updateDoc,
  increment,
  deleteDoc,
  Timestamp
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { 
  calculateEffort, 
  calculateMomentum, 
  updateStreak, 
  isStreakMultiplierActive, 
  checkInertiaBreak,
  DEFAULT_DECAY_FACTOR
} from './lib/momentum';
import { differenceInDays } from 'date-fns';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Connection test
async function testConnection() {
  try {
    // Try to fetch a non-existent doc just to test connectivity
    await getDocFromServer(doc(db, '_connection_test_', 'ping'));
    console.log("Firebase connection verified.");
  } catch (error: any) {
    if (error.message?.includes('the client is offline')) {
      console.error("Firebase connection error: The client is offline. Please check your Firebase configuration and internet connection.");
    } else {
      // Other errors are fine (e.g. permission denied on this specific path is expected)
      console.log("Firebase connectivity check completed.");
    }
  }
}
testConnection();

export const signIn = () => signInWithPopup(auth, googleProvider);
export const logOut = () => signOut(auth);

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
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export const signUpWithEmail = (email: string, pass: string, name: string) => 
  createUserWithEmailAndPassword(auth, email, pass).then(async (userCredential) => {
    await updateProfile(userCredential.user, { displayName: name });
    return userCredential;
  });

export const signInWithEmail = (email: string, pass: string) => 
  signInWithEmailAndPassword(auth, email, pass);

export const saveHealthProfile = async (data: any) => {
  const user = auth.currentUser;
  if (!user) return;

  try {
    const profileRef = doc(db, "users", user.uid, "profile", "health");
    await setDoc(profileRef, {
      ...data,
      updatedAt: serverTimestamp(),
    }, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}/profile/health`);
  }
};

export const logActivity = async (type: string, description: string, metadata: any = {}) => {
  const user = auth.currentUser;
  if (!user) return;

  try {
    const path = `users/${user.uid}/activities`;
    await addDoc(collection(db, "users", user.uid, "activities"), {
      type,
      description,
      metadata,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `users/${user.uid}/activities`);
  }
};

export const completePathAction = async (
  pathId: string, 
  durationMinutes: number, 
  impactMultiplier: number = 1.0
) => {
  const user = auth.currentUser;
  if (!user) return;

  try {
    const pathRef = doc(db, "users", user.uid, "paths", pathId);
    const pathSnap = await getDoc(pathRef);
    
    if (!pathSnap.exists()) throw new Error("Path not found");
    
    const pathData = pathSnap.data();
    const now = new Date();
    
    // 1. Calculate days since last action
    const lastActionAt = pathData.lastActionAt ? (pathData.lastActionAt as Timestamp).toDate() : null;
    const daysSinceLastAction = lastActionAt ? differenceInDays(now, lastActionAt) : 0;
    
    // 2. Check for Inertia Break Bonus
    const beachedAt = pathData.beachedAt ? (pathData.beachedAt as Timestamp).toDate() : null;
    const isInertiaBreak = checkInertiaBreak(pathData.momentum, beachedAt, now);
    
    // 3. Check for Streak Multiplier
    const streakMultiplierUntil = pathData.streakMultiplierUntil ? (pathData.streakMultiplierUntil as Timestamp).toDate() : null;
    const isStreakActive = isStreakMultiplierActive(streakMultiplierUntil, now);
    
    // 4. Calculate Effort Value (E_a)
    const effortToday = calculateEffort(durationMinutes, impactMultiplier, isStreakActive, isInertiaBreak);
    
    // 5. Calculate New Momentum (M_t)
    const decayFactor = pathData.decayFactor || DEFAULT_DECAY_FACTOR;
    const newMomentum = calculateMomentum(pathData.momentum, decayFactor, daysSinceLastAction, effortToday);
    
    // 6. Update Streak
    const { newStreak, multiplierActiveUntil } = updateStreak(pathData.streakCount || 0, lastActionAt, now);
    
    // 7. Update Path Document
    const updateData: any = {
      momentum: newMomentum,
      totalEffort: increment(effortToday),
      streakCount: newStreak,
      lastActionAt: serverTimestamp(),
      lastCompleted: serverTimestamp(),
    };
    
    if (multiplierActiveUntil) {
      updateData.streakMultiplierUntil = Timestamp.fromDate(multiplierActiveUntil);
    }
    
    if (newMomentum === 0 && !pathData.beachedAt) {
      updateData.beachedAt = serverTimestamp();
    } else if (newMomentum > 0) {
      updateData.beachedAt = null;
    }
    
    await updateDoc(pathRef, updateData);
    
    // 8. Log Activity
    await logActivity('path_completed', `Completed action for: ${pathData.name}`, { 
      pathId, 
      pathName: pathData.name,
      effort: effortToday,
      duration: durationMinutes,
      momentum: newMomentum
    });
    
    return { effortToday, newMomentum, newStreak };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}/paths/${pathId}`);
  }
};

export const deletePath = async (pathId: string) => {
  const user = auth.currentUser;
  if (!user) return;

  try {
    const pathRef = doc(db, "users", user.uid, "paths", pathId);
    await deleteDoc(pathRef);
    
    await logActivity('path_deleted', `Deleted path with ID: ${pathId}`, { pathId });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${user.uid}/paths/${pathId}`);
  }
};
