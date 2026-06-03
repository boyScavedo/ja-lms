@AGENTS.md

# ja-lms — CLAUDE.md

## Stack

| Layer | Tech | Version |
|---|---|---|
| Framework | Next.js App Router | 16.2.7 |
| Language | TypeScript | 5+ |
| Styling | Tailwind CSS v4 | 4.x |
| DB | Drizzle ORM + Neon Postgres | drizzle 0.45, @neondatabase/serverless 1.1 |
| Animation | Framer Motion | 12.x |
| State | Zustand + persist | 5.x |
| Icons | lucide-react | latest |
| Markdown | gray-matter + remark + rehype-pretty-code | — |

## Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Dev server (Turbopack default in Next 16) |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npx tsc --noEmit` | Type-check |
| `npm run db:push` | Push schema to Neon |
| `npm run db:studio` | Drizzle Studio |
| `npm run db:generate` | Generate migrations |

## Project Layout

```
app/                  Next.js App Router routes
  admin/              Password-protected admin panel
  api/                API route handlers
  course/[slug]/      Course view + lesson player
components/           Shared UI (navbar, footer, cursor, animated-section)
db/                   Drizzle schema + client (index.ts, schema.ts)
lib/                  vault-parser, store (zustand), auth, utils
vault/                Local markdown course content (never committed with secrets)
  courses/[slug]/
    course.json
    lessons/*.md
.claude/commands/     Slash command skills (create-course.md)
.agents/              Subagent definitions and wiki
```

## Judgment Boundaries

**NEVER:**
- Sync access to `cookies()`, `headers()`, `params` — all async in Next 16
- Use `middleware.ts` — renamed to `proxy.ts` in Next 16
- Expose `ADMIN_SECRET` or `DATABASE_URL` in client code
- Write to vault files without explicit user request

**ASK FIRST:**
- Any DB schema changes (may require migration)
- Adding new npm dependencies
- Changing the XP formula in `lib/store.ts`

**ALWAYS:**
- Use `proxy.ts` (not `middleware.ts`) for route guards in Next 16
- Await `cookies()` and `params` — they are Promises in Next 16
- Keep vault parser server-only (`"use server"` or in Server Components only)
- Match portfolio design: `#0a0a0a` bg, `#d4f600` accent, `border-radius: 2px`, Geist Mono

## Conventions

- Tailwind v4: config lives in `globals.css` via `@theme inline {}` — no `tailwind.config.js`
- Auth: HMAC-SHA256 cookie, 7-day TTL, same pattern as portfolio `lib/auth.ts`
- All page params are `Promise<{...}>` — destructure with `await`
- `"use client"` only when strictly needed (event handlers, hooks, zustand)
- Vault parser runs server-side only — never import in client components

## Agentic Config

- Skills: `.claude/commands/` (slash commands), `.agents/skills/`
- Subagents: `.agents/agents/`, `.claude/agents/`
- Wiki: `.agents/wiki/architecture.md`, `.agents/wiki/domain.md`
