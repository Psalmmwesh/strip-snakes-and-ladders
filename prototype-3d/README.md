# After Hours 3D Prototype

This is an isolated Babylon.js prototype. It is deliberately separate from the existing 2D application so the current game remains intact while the 3D experience is developed. The 3D app now includes an online-room client that uses the same Supabase room and gameplay RPCs as the 2D app.

## Run locally

From this directory:

```bash
npm install
npm run dev
```

## Current prototype slice

- Initial 3D fantasy arena with a 100-square numbered board and stone ruin framing.
- Player-controlled orbit camera and zoom.
- Two local players with step-by-step hopping movement plus animated snake slides and ladder climbs.
- Animated 3D die model with visible pips and face-specific settling. The animation is visual only; this is not yet a real physics simulation.
- Snakes and ladders use the existing 2D board's jump mapping.
- Local rules include off-board start requiring a six, six grants another roll, exact-roll finish, and the six-consecutive-non-six Couples clothing penalty.
- Existing Truth and Dare prompts are reused from the original card library. Flirty, Sexy, Funny and Group decks are selectable; cards cycle without repeats until a deck is exhausted; players can mark Done or Pass.
- The Male/Female punishment decks are still empty in the original project. The prototype does not invent replacement punishment prompts.
- Online room creation/joining uses six-character codes and Supabase anonymous sessions. Realtime room/player updates keep each client synchronized.
- Online dice results, movement, card draws, card resolution, and turn ownership are delegated to the existing Supabase RPC functions; the browser does not generate authoritative online rolls.
- Existing players can reconnect by re-entering their room code with the same browser session.

## Not yet implemented

This remains an early prototype. True dice physics and sound, detailed character/environment assets, avatar customization, PWA packaging, and a dedicated 3D admin card manager remain outstanding. The online client is committed but is not yet build-tested or verified against the live Supabase project.

## Verification status

The project has been committed to GitHub. No build, browser, deployment, cross-device multiplayer, reconnect, or Tecno Spark 20 test has been run for this online integration. Do not treat the online milestone as verified until it has been tested on two separate devices. The user runs builds locally; do not run `npm run build` without being asked.
