# Supabase setup — After Hours

This setup configures anonymous player sessions, online rooms, synchronized gameplay, persistent card decks and admin access. No service-role key is used in the browser.

## 1. Create/configure a Supabase project

1. Open your Supabase project.
2. In **Authentication → Providers → Anonymous**, enable anonymous sign-ins.
3. Open **SQL Editor**, paste the complete contents of `supabase/online_rooms.sql`, and run it.
4. In a new SQL Editor query, paste the complete contents of `supabase/gameplay_engine.sql`, and run it. This adds the board state and secure online dice/turn functions.
5. In another new SQL Editor query, paste the complete contents of `supabase/card_game_system.sql`, and run it. This creates the persistent card library, admin allowlist, card-draw/skip RPCs, shuffled clothing orders, and automatic penalties. It also seeds the currently organized Truth and Dare cards.
6. In **Project Settings → API**, copy the Project URL and the publishable key (or legacy anon key). Never use the service-role/secret key in this app.

## 2. Configure the frontend

Copy `.env.example` to `.env.local` and fill in:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_PUBLISHABLE_OR_ANON_KEY
```

Restart the Vite dev server after changing environment variables. In **Authentication → URL Configuration**, add your local Vite URL (for example `http://localhost:5173`) and your deployed app URL to the allowed redirect URLs so admin magic links can return to the app.

## 3. Set up the first admin

1. In the app footer, open **Admin**.
2. Enter your admin email and open the one-time sign-in link Supabase sends you.
3. The app displays your Auth user ID and a one-line SQL command. Copy it and run it in the same project's SQL Editor to add your account to `private.game_admins`.
4. Return to the app and choose **I ran the SQL — check access**. The Card Manager will then be available.

The admin allowlist is stored in a private schema. Never put a service-role key in the frontend.

## 4. Run locally

```bash
npm install
npm run dev
```

Open the local URL Vite prints. Open it on another device/browser, create a room on one and join with the six-character code on the other.

## Current game systems

- Couples rooms accept exactly 2 players; Group rooms accept 3 or more players with no fixed maximum.
- Online rooms, player lists, board positions, dice rolls and turn ownership are synchronized through Supabase. Existing members can reconnect by room code after a refresh; the host can start another round after a winner is declared.
- Square 100 requires an exact roll; a six grants another turn.
- Truth and Dare cards can be drawn manually. Every non-six roll automatically triggers a punishment draw: Couples uses the active player's Male/Female punishment deck; Group uses that player's selected Dare deck.
- Any card can be completed or passed. Drawn cards are consumed for that room and are not repeated until that deck is exhausted, then the deck reshuffles.
- In Couples Mode, six consecutive non-six rolls trigger the next clothing item in a shuffled per-player order. Group Mode never uses clothing penalties.
- The Admin Card Manager supports adding, editing, enabling, disabling and deleting cards. Admin access is granted only to user IDs in `private.game_admins`.

## Card content status

The migration seeds 318 prompts currently present in the organized Truth and Dare sections of `MEMORY.md`: 176 Truths and 142 Dares. The earlier source-batch review/deduplication is still pending. Male and Female punishment decks are intentionally empty until the user supplies those prompts; admins can add them in the Card Manager.
