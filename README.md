# vibeSPOT 🗺️

> **Real places, real vibes.** An anti-polished, real-time social discovery platform for Gen Z to explore cafes, hangouts, and niche spots through authentic community experiences.

![vibeSPOT](https://img.shields.io/badge/stack-MERN-orange?style=flat-square) ![Socket.io](https://img.shields.io/badge/realtime-Socket.io-black?style=flat-square) ![Tailwind](https://img.shields.io/badge/ui-Tailwind_CSS-38bdf8?style=flat-square) ![MongoDB](https://img.shields.io/badge/db-MongoDB-47A248?style=flat-square&logo=mongodb&logoColor=white)

---

## 📸 What is vibeSPOT?

Most discovery platforms are broken for Gen Z:
- **Zomato / Google Maps** → static, outdated, incentivized reviews
- **Instagram** → aesthetic-first, not honest
- **Reddit** → no location precision or real-time context

vibeSPOT fixes this. Posts are **uneditable**, optionally **ephemeral**, and **GPS-verified**. Instead of star ratings, places get community **vibe tags** like `💎 hidden gem`, `📚 study-friendly`, or `🙄 overrated`. The feed is hyperlocal — you only see posts within your radius.

---

## ✨ Features

| Feature | Description |
|---|---|
| 📍 **Location-based feed** | Posts within X km, filterable by New / 🔥 Trending / 💎 Hidden |
| 🎭 **Vibe tags** | Community tags instead of ratings — upvote or downvote each vibe |
| 📸 **Raw posts** | Text + images, uneditable after posting, optional 6/24/72hr expiry |
| ⭐ **Place ratings** | 1–5 star rating aggregated across all visitors |
| 🗳️ **Polls** | Quick polls attached to posts with live vote percentages |
| ⚡ **Impromptu meetups** | Create instant meetups with auto-expiry and real-time join via WebSocket |
| 🔖 **Save posts** | Bookmark any post to a private saved collection |
| 👤 **Profiles + follow** | Follow users, see their posts, followers, and following lists |
| 🔍 **Search** | Unified search for people and places with instant results |
| 🗺️ **Google Maps autocomplete** | Precise location picking when adding a new place |
| 💬 **Comments** | Threaded comments on every post with real-time updates |
| 🔐 **Auth** | Register/login with email **or** username, JWT + refresh token flow |
| 🖼️ **Profile pictures** | Upload avatar via Cloudinary |

---

## 🛠 Tech Stack

```
Frontend    React 18 + Vite + Tailwind CSS
Backend     Node.js + Express
Database    MongoDB (geospatial queries with $geoWithin + 2dsphere index)
Real-time   Socket.io (live feed, meetups, vibe votes)
Images      Cloudinary (posts, places, avatars)
Auth        JWT (access token 15m) + refresh tokens (7d)
Cache       Redis (optional)
```

---

## 📁 Project Structure

```
vibespot/
├── backend/
│   ├── config/
│   │   ├── db.js               # MongoDB connection
│   │   └── cloudinary.js       # Cloudinary + multer setup
│   ├── middleware/
│   │   └── auth.js             # JWT protect + optionalAuth
│   ├── models/
│   │   ├── User.js
│   │   ├── Post.js             # TTL index on expiresAt
│   │   ├── Place.js            # 2dsphere geo index
│   │   ├── Vibe.js
│   │   ├── Meetup.js
│   │   ├── Comment.js
│   │   ├── Follow.js
│   │   └── SavedPost.js
│   ├── routes/
│   │   ├── auth.js             # register, login (email OR username), refresh, edit profile
│   │   ├── posts.js            # feed, create, like, poll-vote, vibe-vote, delete
│   │   ├── places.js           # nearby, create, rate, add-vibe, posts
│   │   ├── meetups.js          # nearby, create, join
│   │   ├── vibes.js            # list, seed
│   │   ├── comments.js         # CRUD comments per post
│   │   └── users.js            # profile, follow, search, save posts
│   └── server.js               # Express + Socket.io entry point
│
├── frontend/
│   └── src/
│       ├── components/
│       │   ├── feed/PostCard.jsx
│       │   ├── layout/Layout.jsx
│       │   ├── meetups/MeetupCard.jsx
│       │   ├── places/PlaceCard.jsx
│       │   └── ui/
│       │       ├── Avatar.jsx
│       │       ├── StarRating.jsx
│       │       └── VibeChip.jsx
│       ├── context/
│       │   ├── AuthContext.jsx  # login, register, logout, setUser
│       │   └── LocationContext.jsx  # browser geolocation with Delhi fallback
│       ├── pages/
│       │   ├── FeedPage.jsx
│       │   ├── PlacesPage.jsx
│       │   ├── PlaceDetailPage.jsx
│       │   ├── CreatePlacePage.jsx  # Google Maps autocomplete
│       │   ├── CreatePostPage.jsx
│       │   ├── MeetupsPage.jsx
│       │   ├── SearchPage.jsx
│       │   ├── SavedPage.jsx
│       │   ├── ProfilePage.jsx
│       │   ├── EditProfilePage.jsx
│       │   ├── UserProfilePage.jsx
│       │   ├── LoginPage.jsx
│       │   └── RegisterPage.jsx
│       └── utils/
│           ├── api.js           # Axios + silent token refresh interceptor
│           └── socket.js        # Singleton Socket.io client
│
├── .env                         # ← fill this in (see Setup)
├── .gitignore
└── package.json
```

---

## 🚀 Setup & Installation

### 1. Clone the repo

```bash
git clone https://github.com/YOUR_USERNAME/vibespot.git
cd vibespot
```

### 2. Fill in `.env`

```env
# Server
PORT=5001
NODE_ENV=development

# MongoDB — get a free M0 cluster at https://cloud.mongodb.com
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/vibespot

# JWT — use any long random strings
JWT_SECRET=your_super_secret_jwt_key_here
JWT_REFRESH_SECRET=your_refresh_secret_here
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Redis (optional — leave blank to skip)
REDIS_URL=

# Cloudinary — free at https://cloudinary.com
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# Frontend URL for CORS
CLIENT_URL=http://localhost:5173
```

Also create `frontend/.env`:
```env
# Google Maps API key (for place autocomplete) — https://console.cloud.google.com
# Enable: Maps JavaScript API + Places API
VITE_GOOGLE_MAPS_KEY=
```

### 3. Install dependencies

```bash
# Backend
npm install

# Frontend
cd frontend && npm install && cd ..
```

### 4. Seed vibe tags (run once after first server start)

```bash
curl -X POST "http://localhost:5001/api/vibes/seed"
```

### 5. Run

```bash
# Terminal 1 — backend (auto-restarts with nodemon)
npm run dev:backend

# Terminal 2 — frontend
npm run dev:frontend
```

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:5001/api |

---

## 🔌 API Reference

<details>
<summary><strong>Auth</strong></summary>

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | — | Create account |
| POST | `/api/auth/login` | — | Login with email **or** username |
| POST | `/api/auth/refresh` | — | Refresh access token |
| POST | `/api/auth/logout` | — | Logout |
| GET | `/api/auth/me` | ✓ | Get current user |
| PATCH | `/api/auth/profile` | ✓ | Update bio, username, city, avatar |

</details>

<details>
<summary><strong>Posts</strong></summary>

| Method | Route | Auth | Description |
|---|---|---|---|
| GET | `/api/posts?lat=&lng=&filter=&vibe=` | opt | Location-based feed |
| POST | `/api/posts` | ✓ | Create post (multipart) |
| DELETE | `/api/posts/:id` | ✓ | Delete own post |
| POST | `/api/posts/:id/like` | ✓ | Toggle like |
| POST | `/api/posts/:id/poll-vote` | ✓ | Vote on poll |
| POST | `/api/posts/:id/vibe-vote` | ✓ | Upvote/downvote a vibe |
| GET | `/api/posts/:id/comments` | opt | List comments |
| POST | `/api/posts/:id/comments` | ✓ | Add comment |
| DELETE | `/api/posts/:id/comments/:cid` | ✓ | Delete own comment |

</details>

<details>
<summary><strong>Places</strong></summary>

| Method | Route | Auth | Description |
|---|---|---|---|
| GET | `/api/places/nearby?lat=&lng=&radius=&category=&vibe=` | opt | Nearby places |
| GET | `/api/places/:id` | opt | Place detail |
| POST | `/api/places` | ✓ | Add a place (multipart) |
| POST | `/api/places/:id/rate` | ✓ | Submit rating (1–5) |
| POST | `/api/places/:id/vibes/:vibeId` | ✓ | Add vibe to place |
| GET | `/api/places/:id/posts` | opt | Posts at this place |

</details>

<details>
<summary><strong>Users</strong></summary>

| Method | Route | Auth | Description |
|---|---|---|---|
| GET | `/api/users/search?q=` | opt | Search people + places |
| GET | `/api/users/saved/all` | ✓ | Get saved posts |
| POST | `/api/users/saved/:postId` | ✓ | Toggle save post |
| GET | `/api/users/:id` | opt | Public profile |
| POST | `/api/users/:id/follow` | ✓ | Follow/unfollow toggle |
| GET | `/api/users/:id/followers` | opt | Followers list |
| GET | `/api/users/:id/following` | opt | Following list |

</details>

<details>
<summary><strong>Meetups</strong></summary>

| Method | Route | Auth | Description |
|---|---|---|---|
| GET | `/api/meetups/nearby?lat=&lng=&radius=` | opt | Active meetups nearby |
| POST | `/api/meetups` | ✓ | Create meetup |
| POST | `/api/meetups/:id/join` | ✓ | Join meetup |

</details>

---

## ⚡ Socket Events

| Event | Direction | Description |
|---|---|---|
| `join_area` | client → server | Subscribe to geo-grid room |
| `post_added` | server → client | New post in your area |
| `post_deleted` | server → client | Post removed |
| `new_meetup` | server → client | New meetup nearby |
| `meetup_updated` | server → client | Participant joined |
| `vibe_updated` | server → client | Vibe vote changed |
| `new_comment` | server → client | Comment on a post |

---

## 🧠 Engineering Highlights

- **Geo queries** — MongoDB `2dsphere` index + `$geoWithin / $centerSphere` (compatible with Atlas M0 free tier)
- **Feed ranking** — score = `(likes × 2 + comments × 3) × e^(−hours/24)` time-decay
- **Ephemeral posts** — MongoDB TTL index on `expiresAt` field, auto-deleted by MongoDB
- **Auth** — 15-minute JWT access token + 7-day refresh token with silent renewal via Axios interceptor
- **Rate limiting** — 20 requests / 15 min on auth routes via `express-rate-limit`
- **Image pipeline** — Multer → Cloudinary with auto-resize (1200px, quality: auto)
- **Real-time** — Socket.io geo-grid rooms: `area_${Math.floor(lat*50)}_${Math.floor(lng*50)}`

---

## 🎨 Default Vibe Tags

Seeded automatically via `POST /api/vibes/seed`:

`🙄 overrated` &nbsp;·&nbsp; `💎 hidden gem` &nbsp;·&nbsp; `💕 date spot` &nbsp;·&nbsp; `📚 study-friendly` &nbsp;·&nbsp; `🎉 loud & lively` &nbsp;·&nbsp; `😌 chill vibes` &nbsp;·&nbsp; `💸 cheap eats` &nbsp;·&nbsp; `🤑 splurge-worthy` &nbsp;·&nbsp; `📸 insta-worthy` &nbsp;·&nbsp; `🐾 pet-friendly` &nbsp;·&nbsp; `🌙 late night` &nbsp;·&nbsp; `⚡ quick bite`

---

## 🗺️ Roadmap

- [ ] Map view (Leaflet pins for nearby posts + places)
- [ ] Push notifications (Web Push API)
- [ ] DMs / direct messages
- [ ] Trending vibes dashboard by neighborhood
- [ ] Community-verified place badges (5+ GPS-confirmed posts)
- [ ] Story-style ephemeral strips at feed top

---

## 📄 License

MIT
