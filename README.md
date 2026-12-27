# After Hours — Main 3D Game

The **Babylon.js 3D game in `prototype-3d/` is now the primary After Hours game**. The previous React 2D implementation is retained in the repository as a legacy reference; it has not been deleted so its card-management UI, card data, Supabase integration examples and other useful code remain available for migration where needed.

## Run the main game

From the repository root:

```bash
npm --prefix prototype-3d install
npm run dev
```

Or open `prototype-3d/` directly and run `npm install` then `npm run dev` there.

The root `npm run dev`, `npm run build` and `npm run preview` scripts now delegate to the 3D project. The build script is provided for the user to run locally; it is not run by the assistant.

## Main game technology

- Babylon.js + TypeScript + Vite
- Havok-powered dice physics with visual fallback
- Supabase Auth, Postgres and Realtime for online rooms
- 100-square board, snakes, ladders, dice, player movement and card interactions
- Procedural 3D arena, characters, sound effects and mobile-conscious rendering

## Preserved legacy code

The original React implementation remains in the root `src/` folder, with its admin card manager, card data, UI and Supabase helpers. The root React source is no longer the primary game entry point. Keep it until the remaining useful systems (especially the admin card manager and complete card library) have been migrated into the 3D game.

## Supabase setup

See [Supabase setup](./supabase/README.md). The SQL scripts and existing card library are retained. Do not delete or replace them during the 3D transition.

## Safety

After Hours is intended for consenting adults. Any participant can pass a prompt without pressure. Do not share private or intimate content without explicit consent.
