# Messy Data Organizer

Data processing application that converts unstructured text, PDFs, and images into Excel workbooks.

## Project Structure

- **`frontend/`** - React application (Vite + TypeScript)
- **`backend/`** - Supabase Edge Functions (Deno)

## Architecture
1. Frontend collects text or file input
2. Supabase Edge Function `process-data` handles requests
3. Gemini 2.5 Flash API processes data with JSON schema enforcement
4. Response normalized and returned to UI
5. Client generates Excel workbook with summary sheet

## Tech Stack
- Frontend: Vite, React 18, TypeScript, Tailwind CSS, shadcn/ui, TanStack Query, React Router
- Backend: Supabase Edge Functions (Deno), Gemini 2.5 Flash API
- Export: xlsx library

## Prerequisites
- Node 18+
- Supabase CLI
- Google API key with Gemini 2.5 Flash access

## Development

### Frontend

```bash
cd frontend
npm install
```

Create `.env` file:
```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_key
```

```bash
npm run dev
```

### Backend

```bash
cd backend
npm install -g supabase
supabase secrets set GOOGLE_API_KEY=your_google_api_key
supabase functions deploy process-data
```

## Production Build

```bash
cd frontend
npm run build

cd backend
supabase functions deploy
```

## Configuration
- Set `GOOGLE_API_KEY` as Supabase secret
- Configure frontend environment variables at build time
