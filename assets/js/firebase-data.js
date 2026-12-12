import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { get, push, ref, remove, runTransaction, set } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";
import { auth, db, requireSignedInUser } from "./firebase-client.js";

async function ensureSignedIn() {
  await requireSignedInUser();
}

window.cloudStoreReady = new Promise(resolve => {
  let unsubscribe = () => {};
  unsubscribe = onAuthStateChanged(auth, user => {
    unsubscribe();
    resolve(user);
  });
});

window.cloudStore = {
  async get(path) {
    await ensureSignedIn();
    const snapshot = await get(ref(db, path));
    return snapshot.exists() ? snapshot.val() : null;
  },
  async set(path, value) {
    await ensureSignedIn();
    await set(ref(db, path), value);
  },
  async setIfEmpty(path, value) {
    await ensureSignedIn();
    const result = await runTransaction(ref(db, path), current => current === null ? value : undefined);
    return result.snapshot.exists() ? result.snapshot.val() : null;
  },
  async push(path, value) {
    await ensureSignedIn();
    const record = push(ref(db, path));
    await set(record, value);
    return record.key;
  },
  async remove(path) {
    await ensureSignedIn();
    await remove(ref(db, path));
  },
  signOut() {
    return signOut(auth);
  }
};