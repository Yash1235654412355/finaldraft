# Skillfolio

Skillfolio is a production-oriented monorepo for a professional identity and portfolio platform built with React, Vite, Tailwind CSS, Framer Motion, Node.js, Express, and Supabase.

## Stack

- Frontend: React + Vite + Tailwind CSS + Framer Motion
- Backend: Node.js + Express
- Auth, database, realtime, storage: Supabase
- State: Zustand
- Routing: React Router DOM
- Icons: Lucide React

## Repository Layout

- `packages/frontend` - Vite app with landing, auth, feed, profile, discover, messages, notifications, settings, and admin views
- `packages/backend` - Express API with auth middleware, REST routes, uploads, realtime socket events, and admin controls
- `sql/schema.sql` - Supabase database schema, triggers, indexes, and RLS policies

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Create Supabase tables by running `sql/schema.sql` in the Supabase SQL editor.

3. Configure environment variables:

- Copy `packages/frontend/.env.example` to `packages/frontend/.env`
- Copy `packages/backend/.env.example` to `packages/backend/.env`

4. Create a Supabase storage bucket named `skillfolio-assets` and mark it public.

5. Run the app:

```bash
npm run dev
```

Frontend: `http://localhost:5173`
Backend: `http://localhost:5000`

## OAuth

Add these redirect URLs in Supabase Auth:

- `http://localhost:5173/auth/callback`
- `https://your-vercel-domain/auth/callback`
- `https://your-production-domain/auth/callback`

Enable Google and GitHub providers in the Supabase dashboard and supply the provider client IDs and secrets.

## Deployment

### Frontend on Vercel

- Root directory: `packages/frontend`
- Build command: `npm run build -w @skillfolio/frontend`
- Output directory: `packages/frontend/dist`

### Backend on Render or Railway

- Root directory: `packages/backend`
- Start command: `npm start`
- Expose `PORT`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `FRONTEND_URL`

### Database on Supabase

- Import `sql/schema.sql`
- Configure auth providers
- Create the `skillfolio-assets` storage bucket
- Confirm RLS policies are enabled

## Features Included

- Supabase auth with sign up, login, logout, password reset, and OAuth
- Public profiles at `/u/:username`
- Social feed with likes, comments, bookmarks, and trending views
- Project showcase pages
- Realtime notifications and messaging via Supabase + Socket.IO
- Admin analytics and moderation tools
- Theme switching and responsive layout
- QR/profile export-ready storage hooks and media upload endpoints

## Notes

This codebase is wired for real Supabase-backed data and should be deployed with the matching environment variables and schema applied.
