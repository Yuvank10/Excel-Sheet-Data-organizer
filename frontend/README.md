# Frontend - Messy Data Organizer

This directory contains the React frontend application for the Messy Data Organizer.

## Tech Stack

- React 18 with TypeScript
- Vite for build tooling
- Tailwind CSS + shadcn/ui components
- Supabase client for backend communication
- React Query for data fetching

## Setup

1. Install dependencies:
```bash
bun install
# or
npm install
```

2. Create a `.env` file with your Supabase credentials:
```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

3. Start development server:
```bash
bun run dev
# or
npm run dev
```

## Build

```bash
bun run build
# or
npm run build
```

## Preview Production Build

```bash
bun run preview
# or
npm run preview
```
