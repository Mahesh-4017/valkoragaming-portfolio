# Beginner Setup Guide — Firebase + Free Hosting (Vercel)

Your Firebase project (`bhavya-c2ae7`) is already wired into `.env.local`! Complete these 4 quick clicks in the **Firebase Console** to activate Login, Database, Live Status, and Image Uploads.

---

## Step 1: Turn On Email/Password Login
1. Go to [console.firebase.google.com](https://console.firebase.google.com) → open project **`bhavya-c2ae7`**.
2. Click **Build** → **Authentication** → **Get started**.
3. Under **Sign-in method**, click **Email/Password** → toggle **Enable** → **Save**.
4. Go to **Users** tab → **Add user** → enter Bhavya's admin email & password → click **Add user**.
5. **Copy the User UID** shown in that table (you'll paste it in Step 2).

---

## Step 2: Turn On Firestore Database + Security Rules
1. Click **Build** → **Firestore Database** → **Create database** → choose **Production mode** → pick your nearest region → **Enable**.
2. Click **Start collection**:
   - Collection ID: `admins`
   - Document ID: **paste Bhavya's User UID** from Step 1
   - Field name: `role` | Type: `string` | Value: `admin`
   - Click **Save**.
3. Click the **Rules** tab at the top, paste the full contents of [`firestore.rules`](./firestore.rules), and click **Publish**.

*(This protects your data so everyone can view the site, **only Bhavya's admin UID can add/edit/delete**, and anyone can send a brand-deal inquiry from `/contact` while only Bhavya can read them.)*

---

## Step 3: Turn On Firebase Storage (for Photo Uploads)
1. Click **Build** → **Storage** → **Get started** → **Start in production mode** → **Done**.
2. Open **Rules** tab, paste the contents of [`storage.rules`](./storage.rules), and click **Publish**.

---

## Step 4: Run & Log In to `/admin`
1. Restart your dev server (`npm run dev`).
2. Visit **`http://localhost:3000/admin`** and sign in with Bhavya's email & password.
3. Everything you change (**Live Status switch, YouTube videos, Instagram reels, channels, profile photo, bio, contact email**) saves straight to Firebase and updates instantly for every visitor!

---

## Free Hosting on Vercel
1. Push this project to GitHub (`.env.local` is ignored automatically).
2. Sign in at [vercel.com](https://vercel.com) → **Add New…** → **Project** → import your repo.
3. Add these Environment Variables from `.env.local`:
   - `NEXT_PUBLIC_FIREBASE_API_KEY`
   - `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
   - `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
   - `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
   - `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
   - `NEXT_PUBLIC_FIREBASE_APP_ID`
   - `NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID`
   - *(Optional for AI chat)* `OPENAI_API_KEY` (use a **new rotated key**) and `OPENAI_MODEL=gpt-6-luna`
4. Click **Deploy**.
5. In Firebase Console → **Authentication → Settings → Authorized domains**, add your new Vercel domain (e.g. `your-site.vercel.app`) so login works live online.
