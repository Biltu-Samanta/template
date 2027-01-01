# GitSkin Studio (`template`)

Dynamic **GitHub Profile Skin Marketplace** + **Canva-style Drag-and-Drop Builder** built with **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS**, **Clerk Auth**, and a custom **real-time SVG compiler** (`/api/render`).

## Key Features
- **Public Marketplace (`/`)**: Preview animated GitHub profile skins live with any `@username`, filter by category, toggle Dark/Light mode, and export GitHub-safe `<picture>` `README.md` code.
- **Canva-Style Drag-and-Drop Builder (`/builder`)**: Add 10 modular blocks (`Hero`, `Nav Pills`, `PCB Divider`, `Telemetry HUD`, `Projects 2×2`, `Tech Stack`, `3D Contribution City`, `Commit Snake`, `Custom Banner`, `Signal Footer`), reorder or switch to **Free Canvas** X/Y dragging, edit live colors/glow/radius/scanlines, auto-compile SVG/README/JSON code, and publish straight to the marketplace.
- **Live SVG API (`/api/render`)**: Returns `Content-Type: image/svg+xml` directly (`?slug=cyber-console&username=Biltu-Samanta&block=blk-hero&mode=dark`), so once deployed on **Vercel**, every exported `<picture>` README block loads live inside GitHub profiles.
- **Admin Dashboard (`/admin`)**: Manage published/draft skins, featured flags, edits, deletions, and demo orders.
- **Clerk Auth (`/sign-in`, `/sign-up`)**: Ready for `@clerk/nextjs` v7 with safe fallback when env vars are unset.

## Run Locally
```bash
npm install
npm run dev
```

## Deploy to Vercel (Free Tier)
1. Import `https://github.com/Biltu-Samanta/template` in Vercel.
2. Add optional environment variables (see `.env.example`):
   - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
   - `CLERK_SECRET_KEY`
   - `GITHUB_TOKEN` (optional, raises GitHub API rate limits)
3. Deploy — once live at `https://<your-domain>.vercel.app`, copy any skin's `README.md` export and paste it into your `username/username` GitHub profile repo!

## Upgrade Storage to Supabase (Optional Free Tier)
Use `supabase/schema.sql` inside your Supabase SQL Editor when switching from the built-in JSON / in-memory store (`src/lib/store.ts`) to persistent cloud Postgres.
