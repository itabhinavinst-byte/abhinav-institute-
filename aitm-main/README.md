# Abhinav Institute of Technology & Management (AITM) — Website & CMS

Production corporate website and built-in Content Management System (`/admin`) for **Abhinav Institute of Technology & Management (AITM)** — `abhinavinst.com`.

Built in strict accordance with **AITM Brand Guidelines v2.1 (2026)** using React, TypeScript, Vite, Tailwind CSS, React Router, Framer Motion, and Firebase (Firestore + Storage) with automatic `localStorage` fallback.

---

## 1. Connecting Firebase (Firestore + Storage)

Out of the box, the application runs using an automatic browser `localStorage` fallback (with client-side WebP compression) so all public pages and the `/admin` CMS work immediately in preview.

To enable live cloud publishing for all visitors across all devices:

1. Open [Firebase Console](https://console.firebase.google.com/) and create or select your project.
2. Enable **Cloud Firestore** (in production or test mode) and **Firebase Storage**.
3. Go to **Project Settings → General → Your apps → Web app** and copy the SDK config values.
4. Paste the values into **`src/firebaseConfig.ts`** (or set the `VITE_FIREBASE_*` keys in `.env` / your hosting provider):
   ```ts
   export const firebaseConfig = {
     apiKey: "YOUR_FIREBASE_API_KEY",
     authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
     projectId: "YOUR_PROJECT_ID",
     storageBucket: "YOUR_PROJECT_ID.appspot.com",
     messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
     appId: "YOUR_FIREBASE_APP_ID",
   };
   ```
5. Once valid keys are present, `contentStore` automatically initializes the `aitm_cms/site_content` Firestore document with the seeded AITM content and uploads images/PDFs to Firebase Storage.

> **Security Note:** The built-in 8-digit PIN lock stores a SHA-256 hash in settings for convenient CMS gating. Before opening public Firestore write rules in production, enable **Firebase Authentication** and restrict Firestore/Storage writes to authenticated AITM administrators.

---

## 2. Logging In to `/admin`

1. Navigate directly to **`/admin`** (there is intentionally no public link to `/admin` in the header or footer).
2. Enter the default 8-digit access code: **`36783678`**.
3. Sessions are kept in `sessionStorage` and automatically lock after 60 minutes of inactivity. Five consecutive wrong attempts trigger a 30-second lockout.
4. To change the access code, go to **Admin → Site Settings → Change Admin Access Code**.

---

## 3. Managing Content, Images, Gallery & News

- **Pages Editor:** Choose any of the 7 public pages (or Privacy / Terms), drag to reorder sections, toggle visibility, edit headings/copy/buttons/backgrounds/motifs, add new sections from 9 institutional templates, edit per-page SEO, and open **Live Preview**.
- **Gallery Manager:** Set default batch metadata (Category, Album, Event Name, Date), then drag and drop multiple photos. Images are automatically resized (max 1920px) and compressed to WebP. Use checkboxes for bulk move/delete and drag cards to reorder.
- **News & Latest Programs:** Create announcements or job fairs, edit rich content, toggle **Show in Top News Ticker**, **Featured on Home Page**, and optional **Expiry Date**.
- **Documents & Certificates:** Upload official PDFs or certificate images; visitors can view them in an in-page viewer modal or download directly.
- **Enquiries Inbox:** Every submission from `/contact`, `/apply`, and `/programs/:slug` appears in **Admin → Enquiries Inbox** with filtering and **Export CSV**.
- **Backup & Restore:** Export a full JSON snapshot or import/reset from **Admin → Backup & Restore**.

---

## 4. Deployment (SPA Rewrites Included)

### Option A — Vercel (Recommended)
1. Push the repository to GitHub and import into Vercel.
2. Build command: `npm run build` · Output directory: `dist`.
3. `vercel.json` is already included with the SPA rewrite (`/(.*) -> /index.html`) so `/admin`, `/apprenticeship`, `/programs/:slug`, and all other routes work cleanly on hard refresh.

### Option B — Firebase Hosting
1. Run `npm install -g firebase-tools && firebase login`.
2. Build the site: `npm run build`.
3. Create `firebase.json` with SPA rewrite:
   ```json
   {
     "hosting": {
       "public": "dist",
       "ignore": ["firebase.json", "**/.*", "**/node_modules/**"],
       "rewrites": [{ "source": "**", "destination": "/index.html" }]
     }
   }
   ```
4. Deploy with `firebase deploy --only hosting`.
