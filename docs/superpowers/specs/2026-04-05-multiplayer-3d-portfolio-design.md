# Multiplayer 3D Portfolio — Design Spec
**Date:** 2026-04-05  
**Status:** Approved, ready for implementation

---

## Overview

A real-time multiplayer 3D portfolio website where visitors spawn as avatars on a flying asteroid drifting toward Earth. They explore the asteroid, encounter thematic portfolio zones, chat with each other, and discover an easter egg telescope. Built entirely free — Vercel (frontend) + Render free tier (backend).

---

## Stack

| Layer | Technology | Deploy Target |
|---|---|---|
| Frontend | Vite + Three.js + TypeScript | Vercel (static) |
| Backend | Node.js + Express + Socket.IO + TypeScript | Render free tier |
| Monorepo | npm workspaces + concurrently | — |
| 3D Assets | Free models (Kenney.nl / Poly Pizza / Sketchfab) + Blender MCP customization | `client/public/models/` |

**Render free tier note:** Server spins down after 15 min of inactivity. First visitor after idle sees a ~30s cold start. Accepted trade-off for zero cost.

---

## World Design

**Setting:** A rocky, irregular asteroid drifting parallel to Earth. Earth is a large sphere visible in the background, slowly rotating, giving the sense of approach. Deep space starfield backdrop.

**Aesthetic:** Warm and earthy — orange/brown rocky asteroid, soft blue Earth, golden directional sunlight, low-poly throughout.

**Camera:** Third-person follow cam. Camera sits behind and slightly above the avatar. WASD moves relative to camera direction. Mouse drag rotates camera. `E` key interacts with zones/telescope.

**Player movement:** Projected onto asteroid surface normal so the avatar sticks to terrain contour naturally.

---

## Project Structure

```
multiplayer-portfolio/
├── client/
│   └── src/
│       ├── main.ts
│       ├── content.ts                  # all portfolio text content (edit here to update)
│       ├── scene/
│       │   ├── SceneManager.ts         # renderer, camera, lights, render loop
│       │   ├── World.ts                # asteroid, Earth, skybox
│       │   └── Telescope.ts            # telescope object + animation + scope view
│       ├── entities/
│       │   ├── LocalPlayer.ts          # WASD, camera, emit move events
│       │   └── RemotePlayer.ts         # lerp interpolation, nametag
│       ├── zones/
│       │   ├── Zone.ts                 # base: proximity detection + overlay trigger
│       │   ├── AboutZone.ts            # campfire
│       │   ├── ResumeZone.ts           # crate
│       │   ├── ProjectsZone.ts         # workbench
│       │   └── ContactZone.ts          # radio
│       ├── network/
│       │   └── NetworkManager.ts       # socket.io client, routes all events
│       └── ui/
│           ├── HUD.ts                  # player count, minimap
│           ├── ChatBox.ts              # chat input + message log
│           └── overlays/               # About, Resume, Projects, Contact modals
│               ├── AboutOverlay.ts
│               ├── ResumeOverlay.ts
│               ├── ProjectsOverlay.ts
│               └── ContactOverlay.ts
│
├── server/
│   └── src/
│       ├── index.ts                    # Express + Socket.IO setup, CORS
│       └── GameRoom.ts                 # player state, event handlers, player cap
│
├── package.json                        # root: workspaces + concurrently scripts
├── STATUS.md                           # session continuity tracker (always read first)
└── docs/
    └── superpowers/
        └── specs/
            └── 2026-04-05-multiplayer-3d-portfolio-design.md
```

---

## 3D Assets

All assets placed in `client/public/models/` as GLTF/GLB files.

| Asset | Source | Notes |
|---|---|---|
| `asteroid.glb` | Free download or Blender MCP | Main terrain mesh |
| `earth.glb` | Free download or Blender MCP | Background sphere |
| `campfire.glb` | Kenney / Poly Pizza | About zone |
| `crate.glb` | Kenney / Poly Pizza | Resume zone |
| `workbench.glb` | Kenney / Poly Pizza | Projects zone |
| `radio.glb` | Kenney / Poly Pizza | Contact zone |
| `telescope.glb` | Kenney / Sketchfab free | Easter egg |
| `character.glb` | Kenney character pack | Avatar base + typing animation |

**Workflow:** User downloads free models → drops in `client/public/models/` → Blender MCP customizes (scale, materials, palette match, animation additions) as needed.

---

## Multiplayer Architecture

**Architecture:** Component-based (Option A). Each entity owns its own mesh and update logic. `NetworkManager` is a singleton that routes socket events to the correct entity instances.

**Player cap:** `MAX_PLAYERS = 15`. Beyond this, server emits `world:full` and disconnects the socket immediately.

**State:** In-memory only. No database. State is lost on server restart (fine for a portfolio).

**Update rate:** Clients emit position/rotation at ~20Hz. Server relays to all other connected players.

### Socket Events

| Event | Direction | Payload |
|---|---|---|
| `player:join` | server → all | `{ id, avatar, position }` |
| `player:snapshot` | server → new player only | `{ players: PlayerState[] }` |
| `player:move` | client → server → others | `{ id, position, rotation }` |
| `player:chat` | client → server → all | `{ id, message, timestamp }` |
| `player:leave` | server → all | `{ id }` |
| `world:full` | server → rejected client | `{ message: string }` |

### Avatar Generation

On join, server assigns:
- Random hue (from a warm palette: reds, oranges, yellows, teals)
- Random shape variant (1 of 3 body types)
- Random fun display name (adjective + space noun, e.g. "CrunchyNebula")

This config is sent to all players so everyone renders the same avatar for the same player.

### Shared Types

A `shared/` directory (or `server/src/types.ts` re-exported) defines the types used in both client and server:

```ts
interface AvatarConfig { hue: number; shapeVariant: 1 | 2 | 3; displayName: string; }
interface PlayerState  { id: string; avatar: AvatarConfig; position: Vector3Like; rotation: number; }
interface Vector3Like  { x: number; y: number; z: number; }
```

### Interpolation

`RemotePlayer` stores `currentPos` and `targetPos`. On each received `player:move` event, `targetPos` is updated. Each frame, `currentPos` lerps toward `targetPos` at a fixed factor (e.g. 0.15). This smooths out network jitter without noticeable lag.

---

## Portfolio Zones

Each zone is a 3D object on the asteroid with a floating "Press E" prompt visible within ~3 units. Pressing `E` opens an HTML overlay on top of the canvas. The 3D world continues rendering behind it.

| Zone | Object | Overlay Content |
|---|---|---|
| About Me | Campfire | Name, photo placeholder, bio paragraph |
| Resume | Crate | Work experience, education, skills |
| Projects | Workbench | Project cards: title, description, tech stack, links |
| Contact | Radio | Email, LinkedIn, GitHub — all clickable |

All text content lives in `client/src/content.ts` — one file to edit when replacing placeholder content with real data.

---

## Telescope Easter Egg

- Object on asteroid surface; proximity prompt "Press E to look"
- On interact: camera transitions to a first-person scope view (vignette overlay, circular mask)
- Inside the scope: looping low-poly animation of a character typing at a laptop
- Exit with `E` or `Escape`, camera returns to third-person follow

---

## HUD / UI

All HUD elements are DOM nodes positioned over the canvas with CSS — no Three.js UI.

| Element | Position | Behavior |
|---|---|---|
| Player count | Top-left | "X explorers on the asteroid" — live |
| Minimap | Top-right | 2D dot map, player positions, toggleable |
| Chat log | Bottom-center above input | Last 5 messages, fade out after 10s |
| Chat input | Bottom-center | Click or press `T` to focus, `Enter` to send |
| Interaction prompt | Center-bottom (contextual) | "Press E to [action]" — shows near zones |

---

## Environment Variables

```
# client/.env
VITE_SERVER_URL=http://localhost:3001   # override with Render URL in production

# server/.env
PORT=3001
CLIENT_ORIGIN=http://localhost:5173     # override with Vercel URL in production
```

---

## Dev Setup

```bash
# from repo root
npm install          # installs all workspace dependencies
npm run dev          # starts Vite (port 5173) + nodemon (port 3001) concurrently
npm run build        # builds client for production (Vercel reads client/dist)
```

---

## Implementation Phases

1. **Scaffolding** — monorepo structure, TypeScript config, package.json, env setup
2. **Networking layer** — Socket.IO server + client NetworkManager, all events, interpolation
3. **3D world + movement** — asteroid, Earth, skybox, LocalPlayer controls, RemotePlayer rendering
4. **Portfolio zones + overlays** — zone objects, proximity detection, HTML overlays, content.ts
5. **Telescope easter egg** — scope view, animation playback
6. **UI/HUD polish** — player count, chat, minimap, interaction prompts
7. **3D assets** — integrate downloaded/customized GLTF models (replaces placeholder geometry)
8. **Deployment** — Vercel + Render config, env vars, README

---

## Deployment

**Frontend (Vercel):**
- Build command: `cd client && npm run build`
- Output directory: `client/dist`
- Set env var: `VITE_SERVER_URL=https://your-render-url.onrender.com`

**Backend (Render):**
- Runtime: Node
- Build command: `cd server && npm run build`
- Start command: `node server/dist/index.js`
- Set env var: `CLIENT_ORIGIN=https://your-vercel-url.vercel.app`

---

## Out of Scope

- Mobile support (desktop browsers only)
- Persistent player data or accounts
- Database of any kind
- Paid services or dependencies
