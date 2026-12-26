

### Confirmed 3D device-performance direction (2026-12-27)

User selected **balanced adaptive graphics** for the Tecno Spark 20 baseline.
- Prioritize a smooth, clear, responsive experience on the Tecno Spark 20.
- Automatically reduce graphics quality, shadows, effects, and rendering detail when performance drops; preserve gameplay clarity and essential UI.
- More capable PCs may use higher graphics settings.
- This is an optimization target, not a claim that performance has been tested on the actual device.

### Confirmed 3D technical platform and online-session behavior (2026-12-27)

User completed the eight-question technical platform and roadmap section.
- Platform: build After Hours as an installable **Progressive Web App (PWA)**, playable in a browser and installable on supported phones and desktop devices. Avoid separate native apps as the initial platform direction.
- Connectivity: when internet is lost, show a connection warning and automatically attempt to reconnect to the online session. Restore the player's session and game state where possible; do not let a disconnected client disrupt authoritative game state.
- Notifications: in-game notifications only. Do not add browser/device push notifications or email notifications.
- Updates: update automatically when the player is not in an active game. Never interrupt an ongoing match; apply pending updates after the active game ends or the player leaves.
- Accounts: allow players to start as guests, then optionally register with email later. Preserve/link existing guest progress when an account is created, and support access to registered progress across devices.
- In-match communication: voice chat and emotes only; no text chat during matches. Include microphone mute controls and appropriate voice privacy controls. This does not remove the separately approved lobby text chat, private messaging, or private-group chat.
- Leaving an active match: the host can remove a player who has left/disconnected and continue the game with the remaining players. Do not automatically replace the player with a computer-controlled opponent. The exact reconnection grace period and host-removal safeguards remain to be designed.
- These are approved product requirements, not implemented or verified features.
