# PokéSumo 1.0

A 5×5 arena, mirror teams of three Pokémon chosen from four. One orthogonal action per turn: step into a free cell or shove an enemy. No attacks or HP. At moves 12 and 24, the outer ring falls away. A Pokémon pushed or left outside the arena is eliminated. If both teams fall simultaneously, more remaining Pokémon before the ring closed wins; equal counts draw. Rematches alternate the starting player. All decisions are deterministic except the AI's choice.

* Onix: its first shove is absorbed, shield then disappears.
* Pikachu: its first push that leaves the target on-board stuns that target for its next turn.
* Rapidash: shoves up to two cells, stopping early if obstructed.
* Snorlax: shoves a contiguous line of enemies one cell. A shield in the line absorbs the shove.
* Easy: random legal move. Normal: one-ply heuristic with occasional random moves. Hard: search three plies with alpha-beta. Both turn orders are represented in simulations.

Node test.cjs verifies ability outcomes, invalid moves, ring closures, unique occupancy, legal moves, bounds, and termination. Simulation seed 4334:
- 4,000 random mirror matches: starting player 1,532 wins, second player 1,594 wins, 874 draws, average 17.67 actions.
- 500 Normal/Easy: 458 Normal wins, 19 Easy wins, 23 draws.
- 180 Hard/Normal: 168 Hard wins, 6 Normal wins, 6 draws.
These are simulated policies, not human Elo or exhaustive proof of perfect balance.

Unofficial noncommercial fan prototype. Pokémon sprites from existing PokeDuelo sprite source and PokeAPI sprites (Gen V Snorlax, 143). Pokémon characters and graphics belong to their respective rights holders. No music, monetization, ads or external dependencies in game.
