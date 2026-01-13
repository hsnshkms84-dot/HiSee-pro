
import { initializeApp } from "firebase/app";
import { getFirestore, initializeFirestore, persistentLocalCache, persistentSingleTabManager, CACHE_SIZE_UNLIMITED } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAuth, signInAnonymously } from "firebase/auth";
import { getAnalytics } from "firebase/analytics";

// ------------------------------------------------------------------
// ✅ بيانات المشروع (HiSee-pro-8c988)
// ------------------------------------------------------------------

const firebaseConfig = {
  apiKey: "AIzaSyAB8LEPJfuOumr6VNIlk9j5S5ffWctq2K8",
  authDomain: "hisee-pro-8c988.firebaseapp.com",
  projectId: "hisee-pro-8c988",
  storageBucket: "hisee-pro-8c988.firebasestorage.app",
  messagingSenderId: "743132077954",
  appId: "1:743132077954:web:1a1766e56d48b16abef99b",
  measurementId: "G-WP70MYT80C"
};

// ------------------------------------------------------------------

let app: any, db: any, storage: any, auth: any, analytics: any;

try {
    console.log("🔌 Connecting to Firebase (HiSee Pro)...");
    app = initializeApp(firebaseConfig);
    
    // ✅ Initialize Firestore with Persistent Cache
    // Removed experimentalForceLongPolling to allow auto-detection (WebSockets preferred)
    // This fixes "Backend didn't respond within 10 seconds" errors in many environments.
    db = initializeFirestore(app, {
        localCache: persistentLocalCache({
            tabManager: persistentSingleTabManager(),
            cacheSizeBytes: CACHE_SIZE_UNLIMITED
        }),
        ignoreUndefinedProperties: true
    });

    storage = getStorage(app);
    auth = getAuth(app);

    try {
        analytics = getAnalytics(app);
    } catch (analyticsError) {
        console.warn("⚠️ Analytics skipped.");
    }

    console.log("✅ Firebase Configured");
} catch (e: any) {
    console.error("❌ Firebase init error:", e.message);
}

export { db, storage, auth, analytics };

// دالة للتأكد من أن المستخدم مسجل دخول مع إعادة المحاولة
export const ensureAuth = async () => {
    if (!auth) return null;
    
    if (!auth.currentUser) {
        try {
            await signInAnonymously(auth);
            console.log("👤 Logged in anonymously");
        } catch (error: any) {
            console.warn("Auth Info:", error.code || error.message);
            
            // Check for specific configuration errors that cannot be retried
            if (error.code === 'auth/configuration-not-found' || error.code === 'auth/operation-not-allowed') {
                console.warn("⚠️ Firebase Auth not configured. Cloud features disabled.");
                return null;
            }

            // Retry once for network glitches
            if (error.code === 'auth/network-request-failed' || error.code === 'auth/internal-error') {
                 await new Promise(r => setTimeout(r, 2000));
                 try { await signInAnonymously(auth); } catch(e) {}
            }
            return null;
        }
    }
    return auth.currentUser;
};

export const isFirebaseReady = !!db;
