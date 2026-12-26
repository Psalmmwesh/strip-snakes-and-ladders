# After Hours 3D Prototype

This is an isolated Babylon.js prototype. It is deliberately separate from the existing 2D application so the current game remains intact while the 3D experience is developed.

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

## Not yet implemented

This is an early local two-player slice, not the complete first milestone. Group-mode setup, true dice physics and sound, detailed character/environment assets, full admin and Supabase card integration, multiplayer, avatar customization, and PWA packaging remain to be developed.

## Verification status

The project has been committed to GitHub but has not yet been build-tested, browser-tested, deployed, or tested on a Tecno Spark 20. Please run the commands above locally and report any errors before treating it as verified.
