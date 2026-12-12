import { getApp, getApps, initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";

cconst firebaseConfig = {
  apiKey: "AIzaSyBuP2ces5b9Rxykd87V6NIWiKy0fXSN-98",
  authDomain: "operations-databases-mgt.firebaseapp.com",
  databaseURL: "https://operations-databases-mgt-default-rtdb.firebaseio.com",
  projectId: "operations-databases-mgt",
  storageBucket: "operations-databases-mgt.firebasestorage.app",
  messagingSenderId: "869108099674",
  appId: "1:869108099674:web:a12c039e1d34ef43db8663",
  measurementId: "G-D7R7Q503V5"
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
