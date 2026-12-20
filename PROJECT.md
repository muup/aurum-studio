# Aurum Studio — Full Project Document

> A premium photography pose inspiration and personal fashion platform.
> Golden luxury aesthetic. AI-powered. Built with React + Express + Supabase.

---

## 1. What We're Building

**Aurum Studio** is a full-stack web application with two core purposes:

1. **Photography Inspiration** — A curated gallery of professional poses, a community feed where users share their own shoots, AI-powered pose suggestions, and an Instagram import tool to save inspiration from social media.

2. **Personal Fashion Platform** — A digital wardrobe where users photograph their clothing, AI analyzes and categorizes each piece, and a virtual "Dress Me" feature where users build a fully customizable Bitmoji-style avatar and try on their wardrobe items virtually.

### Design Language
- **Name**: Aurum Studio (Latin: *aurum* = gold)
- **Theme**: Golden luxury — dark backgrounds, gold gradients, glass-morphism cards
- **Typography**: Playfair Display (headings) + Inter (body)
- **Colors**: Deep charcoal backgrounds (`#0A0806`), gold accents (`#D4A853` to `#F0C87A`), subtle warm borders

---

## 2. Tech Stack

| Layer | Technology | Why |
|---|---|---|
| **Frontend** | React 18 + TypeScript + Vite | Fast, type-safe, modern |
| **Styling** | Vanilla CSS with CSS custom properties | No framework lock-in, full design control |
| **Routing** | React Router v6 | SPA navigation |
| **Backend** | Node.js + Express.js (ES Modules) | Simple, lightweight API |
| **Database** | PostgreSQL via Supabase | Free, persistent, scalable |
| **DB Client** | `pg` (node-postgres) pool | Direct SQL, no ORM overhead |
| **Auth** | JWT (jsonwebtoken) + bcryptjs | Stateless, secure |
| **Image Storage** | Cloudinary | 25GB free, auto-optimization |
| **AI** | Google Gemini 1.5 Flash | Multimodal image analysis |
| **File Uploads** | multer (memory storage) | Zero-disk, straight to Cloudinary |
| **Avatar Rendering** | HTML5 Canvas 2D API | No third-party SDK needed |

---

## 3. Project Structure

```
aurum-studio/
├── src/                          # React frontend
│   ├── App.tsx                   # Root router + layout
│   ├── index.css                 # Global design system (CSS vars, utilities)
│   ├── main.tsx                  # Entry point
│   ├── context/
│   │   └── AuthContext.tsx       # JWT auth state (user, token, login/logout)
│   ├── data/
│   │   └── avatarConfig.ts       # All avatar customization constants + types
│   ├── components/
│   │   ├── Sidebar.tsx           # Main navigation sidebar
│   │   ├── Sidebar.css
│   │   ├── AvatarCanvas.tsx      # Canvas 2D avatar renderer
│   │   ├── AvatarCreator.tsx     # Full Bitmoji-style customization UI
│   │   └── AvatarCreator.css
│   ├── pages/
│   │   ├── Gallery.tsx           # Pose library + Instagram import
│   │   ├── Feed.tsx              # Community posts feed
│   │   ├── AiSuggester.tsx       # AI pose recommendation engine
│   │   ├── Scheduler.tsx         # Content scheduling calendar
│   │   ├── Wardrobe.tsx          # Personal clothing management
│   │   ├── DressMe.tsx           # Virtual avatar try-on (3-step)
│   │   ├── Profile.tsx           # User profile + settings
│   │   └── Auth.tsx              # Login + Register
│   └── services/
│       └── api.ts                # Frontend API helper functions
│
├── server/                       # Express backend
│   ├── index.js                  # Server entry, mounts all routes
│   ├── db/
│   │   └── database.js           # pg Pool + queryAll/queryOne/runSql helpers
│   ├── middleware/
│   │   └── auth.js               # JWT verification middleware
│   ├── routes/
│   │   ├── auth.js               # POST /register, POST /login, GET /me
│   │   ├── poses.js              # CRUD + Instagram import + AI suggest
│   │   ├── posts.js              # Community posts, likes, comments
│   │   ├── bookmarks.js          # Bookmark toggle
│   │   ├── schedule.js           # Scheduled post CRUD
│   │   ├── wardrobe.js           # Wardrobe CRUD + AI analyze + color combos
│   │   ├── outfits.js            # Saved outfit CRUD
│   │   ├── avatar.js             # Avatar config save/load
│   │   └── upload.js             # Cloudinary image upload endpoint
│   └── services/
│       ├── gemini.js             # Gemini AI for pose categorization + suggestions
│       ├── instagram.js          # Instagram oEmbed fetcher
│       ├── storage.js            # Cloudinary upload/delete service
│       └── colorAnalysis.js      # AI color theory combo generator
│
├── supabase/
│   └── migrations/
│       └── 001_initial.sql       # Full DB schema + 20 seed poses
│
├── .env                          # Environment variables (never committed)
├── .env.example                  # Template with documentation
├── package.json                  # Frontend deps (React, Vite, etc.)
└── vite.config.ts                # Vite + proxy config (API to localhost:3001)
```

---

## 4. Database Schema

All tables in Supabase (PostgreSQL). Connection via `pg` pool with `DATABASE_URL`.

```
users               id, username, email, password, display_name, avatar_url, bio, instagram_handle
poses               id, title, description, category, mood, difficulty, image_url, tips, tags, likes_count
user_posts          id, user_id, pose_id, image_url, caption, instagram_url, likes_count
comments            id, post_id, user_id, content
bookmarks           id, user_id, pose_id  [UNIQUE user_id+pose_id]
likes               id, user_id, post_id  [UNIQUE user_id+post_id]
scheduled_posts     id, user_id, title, caption, platform, scheduled_date, scheduled_time, status, hashtags
wardrobe_items      id, user_id, name, category, image_url, cleaned_image_url, colors_json, tags
outfits             id, user_id, name, items_json, avatar_config_json, preview_image_url
avatar_configs      id, user_id [UNIQUE], config_json, updated_at
```

**Conventions:**
- All IDs: `BIGSERIAL PRIMARY KEY`
- All timestamps: `TIMESTAMPTZ DEFAULT NOW()`
- JSON blobs stored as TEXT (`colors_json`, `items_json`, `config_json`)
- Special characters in `DATABASE_URL` password must be URL-encoded (`@` to `%40`, `?` to `%3F`)

---

## 5. API Routes

**Base URL (dev):** `http://localhost:3001/api`

### Auth
```
POST   /api/auth/register           Create account, returns JWT
POST   /api/auth/login              Verify credentials, returns JWT
GET    /api/auth/me                 Get current user (auth required)
```

### Poses
```
GET    /api/poses                   List all poses (?category= &mood= &search=)
GET    /api/poses/:id               Single pose
POST   /api/poses                   Create pose (auth)
POST   /api/poses/import-instagram  Import from Instagram URL (auth)
POST   /api/poses/ai-suggest        AI pose suggestions from scene description
```

### Posts (Community Feed)
```
GET    /api/posts                   Feed with user join
POST   /api/posts                   Create post (auth)
POST   /api/posts/:id/like          Toggle like (auth)
GET    /api/posts/:id/comments      Get comments
POST   /api/posts/:id/comments      Add comment (auth)
```

### Wardrobe
```
GET    /api/wardrobe                User's clothing items (auth)
POST   /api/wardrobe                Add item (auth)
PUT    /api/wardrobe/:id            Update item (auth)
DELETE /api/wardrobe/:id            Delete item (auth)
POST   /api/wardrobe/analyze        AI analyze clothing photo (auth)
POST   /api/wardrobe/color-combos   AI color theory combos from hex array (auth)
```

### Other
```
GET/POST        /api/bookmarks, /api/bookmarks/:poseId    Bookmark toggle
GET/POST/PUT/DELETE  /api/schedule/:id                    Content calendar
GET/POST/DELETE /api/outfits/:id                          Saved outfits
GET/PUT         /api/avatar                               Avatar config
POST            /api/upload/image                         General image upload
POST            /api/upload/clothing                      Clothing image (auto-process)
GET             /health                                   Uptime ping
```

---

## 6. Pages

### Pose Gallery (`/`)
Pose card grid with filters (category, mood, difficulty), search, bookmark toggle, and Instagram import modal. AI auto-categorizes imported poses.

### Community Feed (`/feed`)
Instagram-style feed of user posts. Like, comment, share. Post creation with image upload. Instagram URL embeds.

### AI Suggester (`/ai`)
Form inputs: scene, people count, lighting, mood, occasion. Sends to Gemini, returns 3-5 pose suggestions with tips. Saveable to gallery.

### Scheduler (`/scheduler`)
Calendar view of content. Create/edit/delete scheduled posts with platform selection and status tracking.

### My Wardrobe (`/wardrobe`)
Clothing grid by category. Add via camera (`getUserMedia`) or file upload. AI fills name/category/colors automatically. Color combo AI suggestions across wardrobe. Item detail with delete.

### Dress Me (`/dress-me`)
**Step 1 — Avatar Creator:** Rendered on Canvas 2D. Customizable:
- Body type (6 options), gender style (feminine/neutral/masculine)
- Skin tone (10), face shape (6)
- Eyes: shape (8) + iris color (8)
- Eyebrows: shape (8) + color
- Nose shape (8), lip shape (8) + color (8)
- Hair: 18 styles (short/medium/long/updo/none) + 16 colors
- Facial hair (9 styles), face extras (freckles, dimples, beauty mark, nose piercing)
- Glasses (6 styles) + color picker
- All changes render instantly on canvas

**Step 2 — Pick Outfit:** Browse wardrobe by slot. Selected colors apply to avatar in real-time. AI styling tip via Gemini. Pose toggle.

**Step 3 — Preview & Share:** Full render, save outfit, share to community feed.

### Profile (`/profile`)
Display name, bio, Instagram handle, avatar. Edit form. Activity stats.

### Auth (`/auth`)
Tabbed login/register. JWT in localStorage via AuthContext. Protected routes redirect here.

---

## 7. AI Features

All via **Google Gemini 1.5 Flash** REST API. Key: `GEMINI_API_KEY`. Smart fallbacks when key missing.

| Feature | Where | Input | Output |
|---|---|---|---|
| Pose categorization | `gemini.js` | Post metadata + URL | category, mood, difficulty, tips, tags |
| Pose suggestions | `poses.js` `/ai-suggest` | Scene description | Array of pose ideas |
| Clothing analysis | `wardrobe.js` `/analyze` | Image URL | name, category, colors[], tags |
| Color combos | `colorAnalysis.js` | Hex color array | Combos with color theory rule + tip |
| Style tip | `DressMe.tsx` via `/ai-suggest` | Outfit item names | 1-sentence advice |

---

## 8. Image Storage

**Cloudinary** — free tier 25GB storage + 25GB bandwidth/month.

Upload flow:
1. User captures photo or uploads file
2. `POST /api/upload/clothing` — multer receives into memory (no disk write)
3. `storage.js` → `cloudinary.uploader.upload()` to `aurum-studio/wardrobe/` folder
4. Cloudinary applies: `improve:50` (auto color/contrast) + `sharpen:50`
5. Returns `url` (original) and `cleaned_url` (transformed)
6. Frontend stores `cleaned_url` — this is what's displayed and used on the avatar

---

## 9. Avatar System

Custom-built — no third-party SDK.

- **Renderer**: `AvatarCanvas.tsx` — pure HTML5 Canvas 2D
- **Config**: `avatarConfig.ts` — typed constants for all options
- **Creator UI**: `AvatarCreator.tsx` — collapsible sections, swatch grids, option pills
- **Rendering order**: Hair back → Body → Clothing → Neck → Head → Hair front → Eyes → Brows → Nose → Lips → Facial hair → Glasses → Freckles/extras
- **Clothing on avatar**: primary color of each selected wardrobe item painted onto the body silhouette
- **Canvas size**: 300×420px (3:4.2 ratio)

---

## 10. Auth System

```
Register: hash password (bcryptjs, 12 rounds) → INSERT user → sign JWT
Login: SELECT user → bcrypt.compare() → sign JWT (7 day expiry)
Client: stores JWT in localStorage → sends as "Authorization: Bearer <token>"
Middleware: verifies JWT → attaches req.user → blocks 401 if invalid
```

JWT secret: 128-char cryptographic hex, pre-generated, stored only in `.env`.

---

## 11. Running Locally

```bash
# Terminal 1 — Backend (from aurum-studio/server/)
node index.js
# Should print:
#   Supabase PostgreSQL connected
#   Aurum Studio server running on port 3001

# Terminal 2 — Frontend (from aurum-studio/)
npm run dev
# Open: http://localhost:5173
```

Vite proxies all `/api/*` requests to `http://localhost:3001` automatically.

---

## 12. Environment Variables

```bash
# Database (Supabase) — URL-encode special chars in password
DATABASE_URL=postgresql://postgres:password@host:5432/postgres

# Auth
JWT_SECRET=<128-char hex — pre-generated, do not change>

# Image Storage (Cloudinary)
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# AI (optional — features degrade gracefully without it)
GEMINI_API_KEY=AIza...

# Social (optional — falls back to URL parsing)
INSTAGRAM_ACCESS_TOKEN=IGQVJx...

# Production only
FRONTEND_URL=https://your-app.vercel.app
PORT=3001
```

---

## 13. Deployment

| Service | Platform | Monthly Cost |
|---|---|---|
| Frontend | Vercel (free) | $0 |
| Backend | Railway | ~$5 |
| Database | Supabase (free tier) | $0 |
| Images | Cloudinary (free tier) | $0 |
| AI | Gemini API (free tier) | $0 |
| **Total** | | **~$5/mo** |
