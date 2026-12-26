# After Hours — Shared Project Memory

This file records confirmed product decisions and implementation context for the After Hours / Strip Snakes and Ladders project. Approved design directions are not necessarily implemented.

## Project and collaboration
- Repository: Psalmmwesh/strip-snakes-and-ladders, branch main.
- User prefers discussing and agreeing requirements before implementation, then making direct GitHub changes.
- Do not run `npm run build` unless asked; user runs builds locally.
- Never claim tests, deployments, migrations, or builds are verified unless actually confirmed.
- Keep this project separate from SmartStudy.
- Update this file whenever meaningful decisions, features, bugs, fixes, migrations, or confirmed test results emerge.

## Current stack and Supabase
- React + TypeScript + Vite; Supabase for online rooms, authentication, realtime and database.
- Supabase URL: https://iyrjtkbbddkvnzhntyjh.supabase.co
- Frontend env vars: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`. Never put service-role secrets in the frontend.
- Anonymous sign-ins must be enabled for player sessions.
- Admin uses Supabase email magic-link login and a private `private.game_admins` allowlist.
- Netlify environment variables were confirmed configured by user.
- SQL migrations intended order: `supabase/online_rooms.sql`, `supabase/gameplay_engine.sql`, `supabase/card_game_system.sql`.
- Latest off-board start rule SQL is in `supabase/card_game_system.sql`, commit `938c699895bd396dd788839124c6835b413882e1`; user has not confirmed running this latest full script.
- SQL script: https://github.com/Psalmmwesh/strip-snakes-and-ladders/blob/main/supabase/card_game_system.sql
- Latest frontend position-zero UI change: `GameBoard.tsx`, commit `46a16b3103a0f2bf938c13ea25751d1c44749e2f`.
- First admin bootstrap: use app footer Admin flow, sign in by magic link, then add displayed Auth user ID to `private.game_admins` using generated SQL and verify access in app.

## Confirmed core gameplay
- Couples Mode is exactly 2 players; Group Mode is 3+ players, with no arbitrary upper limit.
- Online rooms use six-character invite codes, anonymous Supabase sessions, realtime state/player lists, reconnect support, and host-controlled start/reset. Local preview mode exists.
- 100-square Snakes and Ladders board.
- Players start off-board at position 0 and must roll exactly 6 to enter square 1. Rolls 1–5 leave them at 0 and end the turn; no punishment card is drawn while waiting at 0. Entering with a six grants another turn.
- UI should show “At start · needs a 6”; never render a token on square 0.
- Once entered, normal movement applies. Exact roll required to reach square 100; overshoot leaves player in place. Rolling a six grants another turn.
- Snakes and ladders work; winning ends the room.
- Online dice/turn processing is server-authoritative. Visual dice physics is cosmetic and must settle on server-returned face. Character movement animations cannot determine game state.
- Every non-six roll triggers a punishment card except rolls 1–5 while still at position 0.
- Couples Mode punishment deck is selected by player category Male/Female. Group Mode uses player's selected Dare category.
- Six resets consecutive non-six counter and grants another turn. Couples Mode: six consecutive non-six rolls triggers clothing-removal penalty. Group Mode has no clothing-removal penalty.
- Clothing lists: Male—Shirt, Trouser, Vest, Boxer. Female—Blouse, Skirt, Bra, Panty. Order randomized per player at game start. Streak resets after each clothing penalty; another requires six further non-six rolls. No clothing penalty after winning move.
- Any card can be passed or completed. Cards do not repeat until deck exhaustion, then reshuffle. Manual Truth/Dare draws do not consume a turn. Pending punishment must be resolved/passed before optional card draws or next roll.
- 318 Truth/Dare prompts imported: 176 Truths (Flirty 31, Sexy 105, Funny 19, Group 21); 142 Dares (Flirty 27, Sexy 75, Funny 20, Group 20).
- Male/Female punishment decks remain empty pending user-supplied source content; admin can add cards.
- Admin card manager supports add/edit/delete/enable/disable. Historical source batches need final duplicate/content review; do not claim perfect deduplication.
- Do not add non-consensual prompts, public exposure, or third-party/private intimate content; adapt unsafe content appropriately.

## Implemented features and fixes recorded
- Responsive landing/setup flow; Couples and Group modes; online rooms, realtime and reconnect; responsive board, tokens, dice, turn display; server-authoritative dice/turn ownership; exact-roll finish, six extra turn, snakes/ladders; card engine, admin manager, card library and punishments; host reset/replay; local preview; admin allowlist with RLS.
- JSX fragment fix in `src/App.tsx`: `fab7b022cf6f53a8586c55c6a3156fa00409e75e`.
- TypeScript null narrowing fix: `109929e890661fe837731c4dfa1704b857475f96`.
- Vite client types in `tsconfig.app.json`: `eb9c047ef881b18597d35d0b530f7da5febcda09`.
- Multiplayer “It is not your turn” row-ID/auth-UID mismatch fixes: `3ee2810bcacc6e47b21481d633c9bfac0f6ce551`, `e53bebe19eceb598e388bed87bd581bbefe4844b`, `2265d96bcc02356f736d8b803d0c199a09771cec`.
- Dice authorization fixes committed; successful multiplayer retest not confirmed.
- No current build or end-to-end runtime test is verified.

## Approved 3D direction — not yet implemented
- Realistic 3D art style; third-person perspective.
- Giant life-sized board arena: oversized numbered platforms, giant physical snakes and ladders.
- Fantasy adventure environment: ancient ruins, waterfalls, mountains and mysterious surroundings; board route remains readable.
- Dynamic cinematic third-person camera: follows active character during movement, widens to show board between turns, cinematic angles for dice and snake/ladder events. Keep controls/state visible, especially on mobile.
- Hybrid movement: dice/server determines board movement and character automatically travels the path, including jumps and snake/ladder traversal. Players may freely control characters while waiting; idle movement is cosmetic and cannot change board state.
- All players remain visible on their board squares; optional spectator camera views are available without obscuring essential information.
- Full idle interaction: walk, run, jump, explore, wave, dance, laugh, sit, interact with environment/players through emotes. Cosmetic/social only.
- Customizable avatars: body/gender presentation, face, skin tone, hairstyle, clothing/outfits and accessories.
- Avatar persistence: save a default avatar for future games and allow per-game customization.
- Customizable dice materials, colours and visual effects (wood, metal, crystal, marble, glow, fire, sparks, trails). Cosmetic only; no altered odds.
- Communication: text chat, optional voice chat, quick preset messages and emotes. Voice needs mute controls and privacy/permission handling.
- Full interactive 3D lobby: avatars gather, move, customize, chat/voice, invite players and ready up. Preserve invite-code room flow, Couples/Group player counts and host-controlled start.
- All these choices are approved design directions, not completed features.

## Approved profiles, community and competition — not yet implemented
- Social profiles: username, avatar, level, XP, wins/losses/games played, achievements, favourite dice/avatar cosmetics, friends, online status, player activity and ability to inspect profiles. Provide privacy/visibility controls.
- Full community system: friend requests/management, private messaging, game invitations, online notifications, groups, clans, private game rooms and tournaments. Include blocking/reporting, invitation permissions, moderation and safe messaging controls.
- Tournament format: league competitions with multiple matches and accumulated points/standings. Exact points, tie-breakers, scheduling and team/clan rules remain undecided.
- Clan competition originally selected both member-points leaderboards and direct clan-versus-clan matches; this has since been superseded: **remove all leaderboards, including clan leaderboards**. Clan-versus-clan matches remain approved.
- Clan membership: leader chooses open membership or approval/invitation required.
- Clan roles: one leader and ordinary members only; no co-leader/officer roles. Leadership transfer/removal permissions still need design.

## Approved progression and rewards — not yet implemented
- Full progression initially selected: XP, levels, achievements, unlockable cosmetics, daily challenges and player statistics. **Leaderboards are explicitly not wanted and must be omitted from the game, profiles and clans.**
- No in-game currency: cosmetics unlock directly through levels and achievements, not coins/gems or currency purchases.
- XP: base XP for completed games, with bonus XP for wins, achievements and daily challenges. No XP merely for chatting or spam-prone social activity. Exact amounts, anti-abuse rules and abandoned/disconnected-game eligibility remain to be designed.
- Levels: milestone-based; XP requirements increase as players advance, with special rewards at milestones such as levels 10, 25, 50 and 100. Exact thresholds and rewards remain to be designed.
- Achievements: gameplay accomplishments only (wins, games played, snakes escaped, ladders climbed, winning streaks). No social achievements and no hidden/secret achievements. Names, thresholds, tiers and rewards remain to be designed.
- Daily challenges: simple gameplay tasks such as complete 2 games, win 1 game, climb 3 ladders, escape snakes, or roll sixes. Avoid social or highly competitive tasks. Daily rotation, reset timezone, validation and XP rewards remain to be designed.

## Recent design decisions
- 2026-12-27: XP for completed games, with bonuses for wins, achievements and daily challenges.
- 2026-12-27: milestone-based level curve with special rewards at levels 10, 25, 50 and 100.
- 2026-12-27: gameplay-only achievements; no social or hidden achievements.
- 2026-12-27: simple gameplay daily challenges.
- 2026-12-27: no leaderboards anywhere, including clan leaderboards; retain clan-versus-clan matches and league tournaments without leaderboard features.
