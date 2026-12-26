# After Hours — Snakes & Ladders

An adults-only, consent-first Snakes & Ladders party game for couples and groups, designed for online multiplayer across separate devices.

## Stack

- React + TypeScript + Vite
- Supabase Auth (anonymous player sessions + email magic-link admin sign-in)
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

## Current systems

The app includes couples/group setup, online rooms, realtime player lists, a synchronized 100-square board, server-authoritative dice and turns, snakes/ladders, exact-roll finish, extra turns on six, Truth/Dare draws, automatic non-six punishments, pass/complete controls, deck exhaustion/reshuffling, shuffled Couples clothing penalties, and a secure admin card manager.

Run all three SQL scripts in order (`online_rooms.sql`, `gameplay_engine.sql`, then `card_game_system.sql`) in the After Hours Supabase project. See [Supabase setup](./supabase/README.md) for the first-admin bootstrap step.

The current database seed includes 318 organized Truth and Dare prompts. Male/Female punishment decks still need the user's card content. Earlier card batches also need final duplicate review. See [MEMORY.md](./MEMORY.md) for source notes and rules.

## Safety

The game is intended only for consenting adults. Players can pass any card. Do not pressure players to perform an activity, and do not share private or intimate content without explicit consent.
