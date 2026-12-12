import { getApp, getApps, initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyCh0zr1ZsuUYtYnoto2ml-fLm7SWyRUCpM",
  authDomain: "documents-y7-2.firebaseapp.com",
  databaseURL: "https://documents-y7-2.firebaseio.com",
  projectId: "documents-y7-2",
  storageBucket: "documents-y7-2.appspot.com",
  messagingSenderId: "7486379749",
  appId: "1:7486379749:web:24b85c0e526d00a1e4260c",
  measurementId: "G-GWBMNK558M"
};

export const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);

export function requireSignedInUser() {
  if (auth.currentUser) return Promise.resolve(auth.currentUser);

  return new Promise((resolve, reject) => {
    let unsubscribe = () => {};
    unsubscribe = onAuthStateChanged(auth, user => {
      unsubscribe();
      if (user) resolve(user);
      else reject(new Error("សូមចូលប្រព័ន្ធជាមុនសិន។"));
    }, reject);
  });
}