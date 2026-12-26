

### Confirmed 3D animation and multiplayer architecture approach (2026-12-27)

User chose a **hybrid animation-production approach**.
- Begin with ready-made animation libraries for core and social animations, then gradually introduce custom animations.
- Initial animation coverage should include walking, running, jumping, ladder climbing, snake sliding, expressive reactions, and victory celebrations.
- Animation is presentation-only and must not determine authoritative gameplay outcomes.

User also chose to **design multiplayer architecture from day one while developing single-player functionality first**.
- The initial prototype can establish and test its 3D experience in single-player.
- Structure the architecture from the beginning to support later multiplayer synchronization and authoritative game state without a major redesign.
- Do not treat this as approval to postpone multiplayer architecture until after the single-player prototype.
- These are approved development decisions, not implemented or tested features.
