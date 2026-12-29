# My Planner

A weekly timetable and to-do list that syncs across devices through Firebase (Google sign-in).
Served at `https://chalklinesg.github.io/PlannerMark/`.

- `index.html` is the whole app. `config.js` holds the Firebase web settings (not secret).
- `vendor/` holds the Firebase JS SDK 13.5.1 compat builds, so the app needs no CDN.
- Data lives in Firestore under `users/{uid}/` (classes, todos, lists, feedback, mocks, reports, settings).
- `vendor/xlsx.mini.min.js` (SheetJS 0.18.5, Apache-2.0) reads the mocks tracker for Reports > Import mock scores.

Firestore rules:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```
