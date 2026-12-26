

### Confirmed 3D environment choice (2026-12-27)

User selected:
- Environment: **Giant board arena** — a life-sized 3D Snakes and Ladders arena where characters move and jump between oversized numbered platforms, with giant physical snakes and ladders integrated into the world.

Keep this distinct from the other discussed options (realistic tabletop world and adventure island), which were not selected.

### Confirmed 3D character customization choice (2026-12-27)

User selected:
- Playable characters: **Customizable avatars** — players should be able to personalize their avatar before entering the game, including gender, face, hairstyle, clothing, and overall appearance.

This is an approved design direction, not a completed feature. Character customization options and implementation details remain to be designed. Preserve the confirmed realistic 3D art style, third-person camera, and giant board arena environment.

### Confirmed avatar persistence choice (2026-12-27)

User selected:
- Avatar persistence: **Both saved defaults and per-game editing**. Players should have a saved default avatar that is remembered for future games, while also being able to customize/change their appearance before an individual game.

This is an approved design direction, not a completed feature. Exact profile storage, customization UI, and per-room override behavior remain to be designed.

### Confirmed 3D character movement choice (2026-12-27)

User selected:
- Character movement: **Hybrid movement**. Dice results determine board movement; characters automatically travel along the board path, including jumps between platforms and snake/ladder traversal. Players may control their characters while waiting for their turn.

This is an approved design direction, not a completed feature. Preserve server-authoritative online game rules: client movement is presentation/control during idle time and must not override dice results, turns, or board positions.

### Confirmed 3D camera behaviour choice (2026-12-27)

User selected:
- Camera behaviour: **Dynamic cinematic third-person camera**. It follows the active character during movement, widens to show the board between turns, and uses cinematic angles for dice rolls and snake/ladder events.

This is an approved design direction, not a completed feature. Keep the camera readable and comfortable during play, especially on mobile, and do not let camera effects obscure game state or controls.

### Confirmed 3D dice customization choice (2026-12-27)

User selected:
- Dice appearance: **Customizable dice**. Players should be able to choose dice materials, colours, and visual effects.

This is an approved design direction, not a completed feature. Customization must remain cosmetic: online dice outcomes are determined by the authoritative server, and client-side 3D physics only animates the server-returned result. Avoid any implication that dice skins or effects alter odds.

### Confirmed 3D arena atmosphere choice (2026-12-27)

User selected:
- Arena atmosphere: **Fantasy adventure arena** — an outdoor environment featuring ancient ruins, waterfalls, mountains, and mysterious surroundings.

This is an approved visual direction, not a completed environment. Combine it with the previously selected giant life-sized board arena, realistic 3D art style, and dynamic third-person camera. Keep numbered platforms and the board route easy to read.

### Confirmed multiplayer visibility choice for 3D arena (2026-12-27)

User selected:
- Multiplayer visibility: **Both board presence and spectator views**. All players remain visible at their current board positions while someone takes a turn, and players can also switch to spectator camera views.

This is an approved design direction, not a completed feature. Spectator views must not hide essential turn/game information or change gameplay state.

### Confirmed 3D arena idle interaction choice (2026-12-27)

User selected:
- Idle character interaction: **Full interaction**. While waiting for their turn, players can walk, run, jump and explore; use social emotes such as waving, dancing, laughing and sitting; and interact with environmental objects and other players through appropriate emotes/interactions.

This is an approved design direction, not a completed feature. These interactions must remain cosmetic/social and must not alter board positions, turns, dice outcomes, cards, or other authoritative game state.

### Confirmed multiplayer communication choice (2026-12-27)

User selected:
- Communication: **Text chat, voice chat, and quick preset messages/emotes** for online rooms.

This is an approved design direction, not a completed feature. Voice should be optional, with clear microphone mute/unmute controls and appropriate room-level privacy/permission handling. Communication must not interfere with authoritative game state.

### Confirmed 3D interactive lobby choice (2026-12-27)

User selected:
- Pre-game lobby: **Full interactive 3D lobby**. Players gather in a 3D waiting area where they can move their avatars, customize appearance, chat, use voice chat, invite players, and ready up before the host starts the game.

This is an approved design direction, not a completed feature. Preserve existing online room/invite-code flow, Couples Mode (exactly 2 players), Group Mode (3+ players), and host-controlled start behavior. Lobby social activity must not change game state.

### Confirmed player progression and rewards choice (2026-12-27)

User selected:
- Progression: **Full progression system** with XP, player levels, achievements, unlockable cosmetics, daily challenges, player statistics, and leaderboards.

This is an approved design direction, not a completed feature. Rewards must be earned fairly and remain cosmetic or informational; they must not affect dice odds, movement, turn order, card outcomes, or competitive gameplay balance. Exact XP rules, achievement criteria, challenge rotation, and leaderboard scopes remain to be designed.

### Confirmed progression currency decision (2026-12-27)

User selected:
- **No in-game currency**. Cosmetics should unlock directly through player levels and achievements, rather than coins, gems, or another currency.

This is an approved design decision. Retain the previously approved full progression system (XP, levels, achievements, unlockable cosmetics, daily challenges, player statistics, and leaderboards). Do not introduce currency or currency-based purchases unless the user later changes this decision.

### Confirmed social player profile choice (2026-12-27)

User selected:
- Player profiles: **Social profiles** including the detailed profile information (username, avatar, level, XP, wins, losses, games played, achievements, and favourite dice/avatar cosmetics), plus friends, online status, player activity, and the ability to inspect other players' profiles.

This is an approved design direction, not a completed feature. Respect player privacy and provide appropriate controls for visibility and social interactions. Keep the no-currency decision: cosmetics unlock through levels and achievements, not purchases.

### Confirmed community and social system choice (2026-12-27)

User selected:
- **Full community system**: friend requests and friend management, private messaging, game invitations, online notifications, groups, clans, private game rooms, and tournaments.

This is an approved product direction, not a completed feature. Design appropriate privacy, blocking/reporting, invitation permissions, moderation, and safe messaging controls. Preserve existing Couples Mode and Group Mode room rules. Tournament formats, clan structure, and messaging scope remain to be designed.

### Confirmed tournament format choice (2026-12-27)

User selected:
- Tournament format: **League competitions**. Players/teams should play multiple matches and accumulate points across the competition, with standings determining the final ranking.

This is the selected tournament format, replacing the previously discussed alternatives for the initial tournament design. Points allocation, tie-breakers, match scheduling, and whether team/clan leagues are supported remain to be designed.

### Confirmed clan competition choice (2026-12-27)

User selected:
- Clan competitions: **Both clan leaderboards and clan-versus-clan matches**. Clans compete through members' accumulated points and can also organize direct competitions against other clans.

This is an approved design direction, not a completed feature. Scoring rules, eligible match types, roster requirements, scheduling, and fair-play protections remain to be designed.

### Confirmed clan membership policy (2026-12-27)

User selected:
- Clan membership policy: **Flexible open-or-approval membership**. Clan leaders can choose whether their clan is open to anyone or requires approval/invitation to join.

This confirms membership access policy only. Clan roles and permissions (leader, officers, members), minimum level requirements, and roster limits remain undecided.

### Confirmed clan role structure (2026-12-27)

User selected:
- Clan roles: **Leader and ordinary members only**. Keep clan management simple, with one leader role and the rest as members.

This is an approved design decision. Do not add co-leader or officer roles unless the user later requests them. Clan permissions and leadership transfer/removal flows still need specification.

### Confirmed XP earning rules (2026-12-27)

User selected:
- XP earning: **Completed games, with bonus XP for wins, achievements, and daily challenges**.
- Award a base amount of XP for completing a game, with additional XP for winning and for achievement/daily-challenge milestones.

This is an approved progression rule, not an implemented feature. Exact XP amounts, anti-abuse rules, eligibility for abandoned/disconnected games, and challenge/achievement criteria remain to be designed. Do not award XP merely for chatting or other spam-prone social activity. Preserve the no-in-game-currency decision; rewards unlock directly through levels and achievements.

### Confirmed player level progression (2026-12-27)

User selected:
- Level progression: **Milestone-based progression**. XP requirements should increase as players advance, with special rewards at major milestones such as levels 10, 25, 50, and 100.

This is an approved design direction, not an implemented feature. Exact XP thresholds, level curve, milestone rewards, and reward catalogue remain to be designed. Preserve the approved XP earning rules (completed games, with bonuses for wins, achievements, and daily challenges) and the no-in-game-currency decision; milestone rewards should unlock directly, without coins or gems.

### Confirmed achievement scope (2026-12-27)

User selected:
- Achievements: **Gameplay achievements only**. Achievements should reward in-game accomplishments such as wins, games played, snakes escaped, ladders climbed, and winning streaks.
- Do not include social achievements for making friends, joining clans, chatting, or other community activity; do not add hidden/secret achievements as part of this selected scope.

This is an approved design direction, not an implemented feature. Exact achievement names, thresholds, tiers, and rewards remain to be designed. Achievements can contribute bonus XP under the approved progression rules.
