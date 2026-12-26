# Supabase setup — online rooms

This first milestone adds anonymous player sessions, private room creation/joining, and realtime player-list updates. No service-role key is used in the browser.

## 1. Create/configure a Supabase project

1. Open your Supabase project.
2. In **Authentication → Providers → Anonymous**, enable anonymous sign-ins.
3. Open **SQL Editor**, paste the complete contents of `supabase/online_rooms.sql`, and run it.
4. In a new SQL Editor query, paste the complete contents of `supabase/gameplay_engine.sql`, and run it. This adds the board state and secure online dice/turn functions.
5. In **Project Settings → API**, copy the Project URL and the publishable key (or legacy anon key). Never use the service-role/secret key in this app.

## 2. Configure the frontend

Copy `.env.example` to `.env.local` and fill in:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_PUBLISHABLE_OR_ANON_KEY
```

Restart the Vite dev server after changing environment variables.

## 3. Run locally

```bash
npm install
npm run dev
```

Open the local URL Vite prints. Open it on another device/browser, create a room on one and join with the six-character code on the other.

## Current milestone and limitations

- Couples rooms accept exactly 2 players; group rooms accept 3 or more players with no fixed maximum.
- Room creation/joining is backed by Supabase database functions.
- Player list changes are broadcast with Supabase Realtime.
- Anonymous sessions identify each browser/device. A player who clears browser storage may lose their anonymous identity.
- The synchronized 100-square board, dice rolls, snake/ladder movement, exact-roll finish, extra turn on six, and server-authoritative turn validation are implemented. Card draw/skip flow, clothing-order logic, admin card manager, and full deck import remain future milestones.
- The card samples in `src/data/cards.ts` are interface placeholders. The reviewed full deck content is maintained in the root `MEMORY.md` and must be imported before launch.
