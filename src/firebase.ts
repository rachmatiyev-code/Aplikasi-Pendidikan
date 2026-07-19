import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, onAuthStateChanged, User } from 'firebase/auth';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const provider = new GoogleAuthProvider();
// Add required Google Drive and Profile scopes
provider.addScope('https://www.googleapis.com/auth/drive.file');
provider.addScope('https://www.googleapis.com/auth/userinfo.profile');
provider.addScope('https://www.googleapis.com/auth/userinfo.email');

let isSigningIn = false;
let cachedAccessToken: string | null = null;

// Initialize auth state listener
export const initAuth = (
  onAuthSuccess?: (user: any, token: string) => void,
  onAuthFailure?: () => void
) => {
  // First, check if there is a persisted Google Drive custom OAuth session
  const persistedToken = localStorage.getItem('google_drive_token');
  const persistedUserJson = localStorage.getItem('google_drive_user');
  
  if (persistedToken && persistedUserJson) {
    try {
      const user = JSON.parse(persistedUserJson);
      cachedAccessToken = persistedToken;
      if (onAuthSuccess) {
        onAuthSuccess(user, persistedToken);
      }
      return () => {};
    } catch (e) {
      console.error('Gagal memuat sesi Google Drive tersimpan:', e);
    }
  }

  // Fallback to Firebase onAuthStateChanged
  return onAuthStateChanged(auth, async (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
      } else if (!isSigningIn) {
        if (onAuthFailure) onAuthFailure();
      }
    } else {
      cachedAccessToken = null;
      if (onAuthFailure) onAuthFailure();
    }
  });
};

// Google Sign-In via Direct OAuth Popup to avoid authorized domain issues in iframe
export const googleSignIn = async (): Promise<{ user: any; accessToken: string } | null> => {
  return new Promise((resolve, reject) => {
    try {
      isSigningIn = true;
      const clientId = firebaseConfig.oAuthClientId || "161647287949-t1asbv668olv1ls0vae0rlcuomclhgof.apps.googleusercontent.com";
      const redirectUri = `${window.location.origin}/oauth-callback`;
      const scopes = [
        "https://www.googleapis.com/auth/drive.file",
        "https://www.googleapis.com/auth/userinfo.profile",
        "https://www.googleapis.com/auth/userinfo.email"
      ].join(" ");

      const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?` + new URLSearchParams({
        client_id: clientId,
        redirect_uri: redirectUri,
        response_type: "token",
        scope: scopes,
        prompt: "select_account"
      }).toString();

      // Calculate popup dimensions and centering
      const width = 550;
      const height = 650;
      const left = window.screen.width / 2 - width / 2;
      const top = window.screen.height / 2 - height / 2;
      
      const popup = window.open(
        authUrl,
        "Google Sign-In",
        `width=${width},height=${height},top=${top},left=${left},scrollbars=yes,resizable=yes`
      );

      if (!popup) {
        isSigningIn = false;
        reject(new Error("Popup diblokir oleh browser Anda. Silakan aktifkan izin popup untuk dapat menghubungkan Google Drive Anda."));
        return;
      }

      const messageHandler = async (event: MessageEvent) => {
        // Validate origin is from standard run.app preview domains or localhost
        const origin = event.origin;
        if (!origin.endsWith('.run.app') && !origin.includes('localhost')) {
          return;
        }

        if (event.data?.type === "GOOGLE_OAUTH_SUCCESS") {
          const token = event.data.accessToken;
          window.removeEventListener("message", messageHandler);
          
          try {
            // Retrieve Google User profile from standard OAuth endpoint
            const profileRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
              headers: { Authorization: `Bearer ${token}` }
            });
            
            if (!profileRes.ok) {
              throw new Error("Gagal mengambil informasi profil Google Anda.");
            }
            
            const profile = await profileRes.json();
            const user = {
              uid: profile.sub,
              displayName: profile.name || "Pengguna Google",
              email: profile.email || "",
              photoURL: profile.picture || ""
            };
            
            cachedAccessToken = token;
            localStorage.setItem("google_drive_token", token);
            localStorage.setItem("google_drive_user", JSON.stringify(user));
            
            isSigningIn = false;
            resolve({ user, accessToken: token });
          } catch (err: any) {
            isSigningIn = false;
            reject(err);
          }
        } else if (event.data?.type === "GOOGLE_OAUTH_FAILURE") {
          window.removeEventListener("message", messageHandler);
          isSigningIn = false;
          reject(new Error(event.data.error || "Proses login dibatalkan oleh pengguna atau gagal."));
        }
      };

      window.addEventListener("message", messageHandler);
    } catch (error: any) {
      isSigningIn = false;
      reject(error);
    }
  });
};

export const getAccessToken = async (): Promise<string | null> => {
  return cachedAccessToken || localStorage.getItem('google_drive_token');
};

export const logout = async () => {
  try {
    await auth.signOut();
  } catch (e) {
    console.warn('Firebase logout failed, clearing local session anyway:', e);
  }
  cachedAccessToken = null;
  localStorage.removeItem('google_drive_token');
  localStorage.removeItem('google_drive_user');
};
