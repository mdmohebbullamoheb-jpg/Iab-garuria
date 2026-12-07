# IAB Garuria News Portal

বাংলা responsive news portal with Firebase Authentication, Firestore, and Storage.

## 1. Firebase project তৈরি
1. https://console.firebase.google.com খুলে Add project করুন।
2. Project settings > Your apps > Web app যোগ করুন।
3. Firebase SDK config কপি করে `firebase-config.js`-এর `firebaseConfig`-এ বসান।
4. Authentication > Sign-in method থেকে Email/Password চালু করুন।
5. Authentication > Users থেকে আপনার অ্যাডমিন ইমেইল/পাসওয়ার্ড দিয়ে user তৈরি করুন।
6. ওই user-এর UID কপি করুন।

## 2. Admin UID বসানো
নিচের তিন জায়গায় একই UID বসাতে হবে:
- `firebase-config.js`: `ADMIN_UID`
- `firestore.rules`: `PASTE_ADMIN_USER_UID_HERE`
- `storage.rules`: `PASTE_ADMIN_USER_UID_HERE`

UID হলো Firebase Authentication > Users-এ থাকা নির্দিষ্ট অ্যাকাউন্টের User UID। এটি গোপন পাসওয়ার্ড নয়, তবে কেবল নিজের অ্যাডমিন UID ব্যবহার করুন।

## 3. Firestore ও Storage চালু
1. Build > Firestore Database > Create database করুন।
2. Build > Storage > Get started করুন।
3. Firestore Rules-এ `firestore.rules`-এর সম্পূর্ণ কোড Publish করুন।
4. Storage Rules-এ `storage.rules`-এর সম্পূর্ণ কোড Publish করুন।

## 4. লোকালি পরীক্ষা
ES module ব্যবহারের কারণে ফাইলকে সরাসরি file:// দিয়ে না খুলে local web server ব্যবহার করুন। VS Code Live Server বা Firebase Hosting preview ব্যবহার করতে পারেন।

## 5. ফ্রি Firebase Hosting-এ প্রকাশ
কম্পিউটারে Node.js ইনস্টল করে Terminal/Command Prompt-এ:
```bash
npm install -g firebase-tools
firebase login
```
প্রকল্প ফোল্ডারে গিয়ে `.firebaserc`-এর `YOUR_PROJECT_ID` বদলে নিজের Project ID দিন। এরপর:
```bash
firebase use YOUR_PROJECT_ID
firebase deploy
```
Hosting URL হবে `https://YOUR_PROJECT_ID.web.app` অথবা `https://YOUR_PROJECT_ID.firebaseapp.com`।

## ব্যবহারের নিয়ম
- Public website: `index.html`
- Admin panel: `admin.html`
- অ্যাডমিন লগইন করে নতুন সংবাদ প্রকাশ, সম্পাদনা ও ডিলিট করতে পারবেন।
- সংবাদে ছবি না দিলে একটি সাধারণ placeholder দেখা যাবে।

## গুরুত্বপূর্ণ
- Firebase config-এর API key ওয়েব অ্যাপে থাকা স্বাভাবিক; নিরাপত্তা Firestore/Storage Rules ও Authentication দিয়ে নিয়ন্ত্রিত।
- Admin UID তিন জায়গায় একই না হলে অ্যাডমিন কাজ করবে না।
- Public read চালু থাকায় প্রকাশিত সংবাদ যে কেউ দেখতে পারবে। অ্যাডমিন লেখালেখির অনুমতি UID-ভিত্তিক।
- Firebase-এর ফ্রি Spark plan-এ ব্যবহারের সীমা রয়েছে। সীমা ও বর্তমান মূল্য Firebase Console-এ যাচাই করুন।
- এই প্যাকেজটি কার্যকর starter project; বাস্তব প্রকাশের আগে নিজের Firebase config, UID ও rules বসিয়ে পরীক্ষা করুন।
