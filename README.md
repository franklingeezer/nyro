# AETHER — Phase 3

Personal AI with persistent memory, smart titles, and cinematic UI.

## What's new in Phase 3

| Feature | Details |
|---|---|
| **Auto memory extraction** | After every 4 exchanges, Aether uses the LLM to extract lasting facts about you |
| **Manual memory pinning** | Pin your own facts from the Memory tab in the sidebar |
| **Memory injection** | All stored memories are sent with every request — Aether stays informed |
| **AI-generated chat titles** | Groq generates a smart 3–6 word title from your first message |
| **Date-grouped history** | Sidebar history is grouped: Today / Yesterday / This week / Older |
| **Memory tab** | New sidebar tab shows all memories (auto + pinned) with delete support |
| **Framer Motion animations** | Messages, sidebar, status badge, and empty state all animate |

## Supabase — new table required

Run this in your Supabase SQL editor:

```sql
create table memories (
  id uuid primary key default gen_random_uuid(),
  content text not null,
  type text not null default 'auto', -- 'auto' | 'pinned'
  created_at timestamptz default now()
);
```

Your existing `conversations` and `messages` tables are unchanged.

## Setup

1. Copy `.env.local.example` → `.env.local` and fill in your keys
2. Run the SQL migration above in Supabase
3. `npm install && npm run dev`

## .env.local

```
XAI_API_KEY=your_groq_api_key
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## How memory works

- **Auto-extract**: Every 8 messages (4 exchanges), the LLM silently reads the conversation and extracts facts about you into the `memories` table.
- **Manual pin**: Open the Memory tab → "Pin a memory" → type anything → Save.
- **Injection**: On every chat request, all memories are formatted and injected into the system prompt. Aether doesn't announce this — it just knows.

## Project structure

```
app/
  page.tsx                 ← Main orchestrator (memory load, send, extract)
  globals.css              ← CSS variables + animations
  api/
    chat/route.ts          ← LLM call with memory injection
    title/route.ts         ← AI title generation (NEW)
    memory/route.ts        ← Memory extraction endpoint (NEW)
components/
  Chat.tsx                 ← Animated chat panel
  Sidebar.tsx              ← Chats + Memory tabs, date grouping (NEW)
  MessageBubble.tsx
  TypingIndicator.tsx
lib/
  db.ts                    ← Supabase queries incl. memory CRUD (UPDATED)
  types.ts                 ← Message + Memory types (UPDATED)
  supabase.ts
```
