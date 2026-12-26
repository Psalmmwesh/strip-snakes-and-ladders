# Project Memory — Strip Snakes and Ladders

Last updated: 2026-12-26

This file is the persistent working brief for the game project. Update it as decisions are made. Do not treat unresolved items as confirmed requirements.

## Project goal

Build a browser-based, adult-only Snakes and Ladders party game for consenting adults. The game should support couples and groups, configurable Truth and Dare decks, and an admin interface for managing cards. Organize and finalize the card library before starting the main website implementation.

## Repository

- GitHub repository: https://github.com/Psalmmwesh/strip-snakes-and-ladders
- Default branch: `main`
- Repository visibility observed at setup: public
- Repository is connected through the GitHub integration.

## Agreed gameplay

- Use the classic 100-square Snakes and Ladders board.
- Couples Mode supports exactly 2 players.
- Group Mode supports 3 or more players.
- In Group Mode, each player chooses their own category when joining.
- A roll of six resets the consecutive non-six counter.
- Every non-six roll triggers a punishment card.
- In Couples Mode, six consecutive non-six rolls trigger a clothing-removal penalty.
- Clothing-removal order is shuffled randomly at the start of each game.
- Group Mode disables clothing-removal penalties and uses dare-card punishments instead.

### Clothing categories

- Male: Shirt, Trouser, Vest, Boxer.
- Female: Blouse, Skirt, Bra, Panty.

The category labels are game configuration, not assumptions about a player's identity. The joining flow should let players select the category relevant to their game.

## Card library and decks

Truth decks:
- Flirty
- Sexy
- Funny
- Group

Dare decks:
- Flirty
- Sexy
- Funny
- Group

Additional punishment decks:
- Male
- Female

Card target categories:
- Self
- Partner
- Group
- Choice

Card behavior:
- Shuffle cards before drawing.
- Do not repeat a card until its deck is exhausted; reshuffle when exhausted.
- Every card can be skipped.
- Decks and card content persist between games.
- Admins can add, edit, delete, enable, and disable cards.

## Content collection status

Card content has been submitted in earlier conversations in several batches:
- 109 original adult dares.
- 20 Group Truths, 20 Flirty Dares, 20 Sexy Dares, 20 Funny Dares, and 20 Group Dares.
- 20 Flirty Truths, 20 Sexy Truths, 20 Funny Truths, and 20 Group Truths (the Group Truth batch duplicates the earlier 20 and should only be retained once).
- Two additional Sexy Truth batches containing 67 and 68 questions.

Important content-handling notes:
- These are submission counts, not verified unique-card totals.
- The additional Sexy Truth batches contain overlapping ideas and must be deduplicated.
- The exact full wording of all earlier batches is not available in this repository brief. Do not invent or reconstruct missing card wording and do not claim the master deck is complete. Ask the user to resend any missing batches before producing a definitive deduplicated export.
- Exclude or safely rewrite prompts involving non-consenting outsiders, unsolicited sexual messages, public exposure, sharing intimate content without consent, or invasive/unsafe activities.
- Keep the game restricted to consenting adults. Make consent explicit, allow anyone to pass without pressure, and avoid graphic sexual instructions.

## Admin and player experience

Admin card manager:
- Manage each deck separately.
- Create, edit, delete, enable, and disable cards.
- Set each card's deck, target category, and any applicable player category.
- Preserve card content between sessions.

Player flow:
- Select Couples Mode or Group Mode.
- Join/create a game and select the relevant player category.
- Draw and resolve cards according to the selected mode and rules.
- Provide a clear skip/pass option.

## Decisions still open

Confirm these before implementation:
- Frontend framework, styling approach, and hosting/deployment target.
- Whether games are online multiplayer across devices or local/pass-and-play.
- How players create/join a room and whether a room code is needed.
- Whether reaching square 100 requires an exact roll.
- Detailed snake/ladder movement and turn-order behavior when a six is rolled.
- Whether the clothing-removal penalty is triggered once per six-roll streak or has any further escalation.
- Exact schema/fields for cards and player categories.
- Admin authentication and authorization approach.

Do not silently decide these items in code; ask the user or propose a clearly labeled default first.

## Build order

1. Collect/resend all card batches needed for a complete source of truth.
2. Categorize, deduplicate, review for consent/safety, and finalize the card library.
3. Confirm the remaining gameplay and technical decisions.
4. Design the data model and application structure.
5. Implement the game and admin card manager.
6. Test both modes, deck exhaustion/reshuffling, skip behavior, player categories, and game-state edge cases.

## Collaboration preferences

- Work in stages; do not rush into implementation before card organization is complete.
- The user has used Claude for coding on other projects, so prompts for Claude may be useful if requested, but do not assume Claude is the chosen implementation tool for this project.
- Do not push unrelated changes or claim tests/builds have run unless they actually have.
