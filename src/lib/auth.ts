import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { doc, getDoc, onSnapshot, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db } from "./firebase";
import { getItem, setItem, removeItem, readJSON, writeJSON } from "./storage";
import type { User } from "../types";

// Firebase Auth (email + password) is the source of truth. Passwords are stored (hashed) by
// Firebase Auth itself – never in Firestore. The profile lives in Firestore at users/{uid}.
// `fitside_user` in localStorage is only a cache so getUser() stays synchronous.
const KEY = "fitside_user";

export const isEmail = (v: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
export const isMobile = (v: string): boolean => /^\d{10}$/.test(v.replace(/[\s-]/g, ""));

export function validateEmail(value: string): string {
  const v = value.trim();
  if (!v) return "Please enter your email";
  if (!isEmail(v)) return "Enter a valid email address";
  return "";
}

export const MIN_PASSWORD = 8;

export function validatePassword(value: string): string {
  if (!value) return "Please enter your password";
  if (value.length < MIN_PASSWORD) return `Password must be at least ${MIN_PASSWORD} characters`;
  return "";
}

export type RegisterErrors = Partial<Record<"name" | "email" | "password", string>>;

export function validateRegister({
  name,
  email,
  password,
}: {
  name: string;
  email: string;
  password: string;
}): RegisterErrors {
  const errors: RegisterErrors = {};
  if (!name.trim()) errors.name = "Please enter your full name";
  const e = validateEmail(email);
  if (e) errors.email = e;
  const p = validatePassword(password);
  if (p) errors.password = p;
  return errors;
}

export function authErrorMessage(e: unknown): string {
  const code = (e as { code?: string })?.code || "";
  switch (code) {
    // Firebase reports "no such user" and "wrong password" as invalid-credential on purpose
    case "auth/invalid-credential":
    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-login-credentials":
      return "Email or password is incorrect";
    case "auth/invalid-email":
      return "Enter a valid email address";
    case "auth/email-already-in-use":
      return "An account with this email already exists. Please log in";
    case "auth/weak-password":
      return `Password must be at least ${MIN_PASSWORD} characters`;
    case "auth/user-disabled":
      return "This account has been disabled";
    case "auth/too-many-requests":
      return "Too many attempts. Please try again later";
    case "auth/network-request-failed":
      return "Network error. Check your connection";
    case "auth/operation-not-allowed":
      return "Email/password sign-in is not enabled in Firebase";
    default:
      return "Something went wrong. Please try again";
  }
}

const splitName = (full: string) => {
  const [firstName = "", ...rest] = full.trim().split(/\s+/);
  return { firstName, lastName: rest.join(" ") };
};

// users/{uid} (firstName, lastName, email, role, phone) -> the store's User
const toUser = (email: string, p: Record<string, unknown> = {}): User => {
  const name = [p.firstName, p.lastName].filter(Boolean).join(" ");
  return {
    identifier: email,
    email,
    ...(name ? { name } : {}),
    ...(p.phone ? { phone: String(p.phone) } : {}),
  };
};

function cacheUser(user: User): void {
  writeJSON(KEY, user);
  window.dispatchEvent(new Event("fitside-auth")); // tells open pages the user changed
}

/** Create Account: makes the Firebase login and saves the profile to users/{uid}. */
export async function signUp({
  name,
  email,
  password,
}: {
  name: string;
  email: string;
  password: string;
}): Promise<User> {
  const clean = email.trim().toLowerCase();
  const { user: fb } = await createUserWithEmailAndPassword(auth(), clean, password);
  const profile = { email: clean, role: "user", ...splitName(name) };
  try {
    await setDoc(doc(db(), "users", fb.uid), { ...profile, createdAt: serverTimestamp() });
  } catch {
    /* the account exists; the profile document is retried on the next profile save */
  }
  const user = toUser(clean, profile);
  cacheUser(user);
  return user;
}

/** Login: wrong email or password throws (see authErrorMessage). */
export async function signIn(email: string, password: string): Promise<User> {
  const clean = email.trim().toLowerCase();
  const { user: fb } = await signInWithEmailAndPassword(auth(), clean, password);
  let data: Record<string, unknown> | undefined;
  try {
    data = (await getDoc(doc(db(), "users", fb.uid))).data();
  } catch {
    /* offline / rules: fall back to the email only */
  }
  const user = toUser(clean, data);
  cacheUser(user);
  return user;
}

/** Keeps the local profile cache in step with Firebase and clears deleted sessions. */
export function startAuthSync(): () => void {
  const firebaseAuth = auth();
  let stopProfile: (() => void) | undefined;

  const stopAuth = onAuthStateChanged(firebaseAuth, (fb) => {
    stopProfile?.();
    stopProfile = undefined;

    if (!fb || fb.isAnonymous || !fb.email) {
      if (getUser()) {
        removeItem(KEY);
        window.dispatchEvent(new Event("fitside-auth"));
      }
      return;
    }

    const email = fb.email;
    let active = true;
    let hadProfile = false;
    function clearDeletedSession() {
      if (active && firebaseAuth.currentUser?.uid === fb?.uid) logout();
    }

    function checkAccount() {
      // A missing profile can also occur while signup is still saving it.
      void fb?.reload().catch((cause: unknown) => {
        const code = (cause as { code?: string } | null)?.code;
        if (code === "auth/user-not-found" || code === "auth/user-disabled" ||
            code === "auth/user-token-expired" || code === "auth/invalid-user-token") {
          clearDeletedSession();
        }
      });
    }

    const unsubscribe = onSnapshot(
      doc(db(), "users", fb.uid),
      { includeMetadataChanges: true },
      (snapshot) => {
        if (!active || firebaseAuth.currentUser?.uid !== fb.uid) return;
        if (snapshot.exists()) {
          hadProfile = true;
          cacheUser(toUser(email, snapshot.data()));
        } else if (!snapshot.metadata.fromCache && !snapshot.metadata.hasPendingWrites) {
          if (hadProfile) clearDeletedSession();
          else checkAccount();
        }
      },
      checkAccount,
    );
    stopProfile = () => {
      active = false;
      unsubscribe();
    };
  });

  return () => {
    stopAuth();
    stopProfile?.();
  };
}

export function logout(): void {
  signOut(auth()).catch(() => {});
  ["fitside_user", "fitside_token", "fitside_cart", "fitside_orders", "fitside_addresses"].forEach(removeItem);
  window.dispatchEvent(new Event("fitside-auth"));
}

export const getUser = (): User | null => readJSON<User>(KEY);

// "Show the login popup on the first visit only"
const SEEN_KEY = "fitside_login_prompt_seen";
export const hasSeenPrompt = (): boolean => getItem(SEEN_KEY) === "1";
export const markPromptSeen = (): void => setItem(SEEN_KEY, "1");

// Merge new details (name / phone) into the saved user and into users/{uid}
export function updateUser(patch: Partial<User>): User {
  const next = { ...(getUser() || {}), ...patch } as User;
  writeJSON(KEY, next);
  const fb = auth().currentUser;
  if (fb && !fb.isAnonymous) {
    setDoc(
      doc(db(), "users", fb.uid),
      { ...splitName(next.name || ""), phone: next.phone || "", updatedAt: serverTimestamp() },
      { merge: true },
    ).catch(() => {});
  }
  return next;
}
