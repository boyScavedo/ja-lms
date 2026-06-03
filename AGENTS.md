<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# ja-lms — AGENTS.md

## Mission

Single-user local Learning Management System. Reads structured Markdown courses from `/vault`, tracks XP + quiz scores + streaks in Neon Postgres, and renders them in a terminal-aesthetic dark UI matching the portfolio at `~/Projects/portfolio`. The `/create-course` slash command generates new vault content via AI research.

## Toolchain

| Task | Command |
|---|---|
| Dev | `npm run dev` |
| Build | `npm run build` |
| Type-check | `npx tsc --noEmit` |
| DB push | `npm run db:push` |
| DB studio | `npm run db:studio` |

## Judgment Boundaries

**NEVER** sync-access `cookies()`, `headers()`, or route `params` — async-only in Next 16.  
**NEVER** use `middleware.ts` — it's `proxy.ts` in Next 16 with export named `proxy`.  
**NEVER** import vault-parser in client components.  
**ASK FIRST** before modifying `db/schema.ts` or the XP formula.

## Non-Standard Tooling

- **Next.js 16**: `middleware.ts` → `proxy.ts`, all request APIs are async, Turbopack default
- **Tailwind v4**: No `tailwind.config.js`. All config in `globals.css` under `@theme inline {}`
- **Vault**: Local filesystem at `/vault/courses/`. Parsed server-side only via `lib/vault-parser.ts`
- **Auth**: Custom HMAC cookie (`ADMIN_SECRET` env var), no NextAuth — see `lib/auth.ts`
- **XP Engine**: Zustand + Neon persist hybrid — real-time state in Zustand, durable stats in DB

## Agentic Resources

- Subagent definitions: `.agents/agents/`
- Reusable workflows: `.agents/skills/`
- Architecture notes: `.agents/wiki/architecture.md`
- Domain concepts: `.agents/wiki/domain.md`
- Slash commands: `.claude/commands/`
