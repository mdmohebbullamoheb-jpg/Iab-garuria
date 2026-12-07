// Firebase Console > Project settings > Your apps > SDK setup
// এখানের মানগুলো নিজের Firebase project-এর তথ্য দিয়ে প্রতিস্থাপন করুন।
export const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.firebasestorage.app",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Firebase Authentication-এ তৈরি করা অ্যাডমিনের UID এখানে বসান।
export const ADMIN_UID = "PASTE_ADMIN_USER_UID_HERE";
