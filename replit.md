# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## رفيق App (artifacts/rafeeq)

A full-featured Arabic RTL Expo mobile app for a 30-day mindset transformation journey.

### Architecture
- **Framework**: Expo + expo-router (file-based routing)
- **Language**: TypeScript, Arabic RTL (I18nManager.forceRTL)
- **Storage**: AsyncStorage only (no backend DB)
- **AI**: Claude via API proxy at `/api/claude/chat` (uses `@workspace/integrations-anthropic-ai`)
- **Design**: Dark gold theme (#0d0d0f background, #c8a84b gold accent)

### Key Files
- `artifacts/rafeeq/context/RafeeqContext.tsx` — Global state (XP, habits, streak, combo, boss, etc.)
- `artifacts/rafeeq/services/storage.ts` — AsyncStorage wrapper for all persistence
- `artifacts/rafeeq/services/claude.ts` — Claude AI service (calls backend proxy)
- `artifacts/rafeeq/constants/colors.ts` — Dark gold design tokens
- `artifacts/rafeeq/constants/data.ts` — All static content (habits, quotes, badges, etc.)
- `artifacts/api-server/src/routes/claude.ts` — Backend proxy for Claude API

### 6 Tabs
1. **الرئيسية** (Home) — XP bar, daily quote, boss card, habits checklist, spin wheel
2. **اكتشف** (Discover) — Feed of cards: quotes, AI tips, income ideas, challenges
3. **التركيز** (Focus) — Pomodoro timer (25/45/90 min), mystery boxes
4. **رفيق** (Chat) — AI chat with 4 modes: warm/challenge/reflect/plan
5. **العادات** (Habits) — Journal, bad habits tracker, belief challenges, badges
6. **ذهنيتي** (Mindset) — Belief cards flip, vision board, analytics

### Gamification Systems
- XP + Levels (10 levels from مبتدئ to مليارديرات)
- Streak tracking + daily reset
- Combo multiplier (x2, x3, x5)
- Boss fights (5 boss types, daily damage from relevant habits)
- Spin wheel (daily prize)
- Mystery boxes (8 content types)
- 15 badges with unlock conditions
- Morning/evening rituals (+10 XP each)
