# Sol's Science Hub (Learning Apps Monorepo)

Welcome to the Sol's Science Hub repository! This project houses an interactive, kid-friendly educational science application built for Web browsers (desktop, tablet, and mobile) and Native Android (Expo Go).

## Overview
All learning subjects live in a unified application guided by our mechanical orrery mascot, **Sol**:
- **Astronomy (Solar System):** Planetary exploration, interactive orbital maps, Orbit Assembly game, NASA photo galleries, space mission timelines, quizzes, and 3D prototypes.
- **Biology (Human Anatomy):** 12-week interactive anatomy curriculum with accordion lessons, matching games, and 2D Phaser arcade games.
- **Chemistry (Periodic Table):** Planned next subject hub integrated directly into Sol's Science Hub.

## Architecture & Tech Stack

- **Monorepo Management:** [Turborepo](https://turbo.build/) & npm workspaces
- **App Framework:** [Expo (React Native + Web)](https://expo.dev/)
- **Shared Packages:**
  - `packages/shared-ui`: Cross-platform design tokens, unified `TopBar`, illustrated `SolMascot`, badges, cards, and navigation stack utilities.
  - `packages/core-logic`: Shared level definitions and progression logic.

### Repository Structure
```text
learningApps/
├── apps/
│   └── solarSystem/     # Unified Expo application ("Sol's Science Hub")
├── packages/
│   ├── shared-ui/       # Shared cross-platform UI components, theme tokens, and Sol mascot
│   └── core-logic/      # Shared progression definitions and utilities
├── Dockerfile           # Multi-stage Nginx web build for Coolify
├── package.json         # Workspace configuration
└── turbo.json           # Turborepo pipeline configuration
```

## Getting Started

1. Clone the repository: `git clone https://github.com/anicoletti/learningApp.git`
2. Install dependencies from the root: `npm install`
3. Run unit tests and type-checking:
   ```bash
   npm test
   npm run typecheck
   ```
4. Start the app locally:
   ```bash
   cd apps/solarSystem
   npm run web      # Web preview
   npm run android  # Android Emulator or Expo Go
   ```
5. Build the static web bundle:
   ```bash
   npm run build
   ```

## Media & Texture Attribution
- 2:1 equirectangular 3D planetary textures in `apps/solarSystem/assets/textures/` are adapted from [Solar System Scope](https://www.solarsystemscope.com/textures/) (CC-BY 4.0), based on NASA elevation and imagery data.
- Space mission photos in `PlanetDetailScreen.tsx` are served from the public NASA Image and Video Library (`images-assets.nasa.gov`).
