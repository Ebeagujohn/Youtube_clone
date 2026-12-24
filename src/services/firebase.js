import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

let auth = null;
let provider = null;

if (firebaseConfig.apiKey) {
  const app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  provider = new GoogleAuthProvider();
}

export async function loginWithGoogle() {
  if (!auth || !provider) {
    throw new Error("Add VITE_FIREBASE_* keys in .env to enable Google Sign-In.");
  }
  const result = await signInWithPopup(auth, provider);
  const u = result.user;
  return { uid: u.uid, name: u.displayName, email: u.email, photo: u.photoURL };
}

export async function logoutFirebase() {
  if (auth) await signOut(auth);
}

export { auth };
