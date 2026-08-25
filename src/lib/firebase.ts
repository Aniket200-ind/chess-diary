import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  onAuthStateChanged,
  User,
  setPersistence,
  browserLocalPersistence,
  signInAnonymously,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  Firestore,
} from 'firebase/firestore';
import { GameEntry } from '../types';
import firebaseConfigJson from '../firebase-applet-config.json';

// Resolve authDomain: use window.location.host on Vercel deployment with /__/auth rewrites
const getAuthDomain = () => {
  if (typeof window !== 'undefined' && window.location.host) {
    if (
      window.location.hostname.includes('vercel.app') ||
      window.location.hostname.includes('chess-selfanalysis')
    ) {
      return window.location.host;
    }
  }
  return firebaseConfigJson.authDomain || 'chess-selfanalysis-journal.vercel.app';
};

const firebaseConfig = {
  apiKey: firebaseConfigJson.apiKey,
  authDomain: getAuthDomain(),
  projectId: firebaseConfigJson.projectId,
  storageBucket: firebaseConfigJson.storageBucket,
  messagingSenderId: firebaseConfigJson.messagingSenderId,
  appId: firebaseConfigJson.appId,
};

// Initialize Firebase App
export const app = initializeApp(firebaseConfig);

// Initialize Auth
export const auth = getAuth(app);

// Explicitly ensure persistence in browser localStorage
setPersistence(auth, browserLocalPersistence).catch((err) => {
  console.warn('Firebase setPersistence notice:', err);
});

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account',
});

// Initialize Firestore (with database ID if provided)
export const db: Firestore = firebaseConfigJson.firestoreDatabaseId
  ? getFirestore(app, firebaseConfigJson.firestoreDatabaseId)
  : getFirestore(app);

// Check for redirect result on load safely
export const checkRedirectResult = async (): Promise<User | null> => {
  try {
    const result = await getRedirectResult(auth);
    if (result && result.user) {
      return result.user;
    }
    return null;
  } catch (error: any) {
    // Avoid rejections locking auth lifecycle on initial load if no redirect was pending
    if (error?.code !== 'auth/null-user') {
      console.warn('getRedirectResult notice:', error?.message || error);
    }
    return null;
  }
};

// Subscribe directly to Auth state changes using onAuthStateChanged
export const subscribeToAuth = (
  onUserChanged: (user: User | null) => void,
  onError?: (error: Error) => void
) => {
  return onAuthStateChanged(
    auth,
    (user) => {
      onUserChanged(user);
    },
    (error) => {
      console.error('Firebase onAuthStateChanged error:', error);
      if (onError) onError(error);
    }
  );
};

// Auth helper functions
export const loginWithGoogle = async (): Promise<User | null> => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error: any) {
    console.warn('Popup sign-in notice:', error?.code || error?.message);
    // If popup was intentionally closed by user, don't crash or trigger redirect
    if (
      error?.code === 'auth/popup-closed-by-user' ||
      error?.code === 'auth/cancelled-popup-request'
    ) {
      return null;
    }
    throw error;
  }
};

export const loginWithGoogleRedirect = async () => {
  try {
    await setPersistence(auth, browserLocalPersistence);
    await signInWithRedirect(auth, googleProvider);
  } catch (error) {
    console.error('Google redirect sign-in error:', error);
    throw error;
  }
};

export const loginAnonymously = async () => {
  try {
    const result = await signInAnonymously(auth);
    return result.user;
  } catch (error) {
    console.error('Anonymous Sign-in error:', error);
    throw error;
  }
};

export const logoutUser = async () => {
  try {
    await signOut(auth);
  } catch (error) {
    console.error('Logout error:', error);
    throw error;
  }
};

// Firestore Game helpers
export const subscribeToUserGames = (
  userId: string,
  onGamesUpdate: (games: GameEntry[]) => void,
  onError?: (err: Error) => void
) => {
  const gamesCollectionRef = collection(db, 'users', userId, 'games');
  const q = query(gamesCollectionRef, orderBy('gameNumber', 'desc'));

  return onSnapshot(
    q,
    (snapshot) => {
      const games: GameEntry[] = [];
      snapshot.forEach((docSnap) => {
        games.push({ ...docSnap.data(), id: docSnap.id } as GameEntry);
      });
      onGamesUpdate(games);
    },
    (error) => {
      console.error('Error fetching user games:', error);
      if (onError) onError(error);
    }
  );
};

export const saveUserGame = async (userId: string, game: GameEntry) => {
  const gameDocRef = doc(db, 'users', userId, 'games', game.id);
  await setDoc(gameDocRef, {
    ...game,
    updatedAt: Date.now(),
  });
};

export const deleteUserGame = async (userId: string, gameId: string) => {
  const gameDocRef = doc(db, 'users', userId, 'games', gameId);
  await deleteDoc(gameDocRef);
};

export const syncInitialGamesIfEmpty = async (userId: string, initialGames: GameEntry[]) => {
  for (const game of initialGames) {
    const gameDocRef = doc(db, 'users', userId, 'games', game.id);
    await setDoc(gameDocRef, {
      ...game,
      updatedAt: Date.now(),
    });
  }
};
