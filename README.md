# Deepak Kumar A. P. — Personal Engineering Portfolio

Corporate-grade personal portfolio, intellectual property showcase, startup initiatives index, and secure Admin CMS for **Deepak Kumar A. P.** (B.E. Electronics Engineering, VLSI Design and Technology, PSNA College of Engineering and Technology, Dindigul, Tamil Nadu, India).

## Tech Stack

- **Frontend:** React 19, Vite, TypeScript, Tailwind CSS v4, Lucide React
- **Database & Auth:** Firebase Authentication (Google Sign-In) & Cloud Firestore (`firebase-applet-config.json`, `firestore.rules`, `firebase-blueprint.json`)
- **Backend Uploads:** Express (`server.ts`) verifying Firebase ID tokens (RS256) for magic-byte-validated image & PDF uploads (`data/uploads/`)
- **Fonts:** Plus Jakarta Sans, Public Sans, and IBM Plex Mono

## Key Features

- **Corporate Minimal Design:** Clean white and navy palette (`#0B1F3A`, `#1D4ED8`) with restrained typography, crisp hero framing, text-first project/venture cards (showing cover images only when uploaded), and responsive mobile navigation.
- **Verified Identity & Content:**
  - Real portrait photograph served from `public/assets/aistudio/IMG-20261227-WA0001_d913bd38.jpg`.
  - **03 Published Patents** & **01 Copyright Grant** with editable official registration numbers, inventor details, dates, PDFs, and verification links.
  - **8 Programming Languages / HDLs** with qualitative editable proficiency labels (no fabricated percentages).
  - **4 Industry-Oriented Technical Domains:** Embedded Systems & Sensor Integration, AI & Data Technologies, VLSI & Semiconductor Engineering (Front-End, DFT, STA), and Computing Environments.
  - **Completed & IP-Backed Projects** and **Startup / Ongoing Research Ventures** (`MASHA AIOS`, `Eden Sync`, `VLSI Expert`, `Underwater Multi-Mission Monitoring System`), each opening a rich detail view.
  - **Dual Resume Templates:** Technical Engineering Resume and Founder & Innovation Profile with printable PDF export and custom PDF upload support.
- **Secure Admin CMS (`/admin`):**
  - Sign in with Google restricted to the verified owner account (`kumarapdeepak16@gmail.com`) and enforced by Cloud Firestore security rules.
  - Publish/unpublish toggles split between private `/portfolio_drafts/main` and public `/portfolio_public/main`.
  - Private contact inquiry inbox stored in Firestore (`/contact_inquiries`) readable only by verified admin.
  - Upload/replace/remove profile photo, optional cover photo, resume PDFs, project images/diagrams, patent/copyright PDFs, and certificate scans.
  - **Export JSON** backup button for committing portfolio updates to GitHub.

## Environment Variables

Copy `.env.example` to `.env` for local runs or configure secrets in your hosting dashboard:

```env
ADMIN_PASSCODE=your-strong-private-passcode
```

- Never prefix `ADMIN_PASSCODE` with `VITE_`.
- When `ADMIN_PASSCODE` is unset on first run, visiting `/admin` displays a one-time setup form that stores a salted `scrypt` hash in `data/admin.json` (gitignored).
- A configured `ADMIN_PASSCODE` always overrides any local claimed hash.

## Local Development

```bash
npm install
npm run dev
```

Runs the Express API and Vite middleware on `http://localhost:3000`.

## Production Build

```bash
npm run build
```

Outputs the production frontend bundle to `dist/`. To run the full-stack server in production:

```bash
NODE_ENV=production npm start
```

## Deployment Guide: GitHub & Vercel

1. **Export from Google AI Studio:** Export or download this repository (do not commit `.env`, `data/admin.json`, or `data/inquiries.json`).
2. **Create a GitHub Repository:**
   ```bash
   git init
   git add .
   git commit -m "Initial portfolio release"
   git branch -M main
   git remote add origin https://github.com/kumarapdeepak16-lgtm/<your-repo-name>.git
   git push -u origin main
   ```
3. **Deploy on Vercel:**
   - Import the GitHub repository in Vercel.
   - Framework Preset: **Vite**.
   - Build Command: `npm run build`.
   - Output Directory: `dist`.
   - `vercel.json` is already configured with SPA rewrites so `/projects/...` and `/admin` routes work cleanly.
   - Note on serverless persistence: Vercel hosts static frontend assets cleanly out of the box (falling back to `src/data/defaultPortfolio.ts`). For persistent live media/data writes after deploying to Vercel, either export `portfolio-backup.json` from the Admin Dashboard into `src/data/defaultPortfolio.ts` and redeploy, or connect the Express backend to a persistent host / external object storage (e.g., Vercel Blob, S3, or Cloudinary).

## Project Structure

```text
server.ts                            # Express API, auth, uploads, and Vite/static serving
vercel.json                          # SPA routing configuration for Vercel
src/
  types/portfolio.ts                 # Shared TypeScript interfaces
  data/defaultPortfolio.ts           # Verified initial content for Deepak Kumar A. P.
  utils/api.ts                       # Typed API client
  utils/safeUrl.ts                   # URL & video embed sanitization
  utils/imageOptimize.ts             # Client-side image optimization
  components/
    Header.tsx                       # Sticky 3-zone corporate navbar + mobile drawer
    HeroSection.tsx                  # Split-screen hero with real portrait & IP summary strip
    AboutAndSkillsSection.tsx        # Biography, 8 skill cards, 4 industry domains
    IntellectualPropertySection.tsx  # 03 Published Patents + 01 Copyright Grant
    ProjectsAndVenturesSection.tsx   # Completed projects + startup/ongoing ventures
    CertificationsAndTimelineSection.tsx # Certifications + achievements timeline
    ResumeAndContactSection.tsx      # Dual resume tracks + validated contact form
    Footer.tsx                       # Corporate footer + back-to-top + Admin link
    ProjectDetailModal.tsx           # Full project detail view & gallery
    ResumeModal.tsx                  # Printable dual-track resume preview
    MediaPlaceholder.tsx             # Neutral architectural placeholder frame
    MediaUploadControl.tsx           # Admin image/PDF uploader with preview
    AdminDashboard.tsx               # Secure Admin CMS & inquiry inbox
```

## Note on Contact Form

The contact form validates inputs and stores inquiries inside the server-side private Admin Inbox (`data/inquiries.json`). It does not claim to send external SMTP emails automatically; direct email composition links to `kumarapdeepak16@gmail.com` are provided alongside the form.
