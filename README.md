<div align="center">

# ✨ Aurum Studio

**Golden-luxury AI photography pose inspiration, digital wardrobe & virtual try-on platform — built for Web and Android.**

![React](https://img.shields.io/badge/React-19-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)
![Capacitor](https://img.shields.io/badge/Capacitor-8_Android-119EFF?style=flat-square&logo=capacitor&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3FCF8E?style=flat-square&logo=supabase&logoColor=white)
![Gemini](https://img.shields.io/badge/Google_Gemini-AI-8E75B2?style=flat-square&logo=googlegemini&logoColor=white)

</div>

---

## Overview

**Aurum Studio** (*aurum* = gold) brings two creative workflows into one dark-gold studio interface:

- **Photography Inspiration** — Curated pose gallery, community shoot feed (likes, comments, bookmarks), content scheduling calendar, Instagram import, and AI-powered pose suggestions.
- **Personal Fashion & Virtual Try-On** — Digital wardrobe with AI categorization, color-theory outfit combos, background removal (`@imgly/background-removal`), and an HTML5 Canvas avatar studio (**Dress Me**).
- **Android App (Capacitor + ML Kit)** — Native Kotlin companion under `android/` with live camera horizon sensing, ML Kit pose landmark coaching, and scene-based pose recommendations.

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite 8, React Router 7, Vanilla CSS, Lucide Icons |
| **Computer Vision** | MediaPipe Tasks Vision, `@imgly/background-removal`, Android ML Kit |
| **Backend** | Node.js, Express (ES Modules), JWT + bcryptjs, Multer |
| **Database & Media** | Supabase (PostgreSQL via `pg`), Cloudinary |
| **AI** | Google Gemini API (pose categorization, suggestions & color analysis) |
| **Mobile** | Capacitor 8 + Kotlin Android app (`android/`) |
| **Optional Microservice** | Hugging Face ZeroGPU Gradio space (`hf_space/`) |

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env
# Fill in DATABASE_URL, JWT_SECRET, CLOUDINARY_*, GEMINI_API_KEY

# 3. Run the frontend dev server
npm run dev

# 4. Run the Express backend (in a separate terminal)
node server/index.js
```

> Full architecture, database schema, API routes, and design tokens are documented in [PROJECT.md](./PROJECT.md).

## Security

- `.env`, built APKs/AABs, signing keys, and Gradle build outputs are excluded via `.gitignore`.
- Never commit live secrets; use `.env.example` as a placeholder template.
