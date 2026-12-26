

## Proposed 3D presentation and physical dice direction (2026-12-27)

User wants to evolve the current flat board into a 3D game experience:
- Dice should behave like a real physical die: tumble, bounce, collide with a surface, and settle visibly before the result is presented.
- The board should be rendered in 3D, with player avatars/characters visibly jumping or hopping from block to block as they move.
- Snakes and ladders must remain central gameplay elements and should be represented visibly in the 3D board; snakes should animate a slide down and ladders should animate a climb up when triggered.
- Preserve all existing game rules, card mechanics, multiplayer synchronization, and the server-authoritative result/turn validation.

Technical direction discussed, not yet approved as final implementation:
- Evaluate React Three Fiber / Three.js for rendering and Rapier (or another suitable 3D physics engine) for rigid-body dice simulation.
- The server must remain authoritative for the dice result. The client-side physics animation should visually settle on the server-returned face; never trust a client-only physics result to decide an online move.
- Character movement and snake/ladder transitions should animate along the board's actual square path, with clear movement states and turn feedback.
- Need agree on visual style, camera angle, device performance targets, and how the physical dice animation reconciles with server-generated results before implementation.
- This is an agreed product direction, while the specific libraries and detailed visual design remain open pending discussion.
