# Architecture

## Request Flow

```
Browser → proxy.ts (route guard) → App Router
  ├── Server Components  → vault-parser.ts (fs read) + db queries
  └── Client Components → Zustand store (XP, attempts, UI state)
                        → /api routes (quiz submit, progress save)
```

## Key Patterns

**Vault Parser** (`lib/vault-parser.ts`): Server-only. Reads `/vault/courses/**` at request time. Returns typed `Course[]`. No caching — vault is local and small.

**XP Engine** (`lib/store.ts`): Zustand with `persist` (localStorage) for optimistic UI. On lesson complete, also POSTs to `/api/progress` to write durable record to Neon.

**Auth**: Single admin user. Password checked against `ADMIN_SECRET` env var. HMAC-SHA256 token in `admin_token` cookie (7-day TTL). `proxy.ts` guards `/admin/*`.

**Quiz Flow**: Lesson page renders markdown → user takes quiz (client component) → score POSTed to `/api/quiz` → on pass, XP animation fires → "It Worked / It Failed" check.

## DB Tables

- `users` — single learner row (stats, streak, total XP)
- `lesson_progress` — per-lesson completion, attempts, XP earned, quiz score
- `quiz_attempts` — each quiz submission with answers + score
- `courses_cache` — optional: snapshot of vault metadata for stats aggregation

## Design System (matches portfolio exactly)

- Background: `#0a0a0a`, Surface: `#0d0d0d`, Border: `#1a1a1a`
- Accent: `#d4f600` (lime-yellow), Text: `#e0e0e0`, Muted: `#666`
- Font: Geist Mono everywhere, border-radius: `2px`
- Panel pattern: `border border-[#1a1a1a] rounded-[2px]` with header row
- Buttons: primary = `bg-[#d4f600] text-black`, ghost = `border border-[#2a2a2a] text-[#666]`
