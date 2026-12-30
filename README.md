# Match Vertex

Football analysis and predictions web app built with Next.js (App Router), Tailwind CSS, and Supabase, with Flutterwave for payments.

## Requirements

- Node.js 20+
- npm

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Configure environment variables:

   ```bash
   cp .env.example .env.local
   ```

   Fill in Supabase and Flutterwave credentials for live persistence and checkout. `DEMO_AUTH=true` enables local demo sign-in.

3. (Optional) Apply the database schema and RLS policies in `supabase/migrations/` to your Supabase project.

## Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

- `npm run dev` — start the development server
- `npm run build` — create a production build
- `npm run start` — serve the production build
- `npm run lint` — run ESLint

## Project layout

- `src/app` — routes, server actions, and API handlers
- `src/components` — UI components
- `src/lib` — data stores, auth, payments, Supabase clients, and shared types
- `src/proxy.ts` — session refresh middleware
- `public/` — static assets
- `supabase/migrations/` — Postgres schema and row-level security policies
