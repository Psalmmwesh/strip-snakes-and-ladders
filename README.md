# After Hours — Snakes & Ladders

An adults-only, consent-first Snakes & Ladders party game for couples and groups, designed for online multiplayer across separate devices.

## Stack

- React + TypeScript + Vite
- Supabase Auth (anonymous player sessions)
- Supabase Postgres for rooms and players
- Supabase Realtime for live lobby updates

## Getting started

1. Install Node.js (a current LTS release).
2. Copy `.env.example` to `.env.local`.
3. Follow [Supabase online-room setup](./supabase/README.md).
4. Install dependencies and start the app:

```bash
npm install
npm run dev
```

## Current status

The initial implementation includes the responsive landing page, couples/group setup, online room creation and joining, invite codes, and realtime player lists when Supabase is configured.

The full synchronized board, dice and turn engine, snakes/ladders, complete card decks, clothing penalties, and admin card management are still in progress. See [MEMORY.md](./MEMORY.md) for the gameplay rules, organized card library, and project decisions.

## Safety

The game is intended only for consenting adults. Players can pass any card. Do not pressure players to perform an activity, and do not share private or intimate content without explicit consent.
