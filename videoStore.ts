
import { VideoItem } from '../types';
import { db, storage, ensureAuth, isFirebaseReady } from './firebase';
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { collection, addDoc, getDocs, query, orderBy, serverTimestamp } from "firebase/firestore";
import { localDb } from './localDb';

export const videoStore = {
  saveVideo: async (video: VideoItem, fileBlob: Blob): Promise<void> => {
    if (!isFirebaseReady) {
        console.log("⚡ Saving to Local Device (IndexedDB)...");
        await localDb.saveVideo(video, fileBlob);
        return;
    }

    // CHECK AUTH FIRST
    const user = await ensureAuth();
    if (!user) {
        console.warn("⚠️ Cloud Auth unavailable. Falling back to local storage.");
        await localDb.saveVideo(video, fileBlob);
        return;
    }

    try {
        const filename = `videos/${Date.now()}_${Math.random().toString(36).substring(7)}.mp4`;
        const storageRef = ref(storage, filename);
        const metadata = { contentType: 'video/mp4' };
        
        // Timeout 45s for uploads
        const uploadTask = uploadBytes(storageRef, fileBlob, metadata);
        const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error("Upload Timeout")), 45000));
        
        const snapshot: any = await Promise.race([uploadTask, timeoutPromise]);
        const downloadURL = await getDownloadURL(snapshot.ref);

        const videoData = {
            ...video,
            url: downloadURL,
            timestamp: serverTimestamp(),
            blob: null 
        };

        await addDoc(collection(db, "videos"), videoData);

    } catch (e: any) {
        // Sanitize error logging
        const errMsg = e?.message || "Unknown error";
        console.warn(`Cloud save failed (${errMsg}), saving locally.`);
        await localDb.saveVideo(video, fileBlob);
    }
  },

  getAllVideos: async (): Promise<VideoItem[]> => {
    let videos: VideoItem[] = [];

    // 1. Always load local videos first
    try {
        const localVids = await localDb.getAllVideos();
        videos = [...localVids];
    } catch (e) {
        console.warn("Failed to load local videos", e);
    }

    // 2. Try Cloud with strict timeout
    if (isFirebaseReady) {
        try {
            // Short timeout (5s) for fetch to prevent UI hanging on bad connections
            const timeoutPromise = new Promise((_, reject) => 
                setTimeout(() => reject(new Error("CloudFetchTimeout")), 5000)
            );

            const q = query(collection(db, "videos"), orderBy("timestamp", "desc"));
            const fetchPromise = getDocs(q);

            const querySnapshot: any = await Promise.race([fetchPromise, timeoutPromise]);
            
            const cloudVideos: VideoItem[] = [];
            querySnapshot.forEach((doc: any) => {
                const data = doc.data();
                cloudVideos.push({
                    id: doc.id,
                    url: data.url,
                    user: data.user,
                    userId: data.userId,
                    userAvatar: data.userAvatar,
                    likes: data.likes || 0,
                    comments: data.comments || [],
                    shares: data.shares || 0,
                    saves: data.saves || 0,
                    desc: data.desc,
                    music: data.music,
                    isFollowed: false, 
                    audioSettings: data.audioSettings
                });
            });
            videos = [...videos, ...cloudVideos];
        } catch (e: any) {
            if (e.message === 'CloudFetchTimeout') {
                console.warn("⚠️ Cloud fetch timeout. Operating in Offline Mode.");
            } else {
                console.warn("Cloud fetch error:", e.message || e);
            }
        }
    }

    return videos;
  },

  deleteVideo: async (id: string): Promise<void> => {
  }
};
