# Chain Reaction (Web)

Mobile-first web remake of the classic Chain Reaction game using React + TypeScript + Vite.

Default gameplay is local pass-and-play with 2-4 players.
You can change board size (rows/columns) and player count from the in-app setup panel.

## Scripts

- `npm run dev` - start development server
- `npm run build` - type-check and production build
- `npm run lint` - run ESLint
- `npm test` - run Vitest in watch mode
- `npm run test:run` - run Vitest once

## Rule notes for implementation

- Board uses orthogonal neighbors only (up, down, left, right).
- Capacity:
  - corner = 2
  - edge = 3
  - center = 4
- On explosion:
  - exploding cell loses exactly `capacity` orbs
  - each neighbor gains one orb and becomes owned by exploding player
- Winner:
  - do not declare winner before all players have played at least once
