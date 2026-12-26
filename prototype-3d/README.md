# After Hours 3D Prototype

This is an isolated Babylon.js prototype. It is deliberately separate from the existing 2D application so the current game remains intact while the 3D experience is developed.

## Goals for the first playable local milestone

- Realistic fantasy-arena presentation with a giant 100-square board.
- Player-controlled orbit camera and responsive controls.
- Local turn-based gameplay: roll, enter only on a six, move along the serpentine board, resolve snakes/ladders, grant an extra turn on six, and require an exact roll to finish.
- A clear integration point for the existing Truth and Dare card system. Existing card content and rules must be preserved when connected; temporary prototype prompts must not replace the existing decks.
- Mobile-first performance defaults, with adaptive quality to follow.

## Run locally

From this directory:

```bash
npm install
npm run dev
```

## Status

Initial isolated project scaffold. Gameplay, Supabase integration, multiplayer, final art assets, and device performance are not yet verified or complete.
