

### Confirmed first 3D prototype release scope (2026-12-27)

User chose a **fully playable local game** as the first 3D prototype release.
- The first release should support a complete local game loop: dice, turns, character movement, board progression, and Truth and Dare card interactions.
- Do not make the first milestone merely a visual exploration demo.
- Do not require online multiplayer to be complete for this first release; multiplayer-ready architecture is still required from day one, with online multiplayer introduced after the local playable loop is reliable.
- Preserve the existing gameplay rules and spicy card system.
- This is an approved milestone scope, not an implemented or tested feature.


### 3D prototype implementation progress (2026-12-27)

The isolated `prototype-3d/` Babylon.js project has begun in the existing repository; the original 2D app has not been replaced.
- Added a separate Vite + TypeScript project scaffold under `prototype-3d/`.
- Built an initial 100-square 3D board with numbered tiles, stone foundation, ground, and ruin pillars.
- Added the established board's snake/ladder mapping and basic 3D tube/rail representations.
- Added two local player tokens and step-by-step hopping movement animation.
- Added an animated 3D die model with face pips; this is currently a visual animation, not a physics simulation. The local roll result drives the displayed die face.
- Reused the existing `src/data/cards.ts` library by copying it into the isolated prototype, with matching local card types. Truth and Dare can be drawn from Flirty, Sexy, Funny, or Group categories; cards are not repeated until that deck is exhausted; Done and Pass are available, and passing requires no explanation.
- Implemented the Couples-mode six-consecutive-non-six clothing-penalty counter using the existing randomized clothing order. The existing Male/Female punishment-card decks are still empty, so the prototype clearly reports that rather than inventing punishment cards. Rolls of 1–5 while off-board do not draw a card; they still count toward the existing non-six streak behavior.
- Current prototype remains an early two-player local slice. Group-mode setup, full card/punishment backend integration, 3D character models, true dice physics/audio, multiplayer synchronization, avatar/lobby systems, and performance verification remain outstanding.
- No build, browser run, deployment, Supabase integration, or Tecno Spark 20 test has been claimed or verified for this prototype.


### Additional 3D prototype progress (2026-12-27)

- Added a 3D die cube with pip geometry and face-specific animated settling for the locally generated roll. This remains a visual animation, not real-time rigid-body physics; the game result is determined separately from the animation.
- Added animated character traversal for snake slides and ladder climbs.
- Confirmed the copied 3D prototype card library contains 318 entries: 176 Truths and 142 Dares, with no punishment cards. This matches the currently available original library; it does not mean the empty Male/Female punishment decks have been populated.
- Updated `prototype-3d/README.md` to describe current scope and explicitly state the verification limitations.

## Local setup prototype update
- Added local Couples (2 players) and Group (3+ players) setup, player names and per-player Group Dare category selection.
- Group non-six rolls after entering the board draw a Dare from the selected category; resolving or passing it advances the turn. Manual draws do not advance turns. Empty decks are reported rather than invented.
- Group mode has no clothing penalties; Couples clothing decks remain unpopulated. Off-board non-sixes do not draw cards.
- This is local prototype work only. No build, browser test, online integration or device performance test has been run or confirmed.

## User gameplay feedback
- User reports the game is playing nicely. This is positive user feedback on the current local 3D prototype; specific modes, devices and individual features were not separately confirmed. No independent build, online multiplayer, deployment or device performance verification is implied.

## Online integration prerequisite
- User confirmed running the latest `supabase/card_game_system.sql` in the Supabase SQL Editor. This is user-reported, not independently verified. The earlier `supabase/gameplay_engine.sql` prerequisite remains unconfirmed. 3D online integration has not yet been implemented.


## 3D online multiplayer integration progress (2026-12-27)

- Added the Supabase JavaScript client to the isolated `prototype-3d/` project, including Vite environment typing, `.env.example`, persistent anonymous sessions, and a room/gameplay service module.
- Added an Online Play lobby to the 3D prototype: create or join a six-character room, select Couples/Group mode, player category and card deck, view the live player list, and let the host start once the player count is valid.
- Connected the 3D game loop to the existing server-authoritative RPCs: `start_game`, `roll_game_turn`, `draw_game_card`, and `resolve_game_card`. Online dice results come from Supabase; clients animate the server result and synchronize room/player changes through Realtime.
- Online turn ownership is enforced by the server; non-active clients see the current state but cannot roll, draw, or resolve cards. Existing browser sessions can rejoin by entering the same room code, subject to the installed SQL reconnect function.
- Online on-board non-six rolls request the configured punishment flow; Couples uses the existing punishment deck (currently empty) and Group mode maps punishment to the player's configured Dare category. Off-board non-sixes depend on the `3d_online_support.sql` correction so they end the turn without drawing a card.
- Required environment: `prototype-3d/.env.local` with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`; enable Anonymous Sign-Ins. Never use a service-role key in the client.
- The SQL support file `3d_online_support.sql` was supplied earlier, but there is no confirmed user report that it has been applied. Apply it after `online_rooms.sql`, `gameplay_engine.sql`, and `card_game_system.sql` if it has not already been run.
- Code committed to GitHub `main`; no build, browser test, cross-device multiplayer test, reconnect test, or Tecno Spark 20 performance test has been run. User preference remains: do not run `npm run build`; user runs builds locally.

- Added the exact off-board turn correction as `supabase/3d_online_support.sql` so it is versioned in the repository. It must be applied after the three existing online/gameplay/card SQL scripts if not already applied. There is still no user confirmation that this correction has been run in Supabase.
- Added host-only replay for finished online rooms and restored host status when reconnecting with the same anonymous browser session.

- Follow-up online UI refinements: active-turn-only roll/card controls, remote player token synchronization, card/pass feedback, room-code lobby visibility, host reconnect handling, and host-only replay after a finished round. These changes remain unverified by a build or live multi-device test.

## 3D gameplay audio milestone (2026-12-27)

- Added lightweight procedural Web Audio sound effects to the isolated 3D prototype: dice rattle and landing thump, movement footsteps, snake slide, ladder climb, card reveal, and game-start cue.
- Added a Sound On/Off header control; preference is stored locally in the browser. AudioContext is created/resumed only after a user gesture, and all sounds are generated locally without external audio assets or extra dependencies.
- Responsive header styling added for mobile. Changes committed to main. User confirmed the local build works before this milestone; this audio change has not yet been build-tested or device-tested. User runs builds locally; do not run npm build.
- Next gameplay polish: real dice physics (not just keyframed rotation), improved player/character animations and environmental assets, followed by two-device online multiplayer verification.

- Follow-up: online clients now play synchronized audio cues when another player rolls or a new card appears. Audio is initialized from create/join gestures so browser autoplay restrictions are respected. This remains untested across devices.


## 3D Havok dice physics milestone (2026-12-27)

- Replaced the preset dice spin animation with Babylon Physics V2 using the Havok WebAssembly runtime (`@babylonjs/havok`).
- The arena floor is a static collision surface; the die receives gravity, an off-centre impulse, angular motion, floor impact, bounce, and friction. The die physics body is created only for a roll and disposed afterward to keep the active physics workload minimal.
- The local game result or Supabase server result remains authoritative. After the physical tumble, the die receives a short final settle to display the correct face, so clients cannot change the online result by rolling locally.
- A visual animation fallback remains if Havok/WASM initialization fails. The first roll waits for the one-time physics initialization.
- Added `@babylonjs/havok` dependency and updated the 3D README. Code committed to main. This update has not been build-tested or browser/device-tested; user runs builds locally and does not want `npm run build` run by the assistant.
- Next: user should install the new dependency with `npm install` in `prototype-3d`, run their local build/browser check, then test die settling and frame rate on the Tecno Spark 20. Follow with character animation/environment polish and two-device online verification.


## Procedural character animation milestone (2026-12-27)

- After the user resolved the local `@babylonjs/havok` dependency installation issue, added the first procedural humanoid character pass to `prototype-3d/src/main.ts`.
- Each player token now has a head, torso, arms and legs built from lightweight Babylon primitive meshes, using the existing player color palette.
- Added subtle idle body breathing and head movement, arm/leg swing during square-to-square movement, a small landing squash/bounce, and animated poses during snake slides and ladder climbs.
- This is an inexpensive placeholder rig made from primitives, not a realistic imported character model or skeletal animation asset. Detailed realistic character assets, customization, and environmental polish remain future work.
- Code committed to GitHub `main` as `d411a747124df0ff4d8bd5eb97675920bd934f18`; README updated in a separate commit. No build or browser test has been run for this character update. User runs builds locally; do not run `npm run build`.


## 3D arena environment polish (2026-12-27)

- Added subtle exponential distance fog for atmospheric depth.
- Added four low-poly stone ruin pillars around the board and four bronze braziers with emissive procedural flame flicker. The flame effect uses a small number of primitive meshes and no additional dynamic lights or external assets to limit mobile GPU cost.
- Committed to GitHub `main`. User confirmed the procedural humanoid character update works; the arena environment polish has not yet been build- or browser-tested. Do not run `npm run build`; user runs builds locally. Tecno Spark 20 performance remains to be checked.


## Stylized player avatar detail pass (2026-12-27)

- User reviewed the screenshot and said the game works but the characters look blunt. Updated procedural avatars with a more human silhouette and extra low-cost details: skin-tone head/neck/hands, hair cap and rear hair, visible eyes/pupils, ears, nose, belt and shoes; slightly refined body and limb proportions.
- Existing movement animation rig is retained. Avatars remain procedural primitive-based stylized placeholders, not realistic imported skeletal models. No external model assets added.
- Committed to GitHub `main`. Not build/browser tested; user runs builds locally, do not run `npm run build`. User needs to review the look in browser and on Tecno Spark 20.


## 3D game promoted to primary app (2026-12-27)

- The Babylon.js project in `prototype-3d/` is now the primary After Hours game. Root `package.json` scripts delegate `dev`, `build`, and `preview` to that project.
- The former React 2D app in root `src/` is intentionally retained, not deleted. It contains valuable work including the admin card manager, card library/data and Supabase UI/helpers; review and migrate useful systems into 3D before considering removal.
- Root README updated with main-game run instructions. No code or data from the former app was deleted. Do not run `npm run build`; user runs builds locally.
- New requested rules to implement: after every player has completed one turn in a round (extra six rolls remain part of the same turn), player(s) in last place receive an automatic random Truth or Dare; when a player wins, every non-winning player receives a Dare. These rules need consistent local and online implementation and must preserve the existing pass controls/card deck exhaustion behavior.


## Netlify deployment repair (2026-12-27)

- Netlify log showed root `npm run build` delegated to nested `prototype-3d` without installing nested dependencies; `@babylonjs/core`, `@babylonjs/havok` and Havok plugin import failed. Confirmed both packages already exist in `prototype-3d/package.json`.
- Updated root `package.json` build script to run `npm --prefix prototype-3d install --include=dev && npm --prefix prototype-3d run build`.
- Added `netlify.toml` with root build command `npm run build`, publish directory `prototype-3d/dist`, Node 22.
- Fixed TypeScript control-flow narrowing of `onlineSnapshot` in `enterOnlineRoom` using a typed getter and local snapshot after awaiting refresh.
- User should keep Netlify Base directory at repository root and retain `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` environment variables. No build was run by assistant.


## Netlify canvas context typing fix (2026-12-27)

- Latest Netlify build successfully installed the nested Babylon.js dependencies, but TypeScript then rejected `textAlign` and `textBaseline` on Babylon's `ICanvasRenderingContext` returned by `DynamicTexture.getContext()`.
- Updated the two text alignment assignments in `prototype-3d/src/main.ts` to cast the context through `unknown` to the browser's `CanvasRenderingContext2D` at those property accesses. Rendering behavior is unchanged; this only supplies the correct DOM canvas type to TypeScript.
- Committed the targeted fix to GitHub `main`. No build or deployment was run by the assistant; user should trigger a fresh Netlify deploy and share any remaining errors.
