# After Hours 3D Prototype

This is an isolated Babylon.js prototype. It is deliberately separate from the existing 2D application so the current game remains intact while the 3D experience is developed. The 3D app now includes an online-room client that uses the same Supabase room and gameplay RPCs as the 2D app.

## Run locally

From this directory:

```bash
npm install
npm run dev
```

For online play, copy `.env.example` to `.env.local` inside `prototype-3d/` and set:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
```

Enable Anonymous Sign-Ins in Supabase Authentication. Ensure these SQL scripts have been applied in order: `supabase/online_rooms.sql`, `supabase/gameplay_engine.sql`, `supabase/card_game_system.sql`, and `supabase/3d_online_support.sql`. The last script fixes the off-board rule so a player at Start who rolls 1–5 loses the turn without drawing a card. Never put a service-role key in the browser.

## Current prototype slice

- Initial 3D fantasy arena with a 100-square numbered board and stone ruin framing.
- Player-controlled orbit camera and zoom.
- Local Couples (2-player) and Group (3+ player) setup, with procedural humanoid player tokens (head, torso, arms and legs), subtle idle breathing/head movement, animated arm/leg swings while walking, landing bounce, and animated snake slides and ladder climbs.
- 3D die with visible pips and Havok rigid-body rolls: gravity, floor collision, bounce, friction and off-centre spin. Local or online game logic still determines the final face; a short final settle aligns the die to that authoritative result. A visual fallback is retained if WebAssembly physics cannot initialize.
- Procedural sound effects for dice rolling/landing, player steps, snake slides, ladder climbs, card reveals and game start. A Sound On/Off control remembers the player's choice in the browser; audio begins only after a user gesture.
- Snakes and ladders use the existing 2D board's jump mapping.
- Local rules include off-board start requiring a six, six grants another roll, exact-roll finish, and the six-consecutive-non-six Couples clothing penalty.
- Existing Truth and Dare prompts are reused from the original card library. Flirty, Sexy, Funny and Group decks are selectable; cards cycle without repeats until a deck is exhausted; players can mark Done or Pass.
- The Male/Female punishment decks are still empty in the original project. The prototype does not invent replacement punishment prompts.
- Online room creation/joining uses six-character codes and Supabase anonymous sessions. Realtime room/player updates keep each client synchronized.
- Online dice results, movement, card draws, card resolution, and turn ownership are delegated to the existing Supabase RPC functions; the browser does not generate authoritative online rolls.
- Existing players can reconnect by re-entering their room code with the same browser session.

## Not yet implemented

This remains an early prototype. Detailed character/environment assets, avatar customization, PWA packaging, and a dedicated 3D admin card manager remain outstanding. Dice physics and the first procedural character-animation pass have been added but still need local browser and mobile-device verification. The online client is committed but is not yet build-tested or verified against the live Supabase project.

## Verification status

The project has been committed to GitHub. The user reports that the Havok dependency issue is resolved; the character-rig update has not yet been build- or browser-tested. Cross-device multiplayer, reconnect, and Tecno Spark 20 performance still need verification. Do not treat the online milestone as verified until it has been tested on two separate devices. The user runs builds locally; do not run `npm run build` without being asked.


### Arena environment polish

- Added subtle exponential distance fog to give the arena more depth without adding particle systems.
- Added four low-poly stone ruin pillars and four bronze braziers with lightweight procedural flame flicker.
- The flames use emissive geometry and no extra dynamic lights or external textures to keep the effect inexpensive on mobile GPUs.
- This is a first environment-art pass; it has not been build- or device-tested. User runs builds locally; do not run `npm run build`.


### Stylized avatar detail pass

- Improved procedural player tokens with a clearer humanoid silhouette: slightly refined proportions, skin-tone neck/head/hands, hair cap and rear hair mass, visible eyes/pupils, ears, nose, belt and shoes.
- Kept the avatars built from low-cost Babylon primitive meshes; no external model downloads or texture packs. Existing movement rig and animation hooks remain in place.
- This is a stylized placeholder pass, not a realistic rigged character asset. It has not been build- or browser-tested; user runs builds locally and no `npm run build` should be run by the assistant.
