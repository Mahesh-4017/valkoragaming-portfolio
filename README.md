<div align="center">

<!-- Animated Capsule Header -->
<img src="https://capsule-render.vercel.app/api?type=waving&color=0:09090B,50:19191F,100:8B5CF6&height=210&section=header&text=ValkoraGaming&fontSize=62&fontColor=F4F4F5&fontAlignY=38&desc=Creator%20Portfolio%20%26%20Live%20Streaming%20Hub&descColor=A78BFA&descAlignY=62&animation=fadeIn" width="100%" alt="ValkoraGaming Banner" />

<!-- Animated Typing Subtitle -->
<a href="https://github.com/Mahesh-4017/valkoragaming-portfolio">
  <img src="https://readme-typing-svg.demolab.com?font=Orbitron&weight=700&size=20&duration=2800&pause=900&color=A78BFA&center=true&vCenter=true&width=680&lines=Bhavya+%C2%B7+%40ValkoraGaming;YouTube+Videos+%7C+Shorts+%26+Reels+%7C+Live+Streams;Next.js+%2B+Firebase+%2B+YouTube+Data+API+v3;Real-Time+Admin+Dashboard+%26+Analytics" alt="Typing SVG" />
</a>

<br />

<!-- Tech Badges -->
<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-09090B?style=for-the-badge&logo=next.js&logoColor=F4F4F5" alt="Next.js" />
  <img src="https://img.shields.io/badge/React-19-09090B?style=for-the-badge&logo=react&logoColor=A78BFA" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-Strict-09090B?style=for-the-badge&logo=typescript&logoColor=F4F4F5" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-09090B?style=for-the-badge&logo=tailwindcss&logoColor=A78BFA" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Firebase-Auth_%26_Firestore-09090B?style=for-the-badge&logo=firebase&logoColor=8B5CF6" alt="Firebase" />
  <img src="https://img.shields.io/badge/YouTube_API-v3-09090B?style=for-the-badge&logo=youtube&logoColor=F4F4F5" alt="YouTube Data API v3" />
</p>

<!-- Quick Action Buttons -->
<p align="center">
  <a href="https://github.com/Mahesh-4017/valkoragaming-portfolio/issues">
    <img src="https://img.shields.io/badge/Report_Bug-121216?style=flat-square&logo=github&logoColor=A78BFA" alt="Report Bug" />
  </a>
  <a href="./SETUP_GUIDE.md">
    <img src="https://img.shields.io/badge/Setup_Guide-8B5CF6?style=flat-square&logo=bookstack&logoColor=FFFFFF" alt="Setup Guide" />
  </a>
  <a href="https://vercel.com/new/clone?repository-url=https://github.com/Mahesh-4017/valkoragaming-portfolio">
    <img src="https://img.shields.io/badge/Deploy_on_Vercel-F4F4F5?style=flat-square&logo=vercel&logoColor=09090B" alt="Deploy on Vercel" />
  </a>
</p>

</div>

---

## ✨ Overview

**ValkoraGaming — Creator Hub** is a minimal, high-contrast creator portfolio designed for **Bhavya (`@ValkoraGaming`)**. Built around a clean **3-color editorial palette** (`#09090B` Obsidian, `#F4F4F5` Light Zinc, and `#8B5CF6` Violet), it combines a modern **bento media-hub layout** with a secure, real-time **`/admin` dashboard** powered by **Firebase**.

| Feature | Description |
| :--- | :--- |
| 🎬 **Bento Creator Hub** | Slim icon rail, hero spotlight banner, asymmetric Explore cards, Channel Reach chart, Latest Videos queue, and 16:9 Video Spotlight player. |
| 📱 **Shorts & Reels Feed** | Auto-detects **YouTube Shorts** (loads real HD thumbnails & plays inline in a vertical `9:16` modal) and **Instagram Reels**. |
| 🔴 **Real-Time Live Banner** | Blinking red **LIVE NOW** banner with a **Watch** button synced instantly via Firestore `onSnapshot` when toggled ON in `/admin`. |
| 🔒 **Protected `/admin` Panel** | Firebase Auth login with live **Analytics Overview** (visitors today, 7-day trend, most-clicked video & reel), CRUD & reordering for Videos, Reels, Channels, Profile, Photo Uploads, and Brand-Deal Inquiries. |
| 📊 **YouTube Live Counter** | Server-side YouTube Data API v3 integration showing real-time **Views, Likes, and Comments** with auto-refresh, URL lookup, dynamic title copy, and 1-click view sync to the site. |
| 🌐 **Official Channels Hub** | Editorial social hub with light/dark spotlight cards for YouTube, Instagram, Twitch, Discord, X, and more. |
| 🤖 **Valkora AI Assistant** | Streaming OpenAI assistant endpoint (`/api/chat`) and floating chat widget. |
| ⚡ **Splash Screen & Motion** | Fast animated loading screen with progress bar, Framer Motion transitions, and `prefers-reduced-motion` support. |

---

## 🎨 Design System

```
Dark Surfaces   #09090B  ███   #121216  ███   #19191F  ███
Light Shades    #F4F4F5  ███   #A1A1AA  ███
Single Accent   #8B5CF6  ███   #A78BFA  ███
```

---

## 🗂️ Project Structure

```text
valkoragaming-portfolio/
├── public/images/                 # Atmospheric city backdrop visuals
├── src/
│   ├── app/
│   │   ├── page.tsx               # Bento Creator Hub home
│   │   ├── videos/page.tsx        # Playable YouTube video library
│   │   ├── reels/page.tsx         # Vertical Shorts & Reels feed
│   │   ├── channels/page.tsx      # Official social links hub
│   │   ├── about/page.tsx         # Creator profile & bio
│   │   ├── contact/page.tsx       # Brand deals & sponsorship form
│   │   ├── admin/page.tsx         # Protected Firebase admin console
│   │   └── api/
│   │       ├── analytics/route.ts       # Visitor & click counter API
│   │       ├── chat/route.ts            # Streaming OpenAI chat API
│   │       ├── inquiries/route.ts       # Brand-deal inquiry submission
│   │       ├── live-status/route.ts     # Live banner polling fallback
│   │       ├── youtube-meta/route.ts    # Auto-fetch YouTube ID/title/thumb
│   │       └── youtube-stats/route.ts   # YouTube Data API v3 live counter
│   ├── components/                # Reusable UI, media players & dashboard
│   └── lib/
│       ├── firebase/config.ts     # Firebase Auth, Firestore & Storage
│       ├── analytics.ts           # Client visit & click tracking
│       ├── data.ts                # Server-side Firestore data loader
│       ├── defaults.ts            # Default creator showcase content
│       ├── types.ts               # Strict TypeScript models
│       └── youtube.ts             # URL parsing & thumbnail helpers
├── firestore.rules                # Admin-locked Firestore security rules
├── storage.rules                  # Admin-locked image upload rules
├── .env.example                   # Environment variable template
└── SETUP_GUIDE.md                 # Beginner Firebase + Vercel walkthrough
```

---

## 🚀 Quick Start

### 1. Clone & install
```bash
git clone https://github.com/Mahesh-4017/valkoragaming-portfolio.git
cd valkoragaming-portfolio
npm install
```

### 2. Configure environment variables
Copy `.env.example` to `.env.local` and fill in your own keys *(never commit `.env.local`)*:

```env
# Firebase Web Config (Firebase Console -> Project Settings)
NEXT_PUBLIC_FIREBASE_API_KEY=your-firebase-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
NEXT_PUBLIC_FIREBASE_APP_ID=your-app-id
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=your-measurement-id

# YouTube Data API v3 (for /admin -> YouTube Stats live counter)
YOUTUBE_API_KEY=your-youtube-api-key

# OpenAI (optional — for floating Valkora AI chat widget)
OPENAI_API_KEY=your-openai-api-key
OPENAI_MODEL=gpt-6-luna
```

### 3. Run locally
```bash
npm run dev
```

Open **http://localhost:3000** for the public site and **http://localhost:3000/admin** for the dashboard.

For complete beginner steps on **Firebase Authentication, Firestore Rules, Storage Rules, and free Vercel hosting**, see [**SETUP_GUIDE.md**](./SETUP_GUIDE.md).

---

## 🔒 Security

- All secrets live in `.env.local` (excluded via `.gitignore`).
- `firestore.rules` allows public reads on portfolio content, visitor counter increments on `analytics_*`, public inquiry creation, and locks **all content edits, uploads, and inquiry reads** to authorized admin UIDs only.
- `storage.rules` restricts uploads to authenticated admins, image MIME types only, and max **5 MB** per file.

---

<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:8B5CF6,50:19191F,100:09090B&height=110&section=footer" width="100%" alt="Footer Wave" />

Made for **Bhavya (`@ValkoraGaming`)** · Star ⭐ this repo if you like the build!

</div>
