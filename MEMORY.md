

### Confirmed private-only social groups (2026-12-27)

User chose **private groups only**.
- Groups are private, not publicly discoverable/joinable.
- Membership should be controlled by invitation or an approval process; the exact join flow remains to be decided.
- Retain group chat and the ability to invite group members to games.

### Confirmed private-group membership is invitation-only (2026-12-27)

User chose **invitation-only membership** for private social groups.
- Existing group members invite people to join.
- Do not implement public discovery, open joining, or join requests/approval queues.
- Retain private group chat and invitations for group members to join games.

### Confirmed 3D arena background music direction (2026-12-27)

User chose **relaxed adventure music** for exploration and waiting periods.
- Use calm, atmospheric, immersive background music rather than epic orchestral, dark suspense, or modern lounge music.
- Detailed soundtrack, transitions, and volume controls remain to be designed.


### Confirmed 3D gameplay sound-effects direction (2026-12-27)

User chose a **hybrid sound-effects style**.
- Use realistic environmental and interaction sounds (such as footsteps, dice, water, and wind) alongside cinematic effects for important gameplay events.
- Specific event cues, mix, and volume controls remain to be designed.

### Confirmed free-roam character movement style (2026-12-27)

User chose **realistic and natural movement** for characters while they are free-roaming outside their turns.
- Prioritize natural walking, running, and jumping rather than parkour or unrestricted traversal abilities.
- Movement remains cosmetic/social while waiting and must not change board position or gameplay state.


### Confirmed character movement input controls (2026-12-27)

User chose **virtual joystick on mobile and WASD plus mouse/keyboard on PC** for free-roam character control.
- Keep the control scheme responsive and usable across screen sizes.
- This controls only cosmetic/social movement outside a player's turn; it cannot alter board position or game state.


### Confirmed expressive character animation direction (2026-12-27)
User chose **highly expressive character animations** for After Hours 3D.- Include core movement and board-event animations: walking, running, jumping, climbing ladders, sliding down snakes, and celebrating wins.- Add emotional reactions such as funny falls, frustration, excitement, and interactions with other players.
- Animations are presentation only and must never determine or modify authoritative game outcomes.


### Confirmed player-controlled camera direction (2026-12-27)

User chose **fully player-controlled camera** for the 3D gameplay and exploration.
- Players can freely rotate and zoom the camera whenever they want.
- Preserve clear visibility of essential game information and controls; camera movement must not affect gameplay state.


### Confirmed full environmental interaction for the 3D arena (2026-12-27)

User chose **full environmental interaction**.
- Players can activate/interact with environmental objects such as fountains, torches, gates, and decorations.
- Exploration activities may include sitting, climbing, swimming, discovering hidden areas, and other environmental interactions.
- These activities are cosmetic/exploratory only and must not alter board positions, turns, dice outcomes, or other authoritative gameplay state.


### Confirmed dynamic day/night and weather for the 3D arena (2026-12-27)

User chose **both a dynamic day/night cycle and changing weather**.
- The arena environment should transition through different times of day.
- Weather may include rain, fog, wind, and thunderstorms.
- Lighting and weather are immersive presentation features; preserve clear visibility of the board, characters, controls, and essential game information.


### Confirmed cinematic character movement during turns (2026-12-27)

User chose **cinematic movement with special animations** for dice-driven board travel.
- Character movement during turns should use cinematic presentation rather than plain walking.
- Include special animations for platform jumps, snake traversal/sliding, ladder climbing, and other board events.
- Movement paths and final positions remain determined by authoritative game logic; animation and physics are presentation-only and must never alter dice results, turns, or board positions.


### Confirmed victory presentation (2026-12-27)

User chose **a big cinematic victory scene** when a player reaches square 100.
- Show a dramatic victory presentation with fireworks and music.
- The winning character receives a celebratory animation.
- Keep the victory sequence focused on the winner; do not assume the other players must gather around or join the celebration.
- The victory scene is presentation-only and does not change the winner or game state.

### Confirmed 3D avatar customization system (2026-12-27)

User completed the eight-question avatar customization design.
- Use a hybrid creator: players begin with a preset character and customize it.
- Provide male and female character body styles.
- Clothing uses complete ready-made outfits rather than separate mix-and-match clothing pieces.
- Provide preset hairstyles, preset faces, and a selection of realistic skin tones.
- Accessories include both basic items (such as glasses, watches, necklaces, earrings, and hats) and fantasy items (such as masks, wings, and cosmetic effects).
- Provide free starter items; additional cosmetic items unlock through XP, levels, and achievements.
- Avatar choices should persist for future games and be changeable before an individual game.
- Cosmetics do not affect gameplay. Keep models and assets optimized for the Tecno Spark 20 baseline.
- Technical implementation details remain to be designed; this is an approved product direction, not an implemented feature.

### Confirmed 3D dice customization system (2026-12-27)

User completed the eight-question dice customization design.
- Dice remain six-sided, with different visual designs and styles.
- Available material themes include realistic and fantasy/animated materials.
- Each dice design has its own fixed colour scheme; players do not freely recolour them.
- Use advanced realistic 3D physics with bouncing, spinning, collisions, and natural settling.
- Dice have no special visual effects; prioritize realistic presentation.
- Dice sound profiles vary by material.
- Provide starter dice; additional designs unlock through XP, levels, and achievements, with no in-game currency.
- Players can save multiple favourite dice and select among them before each game.
- Server-authoritative dice outcomes remain mandatory: client physics must settle on the server-confirmed face and never alter odds.
- This is approved design direction, not an implemented feature.

### Confirmed 3D lobby environment and waiting activities (2026-12-27)

User chose an ancient fantasy courtyard as the multiplayer lobby environment, with ancient stone architecture, fountains, gardens, waterfalls, and mountain surroundings.
- While waiting in the lobby, players can walk, run, jump, and explore.
- The user's lobby-specific choice is limited to these basic activities; do not assume extra lobby actions such as sitting or dancing from the broader arena-interaction plan.
- Lobby design remains in progress; remaining lobby questions are not yet decided.

### Confirmed lobby player movement, communication, and room access (2026-12-27)

- Players can freely move around the ancient fantasy courtyard lobby rather than being restricted to a central gathering area.
- Lobby communication includes text chat, optional voice chat, quick preset messages, and emotes. Voice must include privacy and mute controls.
- Players join multiplayer lobby rooms using the existing six-character invitation code flow only; do not add direct friend or group invitations as additional lobby-joining methods based on this choice.
- Previously approved private social groups and their ability to invite members to games remain separate social features; this lobby decision specifies the room-entry method.
- Lobby design remains in progress; questions 6–8 are undecided.

### Confirmed 3D multiplayer lobby design (2026-12-27)

User completed the eight-question lobby design.
- Environment: ancient fantasy courtyard with ancient stone architecture, fountains, gardens, waterfalls, and mountain surroundings.
- Players can walk, run, jump, and freely explore the courtyard while waiting; no requirement to gather in a central meeting area.
- Communication includes text chat, optional voice chat, quick preset messages, and emotes. Voice requires mute and privacy controls.
- Lobby room entry uses the existing six-character invitation code only. Do not add friend or group invitations as alternative lobby-joining methods based on this decision; previously approved private social-group features remain separate.
- Lobby player display is intentionally simple: show player names and avatars only, without levels, online status, profiles, or achievements in the lobby display.
- Every player must mark Ready before the host can start the game.
- If the host leaves, host ownership automatically transfers to another player so the lobby can continue.
- These are approved product requirements, not implemented features.


### Confirmed XP, levels, and achievements progression (2026-12-27)

User completed the eight-question XP, levels, and achievements design.
- Players earn base XP for completing games, with a bonus for winning.
- Losing players still earn XP, but less than the winner.
- Achievements award both bonus XP and exclusive cosmetic rewards.
- XP requirements increase with each level; progression becomes gradually harder.
- Special level rewards unlock every 10 levels (10, 20, 30, 40, and so on).
- Achievements focus only on gameplay accomplishments, such as games played, wins, escaping snakes, and climbing ladders. Do not create social-activity achievements.
- No daily challenges. Progression is based on completed games, wins, and gameplay achievements.
- Exact XP amounts, level thresholds, reward contents, achievement names/criteria, and anti-abuse rules remain undecided.
- These are approved design requirements, not implemented features.


### Confirmed friends and private social groups design (2026-12-27)

User completed the eight-question friends and private social groups design.
- Players find/add friends using a unique player code. Username search is not part of the chosen friend-discovery flow.
- Friend requests must be explicitly accepted or declined by the recipient.
- Only accepted friends can see a player's online status.
- Any player can create a private social group, regardless of level or achievements.
- Only the group owner can invite new members.
- Private groups have two roles only: Owner and Member. The owner controls group settings and invitations; members participate in group chat and games.
- Friends can send one-to-one private messages, including when the recipient is offline.
- Friends join games using the existing six-character room code shared manually. Do not add direct game invitations as an alternative joining method based on this choice.
- Preserve previously confirmed rules: groups are private and invitation-only, with no public discovery, open joining, or join-request/approval queue. Group chat and the ability to play games with group members remain.
- Exact player-code format, friend limits, blocking/reporting controls, messaging retention/privacy controls, group size limits, and owner-transfer/deletion rules remain undecided.
- These are approved product requirements, not implemented features.


### Confirmed player profiles and personal statistics design (2026-12-27)

User completed the eight-question player profiles and statistics design.
- Profile overview includes username, avatar, level, XP, total wins, total losses, and games played.
- Only accepted friends may view another player's profile by default.
- Players can set profile visibility to Friends or Private. Private hides the profile from other players.
- Players choose which unlocked achievements are displayed on their profile.
- Profiles display favourite dice; they do not display the player's avatar cosmetics collection.
- Players choose whether recent matches and results are visible.
- Do not add custom or preset profile status messages.
- Players can view their own detailed personal statistics, including win rate, games played, snakes escaped, and ladders climbed.
- Preserve the distinction between lobby display and profile visibility: lobby continues to show player names and avatars only, without levels or stats.
- No leaderboards or public rankings. Statistics are personal/profile information, not competitive ranking features.
- Exact additional stat definitions, history retention, and privacy enforcement details remain to be designed.
- These are approved product requirements, not implemented features.


### Confirmed 3D technical engine direction (2026-12-27)

User selected **Babylon.js** as the 3D engine for After Hours.
- Use Babylon.js as the preferred browser-based 3D engine for the realistic 3D arena and gameplay.
- Technical architecture, framework integration, rendering pipeline, multiplayer synchronization, and deployment details remain to be decided.
- This is an approved technology choice, not an implemented or performance-tested feature.

### Explicit reminder: preserve the spicy Truth and Dare card game (2026-12-27)

User explicitly reiterated that the spicy card system must remain a core part of After Hours during the 3D redesign.
- Preserve the existing Truth and Dare system and its Flirty, Sexy, Funny, and Group categories.
- Preserve Couples Mode and Group Mode card behavior, including punishment cards and Couples Mode clothing-removal penalties.
- Preserve pass/complete choices, admin card management, and the existing card rules.
- Integrate the cards naturally into the 3D gameplay experience; do not replace or omit them when planning the 3D version.
- Keep consent and privacy safeguards. Existing card-content safety requirements remain in force.
