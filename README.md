[# កម្មវិធីសម្រាប់ប្រើប្រាស់ជារបាយការណ៍ផ្ទាលខ្លួន
](https://operations-system-mgt.firebaseapp.com/)

## Cloud data setup

The Delivery Records and Daily ODM pages use Firebase Realtime Database. Employee sign-in uses Firebase Authentication; the browser keeps a local draft, while submitted records are shared through Firebase.

1. In Firebase Console for `documents-y7-2`, enable **Authentication > Sign-in method > Email/Password**.
2. Before deploying the new database rules, add each approved employee ID in Realtime Database under `allowedEmployeeIds`, using its lowercase form as the key and `true` as the value. Example: `allowedEmployeeIds/emp-1489 = true`.
3. Install Firebase CLI and sign in with `firebase login` if it is not already set up.
4. Deploy the website and rules together with `firebase deploy --only hosting,database --project documents-y7-2`. The current GitHub workflow deploys Hosting only and does not apply Realtime Database rules.
5. Each employee creates an account using the approved Employee ID; Firebase Auth stores the password, not the Realtime Database profile.

The new rules deny unauthenticated access and let signed-in staff share delivery records and daily reports. Existing employee accounts stored with plaintext passwords are not migrated automatically; employees must register again after their IDs are allowlisted. Existing local delivery records are copied to Firebase the first time a signed-in user opens the database when the cloud collection is empty. Daily ODM reports are uploaded when **Save** is pressed; drafts remain local to the browser.
