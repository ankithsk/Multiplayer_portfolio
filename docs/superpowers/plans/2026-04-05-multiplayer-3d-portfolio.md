# Multiplayer 3D Portfolio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a real-time multiplayer 3D portfolio on a flying asteroid using Three.js + Socket.IO, with thematic portfolio zones, a telescope easter egg, and a live chat HUD.

**Architecture:** Component-based Three.js entities (LocalPlayer, RemotePlayer, Zone[]) owned by SceneManager, with a singleton NetworkManager routing Socket.IO events to/from the correct entities. Server holds all state in-memory with a 15-player cap.

**Tech Stack:** Vite 5 + Three.js 0.163 + TypeScript 5 (client → Vercel), Node.js + Express 4 + Socket.IO 4 + TypeScript 5 (server → Render free tier), Vitest for tests, npm workspaces + concurrently.

---

## File Map

```
multiplayer-portfolio/
├── package.json                          CREATE — root workspace + scripts
├── .gitignore                            CREATE
├── STATUS.md                             CREATE — session tracker
│
├── server/
│   ├── package.json                      CREATE
│   ├── tsconfig.json                     CREATE
│   └── src/
│       ├── index.ts                      CREATE — Express + Socket.IO bootstrap
│       ├── types.ts                      CREATE — PlayerState, AvatarConfig, Vector3Like
│       ├── GameRoom.ts                   CREATE — in-memory state, all socket events
│       └── __tests__/
│           └── GameRoom.test.ts          CREATE — integration tests via socket.io-client
│
└── client/
    ├── package.json                      CREATE
    ├── tsconfig.json                     CREATE
    ├── vite.config.ts                    CREATE
    ├── index.html                        CREATE
    └── src/
        ├── main.ts                       CREATE — wires all systems together
        ├── types.ts                      CREATE — mirrors server/src/types.ts
        ├── content.ts                    CREATE — all portfolio placeholder content
        ├── scene/
        │   ├── SceneManager.ts           CREATE — renderer, camera, render loop
        │   ├── World.ts                  CREATE — asteroid, Earth, skybox
        │   └── Telescope.ts             CREATE — telescope mesh + scope interaction
        ├── entities/
        │   ├── LocalPlayer.ts            CREATE — WASD, camera follow, emit moves
        │   └── RemotePlayer.ts           CREATE — lerp interpolation, nametag mesh
        ├── zones/
        │   ├── Zone.ts                   CREATE — base: proximity + E-key trigger
        │   ├── AboutZone.ts              CREATE — campfire
        │   ├── ResumeZone.ts             CREATE — crate
        │   ├── ProjectsZone.ts           CREATE — workbench
        │   └── ContactZone.ts            CREATE — radio
        ├── network/
        │   ├── NetworkManager.ts         CREATE — socket.io-client, event routing
        │   └── __tests__/
        │       └── NetworkManager.test.ts CREATE
        └── ui/
            ├── HUD.ts                    CREATE — player count display
            ├── ChatBox.ts                CREATE — chat input + message log
            ├── Minimap.ts                CREATE — 2D dot map
            ├── InteractionPrompt.ts      CREATE — "Press E to…" contextual label
            └── overlays/
                ├── Overlay.ts            CREATE — base overlay (show/hide/close)
                ├── AboutOverlay.ts       CREATE
                ├── ResumeOverlay.ts      CREATE
                ├── ProjectsOverlay.ts    CREATE
                └── ContactOverlay.ts     CREATE
```

---

## Phase 1 — Monorepo Scaffolding

### Task 1: Root workspace + git init

**Files:**
- Create: `package.json`
- Create: `.gitignore`
- Create: `STATUS.md`

- [ ] **Step 1: Create root package.json**

```json
{
  "name": "multiplayer-portfolio",
  "private": true,
  "workspaces": ["client", "server"],
  "scripts": {
    "dev": "concurrently \"npm run dev --workspace=server\" \"npm run dev --workspace=client\"",
    "build": "npm run build --workspace=client",
    "test": "npm run test --workspace=server && npm run test --workspace=client"
  },
  "devDependencies": {
    "concurrently": "^8.2.2"
  }
}
```

- [ ] **Step 2: Create .gitignore**

```
node_modules/
dist/
.env
.env.local
*.log
.DS_Store
```

- [ ] **Step 3: Create STATUS.md**

```markdown
# Project Status

**Last updated:** 2026-04-05
**Current phase:** Phase 1 — Scaffolding

## Completed
- [ ] Phase 1: Monorepo scaffolding
- [ ] Phase 2: Server networking
- [ ] Phase 3: Client networking
- [ ] Phase 4: 3D world + movement
- [ ] Phase 5: Portfolio zones + overlays
- [ ] Phase 6: Telescope easter egg
- [ ] Phase 7: UI/HUD
- [ ] Phase 8: Deployment setup

## Immediate Next Step
Task 1: Root workspace setup (this task)

## Key Decisions
- Architecture: Component-based Three.js entities (Option A)
- Camera: Third-person follow cam
- Max players: 15
- Aesthetic: Warm earthy — orange/brown asteroid, soft blue Earth
- Portfolio zones: campfire (About), crate (Resume), workbench (Projects), radio (Contact)
- Telescope: looping low-poly character-at-laptop animation in scope view
- Free tier only: Vercel (client) + Render (server)
- 3D assets: downloaded free models (Kenney/Poly Pizza) + Blender MCP customization
```

- [ ] **Step 4: Install root deps and init git**

```bash
cd C:/Users/akatageri/Desktop/experimental/multiplayer-portfolio
npm install
git init
git add .
git commit -m "chore: init monorepo root"
```

---

### Task 2: Server package

**Files:**
- Create: `server/package.json`
- Create: `server/tsconfig.json`
- Create: `server/.env`

- [ ] **Step 1: Create server/package.json**

```json
{
  "name": "server",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "build": "tsc",
    "start": "node dist/index.js",
    "test": "vitest run"
  },
  "dependencies": {
    "express": "^4.18.3",
    "socket.io": "^4.7.5"
  },
  "devDependencies": {
    "@types/express": "^4.17.21",
    "@types/node": "^20.12.7",
    "socket.io-client": "^4.7.5",
    "tsx": "^4.7.3",
    "typescript": "^5.4.5",
    "vitest": "^1.5.0"
  }
}
```

- [ ] **Step 2: Create server/tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "outDir": "dist",
    "rootDir": "src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true
  },
  "include": ["src"],
  "exclude": ["src/__tests__"]
}
```

- [ ] **Step 3: Create server/.env**

```
PORT=3001
CLIENT_ORIGIN=http://localhost:5173
```

- [ ] **Step 4: Install server deps**

```bash
cd server && npm install
```

Expected: `node_modules/` created with express, socket.io, tsx, vitest, etc.

- [ ] **Step 5: Commit**

```bash
cd ..
git add server/
git commit -m "chore: scaffold server package"
```

---

### Task 3: Client package

**Files:**
- Create: `client/package.json`
- Create: `client/tsconfig.json`
- Create: `client/vite.config.ts`
- Create: `client/index.html`
- Create: `client/.env`

- [ ] **Step 1: Create client/package.json**

```json
{
  "name": "client",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "test": "vitest run"
  },
  "dependencies": {
    "socket.io-client": "^4.7.5",
    "three": "^0.163.0"
  },
  "devDependencies": {
    "@types/three": "^0.163.0",
    "typescript": "^5.4.5",
    "vite": "^5.2.0",
    "vitest": "^1.5.0"
  }
}
```

- [ ] **Step 2: Create client/tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "lib": ["ES2022", "DOM"]
  },
  "include": ["src"]
}
```

- [ ] **Step 3: Create client/vite.config.ts**

```typescript
import { defineConfig } from 'vite';

export default defineConfig({
  server: { port: 5173 },
  build: { outDir: 'dist' },
});
```

- [ ] **Step 4: Create client/index.html**

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Portfolio — Asteroid</title>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      body { overflow: hidden; background: #0a0608; font-family: system-ui, sans-serif; }
      #app { width: 100vw; height: 100vh; position: relative; }
      canvas { display: block; }
    </style>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
```

- [ ] **Step 5: Create client/.env**

```
VITE_SERVER_URL=http://localhost:3001
```

- [ ] **Step 6: Create client/src/main.ts (skeleton)**

```typescript
// Wired up fully in Phase 4. Skeleton to confirm Vite builds.
const app = document.getElementById('app')!;
app.textContent = 'Loading asteroid…';
```

- [ ] **Step 7: Install client deps and verify Vite starts**

```bash
cd client && npm install
npm run dev
```

Expected: Vite dev server starts at http://localhost:5173, page shows "Loading asteroid…"

Stop the server with Ctrl+C.

- [ ] **Step 8: Commit**

```bash
cd ..
git add client/
git commit -m "chore: scaffold client package"
```

---

### Task 4: Shared types

**Files:**
- Create: `server/src/types.ts`
- Create: `client/src/types.ts`

- [ ] **Step 1: Create server/src/types.ts**

```typescript
export interface Vector3Like {
  x: number;
  y: number;
  z: number;
}

export interface AvatarConfig {
  hue: number;          // 0–360, warm palette enforced in GameRoom
  shapeVariant: 1 | 2 | 3;
  displayName: string;
}

export interface PlayerState {
  id: string;
  avatar: AvatarConfig;
  position: Vector3Like;
  rotation: number;     // Y-axis rotation in radians
}

export interface ChatMessage {
  id: string;
  message: string;
  timestamp: number;
}
```

- [ ] **Step 2: Create client/src/types.ts (mirrors server)**

```typescript
export interface Vector3Like {
  x: number;
  y: number;
  z: number;
}

export interface AvatarConfig {
  hue: number;
  shapeVariant: 1 | 2 | 3;
  displayName: string;
}

export interface PlayerState {
  id: string;
  avatar: AvatarConfig;
  position: Vector3Like;
  rotation: number;
}

export interface ChatMessage {
  id: string;
  message: string;
  timestamp: number;
}
```

- [ ] **Step 3: Commit**

```bash
git add server/src/types.ts client/src/types.ts
git commit -m "feat: add shared PlayerState and AvatarConfig types"
```

---

## Phase 2 — Server Networking

### Task 5: Server entry point

**Files:**
- Create: `server/src/index.ts`

- [ ] **Step 1: Create server/src/index.ts**

```typescript
import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { registerGameRoom } from './GameRoom.js';

const PORT = parseInt(process.env.PORT ?? '3001', 10);
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN ?? 'http://localhost:5173';

const app = express();
const httpServer = createServer(app);

export const io = new Server(httpServer, {
  cors: {
    origin: CLIENT_ORIGIN,
    methods: ['GET', 'POST'],
  },
});

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', players: 0 });
});

registerGameRoom(io);

httpServer.listen(PORT, () => {
  console.log(`[server] running on port ${PORT}, accepting from ${CLIENT_ORIGIN}`);
});
```

- [ ] **Step 2: Verify server starts**

```bash
cd server && npm run dev
```

Expected output:
```
[server] running on port 3001, accepting from http://localhost:5173
```

Stop with Ctrl+C.

- [ ] **Step 3: Commit**

```bash
cd ..
git add server/src/index.ts
git commit -m "feat: add Express + Socket.IO server entry point"
```

---

### Task 6: GameRoom — connection, join, snapshot, player cap

**Files:**
- Create: `server/src/GameRoom.ts`
- Create: `server/src/__tests__/GameRoom.test.ts`

- [ ] **Step 1: Write failing test for player join + snapshot**

Create `server/src/__tests__/GameRoom.test.ts`:

```typescript
import { createServer } from 'http';
import { Server } from 'socket.io';
import { io as ioc, Socket as ClientSocket } from 'socket.io-client';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { registerGameRoom } from '../GameRoom.js';
import type { PlayerState } from '../types.js';

function startServer(): Promise<{ io: Server; port: number; close: () => void }> {
  return new Promise((resolve) => {
    const httpServer = createServer();
    const io = new Server(httpServer, { cors: { origin: '*' } });
    registerGameRoom(io);
    httpServer.listen(0, () => {
      const { port } = httpServer.address() as { port: number };
      resolve({ io, port, close: () => httpServer.close() });
    });
  });
}

function connectClient(port: number): Promise<ClientSocket> {
  return new Promise((resolve) => {
    const socket = ioc(`http://localhost:${port}`, { autoConnect: false });
    socket.connect();
    socket.on('connect', () => resolve(socket));
  });
}

describe('GameRoom', () => {
  let close: () => void;
  let port: number;

  beforeEach(async () => {
    const s = await startServer();
    close = s.close;
    port = s.port;
  });

  afterEach(() => close());

  it('sends player:snapshot to joining client with their own state', async () => {
    const client = await connectClient(port);
    const snapshot = await new Promise<{ players: PlayerState[] }>((resolve) => {
      client.on('player:snapshot', resolve);
    });
    expect(snapshot.players).toHaveLength(1);
    expect(snapshot.players[0].id).toBe(client.id);
    expect(snapshot.players[0].avatar).toMatchObject({
      hue: expect.any(Number),
      shapeVariant: expect.any(Number),
      displayName: expect.any(String),
    });
    client.disconnect();
  });

  it('broadcasts player:join to existing clients when a new player connects', async () => {
    const client1 = await connectClient(port);
    const joinPromise = new Promise<PlayerState>((resolve) => {
      client1.on('player:join', resolve);
    });
    const client2 = await connectClient(port);
    const joined = await joinPromise;
    expect(joined.id).toBe(client2.id);
    client1.disconnect();
    client2.disconnect();
  });
});
```

- [ ] **Step 2: Run test — expect failure (GameRoom not implemented)**

```bash
cd server && npm test
```

Expected: FAIL — `Cannot find module '../GameRoom.js'`

- [ ] **Step 3: Create server/src/GameRoom.ts**

```typescript
import type { Server, Socket } from 'socket.io';
import type { PlayerState, AvatarConfig, Vector3Like } from './types.js';

const MAX_PLAYERS = 15;
const WARM_HUES = [0, 20, 35, 50, 175]; // red, orange, amber, yellow, teal
const ADJECTIVES = ['Cosmic', 'Stellar', 'Drifting', 'Lunar', 'Solar', 'Astral', 'Orbital', 'Crunchy', 'Blazing', 'Frozen'];
const NOUNS = ['Nebula', 'Comet', 'Pulsar', 'Quasar', 'Meteor', 'Photon', 'Eclipse', 'Voyager', 'Pioneer', 'Nomad'];
const SPAWN: Vector3Like = { x: 0, y: 1.2, z: 0 };

function randomAvatar(): AvatarConfig {
  return {
    hue: WARM_HUES[Math.floor(Math.random() * WARM_HUES.length)],
    shapeVariant: (Math.floor(Math.random() * 3) + 1) as 1 | 2 | 3,
    displayName:
      ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)] +
      NOUNS[Math.floor(Math.random() * NOUNS.length)],
  };
}

export function registerGameRoom(io: Server): void {
  const players = new Map<string, PlayerState>();

  io.on('connection', (socket: Socket) => {
    if (players.size >= MAX_PLAYERS) {
      socket.emit('world:full', { message: 'The asteroid is full right now. Try again soon!' });
      socket.disconnect();
      return;
    }

    const player: PlayerState = {
      id: socket.id,
      avatar: randomAvatar(),
      position: { ...SPAWN },
      rotation: 0,
    };

    players.set(socket.id, player);

    // Send snapshot of all current players (including self) to the new joiner
    socket.emit('player:snapshot', { players: Array.from(players.values()) });

    // Broadcast new arrival to everyone else
    socket.broadcast.emit('player:join', player);

    socket.on('disconnect', () => {
      players.delete(socket.id);
      io.emit('player:leave', { id: socket.id });
    });
  });
}
```

- [ ] **Step 4: Run tests — expect pass**

```bash
npm test
```

Expected:
```
✓ sends player:snapshot to joining client with their own state
✓ broadcasts player:join to existing clients when a new player connects
```

- [ ] **Step 5: Commit**

```bash
cd ..
git add server/src/GameRoom.ts server/src/__tests__/GameRoom.test.ts
git commit -m "feat: GameRoom player join/snapshot with 15-player cap"
```

---

### Task 7: GameRoom — move, chat, leave, world:full

**Files:**
- Modify: `server/src/__tests__/GameRoom.test.ts`
- Modify: `server/src/GameRoom.ts`

- [ ] **Step 1: Add failing tests for move, chat, leave, world:full**

Append to the `describe('GameRoom')` block in `server/src/__tests__/GameRoom.test.ts`:

```typescript
  it('relays player:move to other clients', async () => {
    const client1 = await connectClient(port);
    const client2 = await connectClient(port);
    const movePromise = new Promise<{ id: string; position: Vector3Like; rotation: number }>((resolve) => {
      client2.on('player:move', resolve);
    });
    client1.emit('player:move', { position: { x: 1, y: 1.2, z: 2 }, rotation: 0.5 });
    const move = await movePromise;
    expect(move.id).toBe(client1.id);
    expect(move.position).toEqual({ x: 1, y: 1.2, z: 2 });
    expect(move.rotation).toBe(0.5);
    client1.disconnect();
    client2.disconnect();
  });

  it('broadcasts player:chat to all clients', async () => {
    const client1 = await connectClient(port);
    const client2 = await connectClient(port);
    const chatPromise = new Promise<{ id: string; message: string; timestamp: number }>((resolve) => {
      client2.on('player:chat', resolve);
    });
    client1.emit('player:chat', { message: 'hello asteroid' });
    const chat = await chatPromise;
    expect(chat.id).toBe(client1.id);
    expect(chat.message).toBe('hello asteroid');
    expect(typeof chat.timestamp).toBe('number');
    client1.disconnect();
    client2.disconnect();
  });

  it('broadcasts player:leave when a client disconnects', async () => {
    const client1 = await connectClient(port);
    const client2 = await connectClient(port);
    const leavePromise = new Promise<{ id: string }>((resolve) => {
      client1.on('player:leave', resolve);
    });
    const leavingId = client2.id;
    client2.disconnect();
    const leave = await leavePromise;
    expect(leave.id).toBe(leavingId);
    client1.disconnect();
  });

  it('rejects connections beyond MAX_PLAYERS with world:full', async () => {
    // connect 15 clients
    const clients: ClientSocket[] = [];
    for (let i = 0; i < 15; i++) {
      clients.push(await connectClient(port));
    }
    // 16th should get world:full
    const extra = await new Promise<ClientSocket>((resolve) => {
      const s = ioc(`http://localhost:${port}`, { autoConnect: false });
      s.connect();
      s.on('connect', () => resolve(s));
      s.on('world:full', () => resolve(s));
    });
    const fullPromise = new Promise<{ message: string }>((resolve) => {
      extra.on('world:full', resolve);
    });
    // reconnect to trigger world:full (already connected above might be the full one)
    const full = await fullPromise;
    expect(full.message).toContain('full');
    clients.forEach(c => c.disconnect());
    extra.disconnect();
  });
```

- [ ] **Step 2: Run tests — move/chat/leave fail**

```bash
cd server && npm test
```

Expected: move, chat, leave tests FAIL.

- [ ] **Step 3: Add move, chat, disconnect handlers to GameRoom.ts**

Add inside `io.on('connection', ...)` in `server/src/GameRoom.ts`, after the `socket.broadcast.emit('player:join', player)` line:

```typescript
    socket.on('player:move', (data: { position: Vector3Like; rotation: number }) => {
      const p = players.get(socket.id);
      if (!p) return;
      p.position = data.position;
      p.rotation = data.rotation;
      socket.broadcast.emit('player:move', { id: socket.id, position: p.position, rotation: p.rotation });
    });

    socket.on('player:chat', (data: { message: string }) => {
      if (typeof data.message !== 'string' || !data.message.trim()) return;
      const message = data.message.trim().slice(0, 200);
      io.emit('player:chat', { id: socket.id, message, timestamp: Date.now() });
    });
```

- [ ] **Step 4: Run tests — all pass**

```bash
npm test
```

Expected: all 5 tests pass.

- [ ] **Step 5: Commit**

```bash
cd ..
git add server/src/GameRoom.ts server/src/__tests__/GameRoom.test.ts
git commit -m "feat: GameRoom move/chat/leave/world:full events"
```

---

## Phase 3 — Client Networking

### Task 8: NetworkManager

**Files:**
- Create: `client/src/network/NetworkManager.ts`
- Create: `client/src/network/__tests__/NetworkManager.test.ts`

- [ ] **Step 1: Write failing test**

Create `client/src/network/__tests__/NetworkManager.test.ts`:

```typescript
import { describe, it, expect, vi } from 'vitest';
import { NetworkManager } from '../NetworkManager.js';
import type { PlayerState, ChatMessage } from '../../types.js';

// Mock socket.io-client
vi.mock('socket.io-client', () => {
  const handlers: Record<string, ((...args: unknown[]) => void)[]> = {};
  const emitted: Array<{ event: string; data: unknown }> = [];

  const mockSocket = {
    id: 'mock-id',
    on: (event: string, cb: (...args: unknown[]) => void) => {
      handlers[event] = handlers[event] ?? [];
      handlers[event].push(cb);
    },
    emit: (event: string, data: unknown) => emitted.push({ event, data }),
    disconnect: vi.fn(),
    _trigger: (event: string, ...args: unknown[]) => {
      handlers[event]?.forEach(cb => cb(...args));
    },
    _emitted: emitted,
  };

  return { io: vi.fn(() => mockSocket) };
});

describe('NetworkManager', () => {
  it('calls onSnapshot when player:snapshot fires', async () => {
    const { io } = await import('socket.io-client');
    const mockSocket = (io as ReturnType<typeof vi.fn>)() as {
      _trigger: (e: string, ...a: unknown[]) => void;
    };

    const nm = new NetworkManager('http://localhost:3001');
    const snapPlayers: PlayerState[] = [];
    nm.onSnapshot = (players) => snapPlayers.push(...players);

    const fakeState: PlayerState = {
      id: 'abc',
      avatar: { hue: 0, shapeVariant: 1, displayName: 'CosmicComet' },
      position: { x: 0, y: 1.2, z: 0 },
      rotation: 0,
    };
    mockSocket._trigger('player:snapshot', { players: [fakeState] });

    expect(snapPlayers).toHaveLength(1);
    expect(snapPlayers[0].id).toBe('abc');
  });

  it('emits player:move when sendMove is called', async () => {
    const { io } = await import('socket.io-client');
    const mockSocket = (io as ReturnType<typeof vi.fn>)() as {
      _emitted: Array<{ event: string; data: unknown }>;
    };

    const nm = new NetworkManager('http://localhost:3001');
    nm.sendMove({ x: 1, y: 1, z: 2 }, 0.3);

    const moveEvent = mockSocket._emitted.find(e => e.event === 'player:move');
    expect(moveEvent).toBeDefined();
    expect((moveEvent!.data as { position: { x: number } }).position.x).toBe(1);
  });
});
```

- [ ] **Step 2: Run test — expect failure**

```bash
cd client && npm test
```

Expected: FAIL — `Cannot find module '../NetworkManager.js'`

- [ ] **Step 3: Create client/src/network/NetworkManager.ts**

```typescript
import { io, Socket } from 'socket.io-client';
import type { PlayerState, Vector3Like, ChatMessage } from '../types.js';

export class NetworkManager {
  private socket: Socket;
  public myId = '';

  // Callbacks — set these after construction
  onSnapshot: (players: PlayerState[]) => void = () => {};
  onPlayerJoin: (player: PlayerState) => void = () => {};
  onPlayerMove: (id: string, position: Vector3Like, rotation: number) => void = () => {};
  onPlayerLeave: (id: string) => void = () => {};
  onChat: (msg: ChatMessage) => void = () => {};
  onWorldFull: (message: string) => void = () => {};

  constructor(serverUrl: string) {
    this.socket = io(serverUrl);

    this.socket.on('connect', () => {
      this.myId = this.socket.id ?? '';
    });

    this.socket.on('player:snapshot', (data: { players: PlayerState[] }) => {
      this.myId = this.socket.id ?? '';
      this.onSnapshot(data.players);
    });

    this.socket.on('player:join', (player: PlayerState) => {
      this.onPlayerJoin(player);
    });

    this.socket.on('player:move', (data: { id: string; position: Vector3Like; rotation: number }) => {
      this.onPlayerMove(data.id, data.position, data.rotation);
    });

    this.socket.on('player:leave', (data: { id: string }) => {
      this.onPlayerLeave(data.id);
    });

    this.socket.on('player:chat', (msg: ChatMessage) => {
      this.onChat(msg);
    });

    this.socket.on('world:full', (data: { message: string }) => {
      this.onWorldFull(data.message);
    });
  }

  sendMove(position: Vector3Like, rotation: number): void {
    this.socket.emit('player:move', { position, rotation });
  }

  sendChat(message: string): void {
    this.socket.emit('player:chat', { message });
  }

  disconnect(): void {
    this.socket.disconnect();
  }
}
```

- [ ] **Step 4: Run tests — expect pass**

```bash
npm test
```

Expected:
```
✓ calls onSnapshot when player:snapshot fires
✓ emits player:move when sendMove is called
```

- [ ] **Step 5: Commit**

```bash
cd ..
git add client/src/network/
git commit -m "feat: NetworkManager with socket.io-client event routing"
```

---

## Phase 4 — 3D World + Movement

### Task 9: SceneManager

**Files:**
- Create: `client/src/scene/SceneManager.ts`

- [ ] **Step 1: Create client/src/scene/SceneManager.ts**

```typescript
import * as THREE from 'three';

export class SceneManager {
  public renderer: THREE.WebGLRenderer;
  public scene: THREE.Scene;
  public camera: THREE.PerspectiveCamera;
  private animationId = 0;

  constructor(container: HTMLElement) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(window.devicePixelRatio);
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog(0x0a0608, 30, 120);

    this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 500);
    this.camera.position.set(0, 5, 10);

    // Lighting — warm golden sun + soft fill
    const sun = new THREE.DirectionalLight(0xffd580, 2.5);
    sun.position.set(15, 20, 10);
    sun.castShadow = true;
    this.scene.add(sun);

    const ambient = new THREE.AmbientLight(0xffecd2, 0.4);
    this.scene.add(ambient);

    window.addEventListener('resize', this.onResize);
  }

  private onResize = () => {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  };

  /** Call once with an update function to start the render loop */
  start(update: (delta: number) => void): void {
    const clock = new THREE.Clock();
    const loop = () => {
      this.animationId = requestAnimationFrame(loop);
      const delta = clock.getDelta();
      update(delta);
      this.renderer.render(this.scene, this.camera);
    };
    loop();
  }

  stop(): void {
    cancelAnimationFrame(this.animationId);
    window.removeEventListener('resize', this.onResize);
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add client/src/scene/SceneManager.ts
git commit -m "feat: SceneManager with renderer, camera, and warm lighting"
```

---

### Task 10: World — asteroid, Earth, starfield

**Files:**
- Create: `client/src/scene/World.ts`

- [ ] **Step 1: Create client/src/scene/World.ts**

```typescript
import * as THREE from 'three';

/** Placeholder geometry world — replace meshes with GLTFs in Phase 7 */
export class World {
  public asteroidMesh: THREE.Mesh;
  private earthMesh: THREE.Mesh;
  private stars: THREE.Points;

  constructor(scene: THREE.Scene) {
    // ---- Asteroid (placeholder: flattened octahedron, orange-brown) ----
    const asteroidGeo = new THREE.OctahedronGeometry(8, 2);
    // Deform vertices slightly for rocky look
    const pos = asteroidGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      pos.setXYZ(
        i,
        pos.getX(i) + (Math.random() - 0.5) * 1.5,
        pos.getY(i) * 0.45 + (Math.random() - 0.5) * 0.4,
        pos.getZ(i) + (Math.random() - 0.5) * 1.5,
      );
    }
    asteroidGeo.computeVertexNormals();
    const asteroidMat = new THREE.MeshLambertMaterial({ color: 0xb5652a });
    this.asteroidMesh = new THREE.Mesh(asteroidGeo, asteroidMat);
    this.asteroidMesh.receiveShadow = true;
    scene.add(this.asteroidMesh);

    // ---- Earth (large background sphere) ----
    const earthGeo = new THREE.SphereGeometry(40, 32, 32);
    const earthMat = new THREE.MeshLambertMaterial({ color: 0x3a7bd5 });
    this.earthMesh = new THREE.Mesh(earthGeo, earthMat);
    this.earthMesh.position.set(60, -30, -120);
    scene.add(this.earthMesh);

    // ---- Starfield ----
    const starCount = 1500;
    const starGeo = new THREE.BufferGeometry();
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPositions[i * 3] = (Math.random() - 0.5) * 400;
      starPositions[i * 3 + 1] = (Math.random() - 0.5) * 400;
      starPositions[i * 3 + 2] = (Math.random() - 0.5) * 400;
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.3 });
    this.stars = new THREE.Points(starGeo, starMat);
    scene.add(this.stars);
  }

  /** Call each frame — slowly rotates Earth for sense of motion */
  update(_delta: number): void {
    this.earthMesh.rotation.y += 0.0002;
  }

  /** Surface Y at a given XZ position (simple: top of asteroid bounding box) */
  getSurfaceY(): number {
    return 1.2; // placeholder — replace with raycasting when real model is loaded
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add client/src/scene/World.ts
git commit -m "feat: World with placeholder asteroid, Earth, and starfield"
```

---

### Task 11: LocalPlayer — WASD + third-person camera

**Files:**
- Create: `client/src/entities/LocalPlayer.ts`

- [ ] **Step 1: Create client/src/entities/LocalPlayer.ts**

```typescript
import * as THREE from 'three';
import type { AvatarConfig } from '../types.js';

const MOVE_SPEED = 5;
const CAM_DISTANCE = 6;
const CAM_HEIGHT = 3;
const EMIT_RATE = 1 / 20; // 20Hz

export class LocalPlayer {
  public mesh: THREE.Mesh;
  public position = new THREE.Vector3(0, 1.2, 0);
  public rotationY = 0;

  private keys: Record<string, boolean> = {};
  private cameraYaw = 0;
  private cameraPitch = 0.3;
  private isDragging = false;
  private lastEmit = 0;
  private emitAccum = 0;
  private onMove: (pos: THREE.Vector3, rot: number) => void;

  constructor(
    scene: THREE.Scene,
    avatar: AvatarConfig,
    onMove: (pos: THREE.Vector3, rot: number) => void,
  ) {
    this.onMove = onMove;
    this.mesh = this.buildMesh(avatar);
    scene.add(this.mesh);
    this.addInputListeners();
  }

  private buildMesh(avatar: AvatarConfig): THREE.Mesh {
    const geo =
      avatar.shapeVariant === 1
        ? new THREE.BoxGeometry(0.6, 0.9, 0.6)
        : avatar.shapeVariant === 2
        ? new THREE.CapsuleGeometry(0.3, 0.5, 4, 8)
        : new THREE.CylinderGeometry(0.3, 0.4, 0.9, 6);
    const mat = new THREE.MeshLambertMaterial({
      color: new THREE.Color(`hsl(${avatar.hue}, 80%, 55%)`),
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    return mesh;
  }

  private addInputListeners(): void {
    window.addEventListener('keydown', (e) => { this.keys[e.code] = true; });
    window.addEventListener('keyup', (e) => { this.keys[e.code] = false; });

    const canvas = document.querySelector('canvas')!;
    canvas.addEventListener('mousedown', (e) => {
      if (e.button === 0 || e.button === 2) this.isDragging = true;
    });
    window.addEventListener('mouseup', () => { this.isDragging = false; });
    window.addEventListener('mousemove', (e) => {
      if (!this.isDragging) return;
      this.cameraYaw -= e.movementX * 0.003;
      this.cameraPitch = Math.max(0.05, Math.min(1.2, this.cameraPitch - e.movementY * 0.003));
    });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  update(delta: number, camera: THREE.PerspectiveCamera, surfaceY: number): void {
    // Movement direction relative to camera yaw
    const dir = new THREE.Vector3();
    if (this.keys['KeyW'] || this.keys['ArrowUp']) dir.z -= 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) dir.z += 1;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) dir.x -= 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) dir.x += 1;

    if (dir.lengthSq() > 0) {
      dir.normalize().applyEuler(new THREE.Euler(0, this.cameraYaw, 0));
      this.position.addScaledVector(dir, MOVE_SPEED * delta);
      this.rotationY = Math.atan2(dir.x, dir.z);
    }

    this.position.y = surfaceY;
    this.mesh.position.copy(this.position);
    this.mesh.rotation.y = this.rotationY;

    // Third-person camera
    const camX = this.position.x + Math.sin(this.cameraYaw) * CAM_DISTANCE;
    const camZ = this.position.z + Math.cos(this.cameraYaw) * CAM_DISTANCE;
    const camY = this.position.y + CAM_HEIGHT + Math.sin(this.cameraPitch) * CAM_DISTANCE * 0.5;
    camera.position.set(camX, camY, camZ);
    camera.lookAt(this.position.x, this.position.y + 0.5, this.position.z);

    // Throttled position emit
    this.emitAccum += delta;
    if (this.emitAccum >= EMIT_RATE) {
      this.emitAccum = 0;
      this.onMove(this.position.clone(), this.rotationY);
    }
  }

  get isInteractKeyPressed(): boolean {
    return this.keys['KeyE'] === true;
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add client/src/entities/LocalPlayer.ts
git commit -m "feat: LocalPlayer WASD movement with third-person camera"
```

---

### Task 12: RemotePlayer — lerp interpolation + nametag

**Files:**
- Create: `client/src/entities/RemotePlayer.ts`

- [ ] **Step 1: Create client/src/entities/RemotePlayer.ts**

```typescript
import * as THREE from 'three';
import type { AvatarConfig, Vector3Like } from '../types.js';

const LERP_FACTOR = 0.15;

export class RemotePlayer {
  public mesh: THREE.Mesh;
  private targetPos = new THREE.Vector3();
  private targetRot = 0;
  private nameLabel: HTMLElement;

  constructor(
    scene: THREE.Scene,
    public readonly id: string,
    avatar: AvatarConfig,
    initialPosition: Vector3Like,
  ) {
    this.mesh = this.buildMesh(avatar);
    this.mesh.position.set(initialPosition.x, initialPosition.y, initialPosition.z);
    this.targetPos.copy(this.mesh.position);
    scene.add(this.mesh);

    this.nameLabel = this.buildLabel(avatar.displayName);
    document.getElementById('app')!.appendChild(this.nameLabel);
  }

  private buildMesh(avatar: AvatarConfig): THREE.Mesh {
    const geo =
      avatar.shapeVariant === 1
        ? new THREE.BoxGeometry(0.6, 0.9, 0.6)
        : avatar.shapeVariant === 2
        ? new THREE.CapsuleGeometry(0.3, 0.5, 4, 8)
        : new THREE.CylinderGeometry(0.3, 0.4, 0.9, 6);
    const mat = new THREE.MeshLambertMaterial({
      color: new THREE.Color(`hsl(${avatar.hue}, 80%, 55%)`),
    });
    return new THREE.Mesh(geo, mat);
  }

  private buildLabel(name: string): HTMLElement {
    const el = document.createElement('div');
    el.textContent = name;
    el.style.cssText = `
      position: absolute; pointer-events: none;
      color: #fff; font-size: 11px; font-weight: 600;
      text-shadow: 0 1px 3px #000; white-space: nowrap;
      transform: translateX(-50%); display: none;
    `;
    return el;
  }

  setTarget(position: Vector3Like, rotation: number): void {
    this.targetPos.set(position.x, position.y, position.z);
    this.targetRot = rotation;
  }

  update(camera: THREE.Camera, renderer: THREE.WebGLRenderer): void {
    // Lerp toward target
    this.mesh.position.lerp(this.targetPos, LERP_FACTOR);
    this.mesh.rotation.y += (this.targetRot - this.mesh.rotation.y) * LERP_FACTOR;

    // Project 3D position to screen for nametag
    const projected = this.mesh.position.clone().project(camera);
    const hw = renderer.domElement.clientWidth / 2;
    const hh = renderer.domElement.clientHeight / 2;
    const sx = projected.x * hw + hw;
    const sy = -projected.y * hh + hh - 30;

    if (projected.z < 1) {
      this.nameLabel.style.display = 'block';
      this.nameLabel.style.left = `${sx}px`;
      this.nameLabel.style.top = `${sy}px`;
    } else {
      this.nameLabel.style.display = 'none';
    }
  }

  destroy(scene: THREE.Scene): void {
    scene.remove(this.mesh);
    this.nameLabel.remove();
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add client/src/entities/RemotePlayer.ts
git commit -m "feat: RemotePlayer with lerp interpolation and DOM nametag"
```

---

### Task 13: Wire everything into main.ts

**Files:**
- Modify: `client/src/main.ts`

- [ ] **Step 1: Replace client/src/main.ts skeleton with full wiring**

```typescript
import { SceneManager } from './scene/SceneManager.js';
import { World } from './scene/World.js';
import { LocalPlayer } from './entities/LocalPlayer.js';
import { RemotePlayer } from './entities/RemotePlayer.js';
import { NetworkManager } from './network/NetworkManager.js';
import type { PlayerState } from './types.js';

const SERVER_URL = import.meta.env.VITE_SERVER_URL ?? 'http://localhost:3001';

const container = document.getElementById('app')!;
const sm = new SceneManager(container);
const world = new World(sm.scene);

let localPlayer: LocalPlayer | null = null;
const remotePlayers = new Map<string, RemotePlayer>();

const net = new NetworkManager(SERVER_URL);

net.onSnapshot = (players: PlayerState[]) => {
  for (const p of players) {
    if (p.id === net.myId) {
      localPlayer = new LocalPlayer(sm.scene, p.avatar, (pos, rot) => {
        net.sendMove({ x: pos.x, y: pos.y, z: pos.z }, rot);
      });
    } else {
      remotePlayers.set(p.id, new RemotePlayer(sm.scene, p.id, p.avatar, p.position));
    }
  }
};

net.onPlayerJoin = (player: PlayerState) => {
  if (player.id !== net.myId) {
    remotePlayers.set(player.id, new RemotePlayer(sm.scene, player.id, player.avatar, player.position));
  }
};

net.onPlayerMove = (id, position, rotation) => {
  remotePlayers.get(id)?.setTarget(position, rotation);
};

net.onPlayerLeave = (id) => {
  remotePlayers.get(id)?.destroy(sm.scene);
  remotePlayers.delete(id);
};

net.onWorldFull = (message) => {
  container.innerHTML = `<div style="color:#fff;display:flex;align-items:center;justify-content:center;height:100vh;font-size:1.4rem;">${message}</div>`;
};

sm.start((delta) => {
  world.update(delta);
  localPlayer?.update(delta, sm.camera, world.getSurfaceY());
  for (const rp of remotePlayers.values()) {
    rp.update(sm.camera, sm.renderer);
  }
});
```

- [ ] **Step 2: Start both dev servers and verify in browser**

```bash
# Terminal 1
cd server && npm run dev

# Terminal 2  
cd client && npm run dev
```

Open http://localhost:5173. Expected: 3D scene renders — asteroid visible, golden lighting, Earth in background, starfield. Opening a second browser tab should show a second avatar appear on the asteroid.

- [ ] **Step 3: Commit**

```bash
cd ..
git add client/src/main.ts
git commit -m "feat: wire SceneManager, World, LocalPlayer, RemotePlayer, NetworkManager"
```

---

## Phase 5 — Portfolio Zones + Overlays

### Task 14: content.ts — all portfolio placeholder content

**Files:**
- Create: `client/src/content.ts`

- [ ] **Step 1: Create client/src/content.ts**

```typescript
// Replace all placeholder values here when ready to go live.

export const ABOUT = {
  name: 'Your Name',
  title: 'Software Engineer · Builder · Explorer',
  bio: `I build things for the web. Passionate about clean architecture, real-time systems,
and experiences that feel alive. When I'm not coding I'm probably staring at the night sky.`,
  photoUrl: '', // e.g. '/me.jpg'
};

export const RESUME = {
  experience: [
    {
      company: 'Acme Corp',
      role: 'Senior Engineer',
      period: '2022 – Present',
      bullets: ['Led rewrite of core platform', 'Reduced latency by 40%'],
    },
    {
      company: 'Startup XYZ',
      role: 'Full-Stack Developer',
      period: '2019 – 2022',
      bullets: ['Built customer-facing dashboard', 'Integrated third-party payment APIs'],
    },
  ],
  education: [
    { school: 'State University', degree: 'B.Sc. Computer Science', year: '2019' },
  ],
  skills: ['TypeScript', 'Node.js', 'React', 'Three.js', 'PostgreSQL', 'Docker'],
};

export const PROJECTS = [
  {
    title: 'This Website',
    description: 'Real-time multiplayer 3D portfolio built with Three.js and Socket.IO.',
    tech: ['Three.js', 'Socket.IO', 'TypeScript', 'Vite'],
    github: 'https://github.com/you/portfolio',
    live: '',
  },
  {
    title: 'Project Alpha',
    description: 'A tool that does something impressive. Replace this with your real project.',
    tech: ['React', 'Node.js'],
    github: '',
    live: '',
  },
  {
    title: 'Project Beta',
    description: 'Another cool project. You know what to do.',
    tech: ['Python', 'FastAPI'],
    github: '',
    live: '',
  },
];

export const CONTACT = {
  email: 'you@example.com',
  linkedin: 'https://linkedin.com/in/yourhandle',
  github: 'https://github.com/yourusername',
};
```

- [ ] **Step 2: Commit**

```bash
git add client/src/content.ts
git commit -m "feat: content.ts with placeholder portfolio data"
```

---

### Task 15: Overlay base class + styles

**Files:**
- Create: `client/src/ui/overlays/Overlay.ts`

- [ ] **Step 1: Create client/src/ui/overlays/Overlay.ts**

```typescript
export abstract class Overlay {
  protected el: HTMLElement;
  private isVisible = false;

  constructor(id: string) {
    this.el = document.createElement('div');
    this.el.id = id;
    this.el.style.cssText = `
      display: none; position: fixed; inset: 0;
      background: rgba(10,6,8,0.82); backdrop-filter: blur(6px);
      z-index: 100; overflow-y: auto;
      justify-content: center; align-items: flex-start; padding: 60px 20px;
    `;
    document.getElementById('app')!.appendChild(this.el);

    // Close on backdrop click
    this.el.addEventListener('click', (e) => {
      if (e.target === this.el) this.hide();
    });

    // Close on Escape
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape' && this.isVisible) this.hide();
    });

    this.el.innerHTML = this.render();
    this.el.querySelector('.overlay-close')?.addEventListener('click', () => this.hide());
  }

  protected abstract render(): string;

  show(): void {
    this.el.style.display = 'flex';
    this.isVisible = true;
  }

  hide(): void {
    this.el.style.display = 'none';
    this.isVisible = false;
  }

  get visible(): boolean {
    return this.isVisible;
  }
}

export function overlayCard(content: string): string {
  return `
    <div style="
      background: #1a1008; border: 1px solid #5a3a1a; border-radius: 12px;
      max-width: 720px; width: 100%; padding: 40px; position: relative;
      color: #f0dfc0; font-family: system-ui, sans-serif; line-height: 1.6;
    ">
      <button class="overlay-close" style="
        position: absolute; top: 16px; right: 20px;
        background: none; border: none; color: #f0dfc0;
        font-size: 1.4rem; cursor: pointer; line-height: 1;
      ">✕</button>
      ${content}
    </div>
  `;
}
```

- [ ] **Step 2: Commit**

```bash
git add client/src/ui/overlays/Overlay.ts
git commit -m "feat: base Overlay class with backdrop and Escape-to-close"
```

---

### Task 16: Four portfolio overlays

**Files:**
- Create: `client/src/ui/overlays/AboutOverlay.ts`
- Create: `client/src/ui/overlays/ResumeOverlay.ts`
- Create: `client/src/ui/overlays/ProjectsOverlay.ts`
- Create: `client/src/ui/overlays/ContactOverlay.ts`

- [ ] **Step 1: Create AboutOverlay.ts**

```typescript
import { Overlay, overlayCard } from './Overlay.js';
import { ABOUT } from '../../content.js';

export class AboutOverlay extends Overlay {
  constructor() { super('overlay-about'); }

  protected render(): string {
    return overlayCard(`
      <h2 style="color:#ffd580;margin:0 0 8px">About Me</h2>
      ${ABOUT.photoUrl ? `<img src="${ABOUT.photoUrl}" style="width:80px;height:80px;border-radius:50%;object-fit:cover;margin-bottom:16px">` : ''}
      <h3 style="margin:0 0 4px;font-size:1.4rem">${ABOUT.name}</h3>
      <p style="color:#b89060;margin:0 0 20px;font-size:.95rem">${ABOUT.title}</p>
      <p style="white-space:pre-line">${ABOUT.bio}</p>
    `);
  }
}
```

- [ ] **Step 2: Create ResumeOverlay.ts**

```typescript
import { Overlay, overlayCard } from './Overlay.js';
import { RESUME } from '../../content.js';

export class ResumeOverlay extends Overlay {
  constructor() { super('overlay-resume'); }

  protected render(): string {
    const experience = RESUME.experience.map(e => `
      <div style="margin-bottom:20px">
        <strong>${e.role}</strong> — ${e.company}
        <span style="color:#b89060;float:right;font-size:.85rem">${e.period}</span>
        <ul style="margin:6px 0 0 20px;color:#c8a87a">
          ${e.bullets.map(b => `<li>${b}</li>`).join('')}
        </ul>
      </div>`).join('');

    const education = RESUME.education.map(e =>
      `<div>${e.degree} — ${e.school} <span style="color:#b89060">(${e.year})</span></div>`
    ).join('');

    const skills = RESUME.skills.map(s =>
      `<span style="background:#2a1a08;border:1px solid #5a3a1a;border-radius:6px;padding:4px 10px;font-size:.85rem">${s}</span>`
    ).join(' ');

    return overlayCard(`
      <h2 style="color:#ffd580;margin:0 0 24px">Resume</h2>
      <h4 style="color:#b89060;margin:0 0 12px;text-transform:uppercase;letter-spacing:.08em">Experience</h4>
      ${experience}
      <h4 style="color:#b89060;margin:16px 0 12px;text-transform:uppercase;letter-spacing:.08em">Education</h4>
      ${education}
      <h4 style="color:#b89060;margin:16px 0 12px;text-transform:uppercase;letter-spacing:.08em">Skills</h4>
      <div style="display:flex;flex-wrap:wrap;gap:8px">${skills}</div>
    `);
  }
}
```

- [ ] **Step 3: Create ProjectsOverlay.ts**

```typescript
import { Overlay, overlayCard } from './Overlay.js';
import { PROJECTS } from '../../content.js';

export class ProjectsOverlay extends Overlay {
  constructor() { super('overlay-projects'); }

  protected render(): string {
    const cards = PROJECTS.map(p => {
      const links = [
        p.github ? `<a href="${p.github}" target="_blank" style="color:#ffd580">GitHub ↗</a>` : '',
        p.live ? `<a href="${p.live}" target="_blank" style="color:#ffd580">Live ↗</a>` : '',
      ].filter(Boolean).join(' · ');
      const tech = p.tech.map(t =>
        `<span style="background:#2a1a08;border:1px solid #5a3a1a;border-radius:4px;padding:2px 8px;font-size:.8rem">${t}</span>`
      ).join(' ');
      return `
        <div style="background:#120c04;border:1px solid #3a2510;border-radius:8px;padding:20px;margin-bottom:16px">
          <h3 style="margin:0 0 6px;color:#ffd580">${p.title}</h3>
          <p style="margin:0 0 10px;color:#c8a87a;font-size:.9rem">${p.description}</p>
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px">${tech}</div>
          ${links ? `<div style="font-size:.85rem">${links}</div>` : ''}
        </div>`;
    }).join('');

    return overlayCard(`
      <h2 style="color:#ffd580;margin:0 0 24px">Projects</h2>
      ${cards}
    `);
  }
}
```

- [ ] **Step 4: Create ContactOverlay.ts**

```typescript
import { Overlay, overlayCard } from './Overlay.js';
import { CONTACT } from '../../content.js';

export class ContactOverlay extends Overlay {
  constructor() { super('overlay-contact'); }

  protected render(): string {
    const links = [
      { label: 'Email', href: `mailto:${CONTACT.email}`, display: CONTACT.email },
      { label: 'LinkedIn', href: CONTACT.linkedin, display: 'linkedin.com/in/…' },
      { label: 'GitHub', href: CONTACT.github, display: CONTACT.github.replace('https://', '') },
    ].map(l => `
      <div style="margin-bottom:16px">
        <span style="color:#b89060;display:inline-block;width:80px">${l.label}</span>
        <a href="${l.href}" target="_blank" style="color:#ffd580;text-decoration:none">${l.display} ↗</a>
      </div>`
    ).join('');

    return overlayCard(`
      <h2 style="color:#ffd580;margin:0 0 8px">Contact</h2>
      <p style="color:#b89060;margin:0 0 28px">I'd love to hear from you.</p>
      ${links}
    `);
  }
}
```

- [ ] **Step 5: Commit**

```bash
git add client/src/ui/overlays/
git commit -m "feat: About, Resume, Projects, Contact overlays"
```

---

### Task 17: Zone base class + four zones

**Files:**
- Create: `client/src/zones/Zone.ts`
- Create: `client/src/zones/AboutZone.ts`
- Create: `client/src/zones/ResumeZone.ts`
- Create: `client/src/zones/ProjectsZone.ts`
- Create: `client/src/zones/ContactZone.ts`

- [ ] **Step 1: Create client/src/zones/Zone.ts**

```typescript
import * as THREE from 'three';
import type { Overlay } from '../ui/overlays/Overlay.js';

const INTERACT_RADIUS = 3;

export abstract class Zone {
  protected mesh: THREE.Mesh;
  private overlay: Overlay;
  private wasEPressed = false;

  constructor(
    scene: THREE.Scene,
    position: THREE.Vector3,
    geometry: THREE.BufferGeometry,
    color: number,
    overlay: Overlay,
  ) {
    this.overlay = overlay;
    const mat = new THREE.MeshLambertMaterial({ color });
    this.mesh = new THREE.Mesh(geometry, mat);
    this.mesh.position.copy(position);
    this.mesh.castShadow = true;
    scene.add(this.mesh);
  }

  /** Call each frame. Returns true if player is in range (for prompt display). */
  update(playerPos: THREE.Vector3, eKeyDown: boolean): boolean {
    const dist = this.mesh.position.distanceTo(playerPos);
    const inRange = dist < INTERACT_RADIUS;

    if (inRange && eKeyDown && !this.wasEPressed && !this.overlay.visible) {
      this.overlay.show();
    }
    this.wasEPressed = eKeyDown;
    return inRange;
  }

  get worldPosition(): THREE.Vector3 {
    return this.mesh.position;
  }
}
```

- [ ] **Step 2: Create AboutZone.ts**

```typescript
import * as THREE from 'three';
import { Zone } from './Zone.js';
import { AboutOverlay } from '../ui/overlays/AboutOverlay.js';

export class AboutZone extends Zone {
  constructor(scene: THREE.Scene) {
    // Campfire: small cylinder stack (placeholder for campfire.glb)
    const geo = new THREE.CylinderGeometry(0.3, 0.5, 0.8, 6);
    super(scene, new THREE.Vector3(-4, 1.2, -3), geo, 0xe85c1a, new AboutOverlay());
    // Flame top
    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.25, 0.6, 5),
      new THREE.MeshBasicMaterial({ color: 0xff8c00 }),
    );
    flame.position.set(-4, 2.2, -3);
    scene.add(flame);
  }
}
```

- [ ] **Step 3: Create ResumeZone.ts**

```typescript
import * as THREE from 'three';
import { Zone } from './Zone.js';
import { ResumeOverlay } from '../ui/overlays/ResumeOverlay.js';

export class ResumeZone extends Zone {
  constructor(scene: THREE.Scene) {
    // Crate: box (placeholder for crate.glb)
    const geo = new THREE.BoxGeometry(1, 1, 1);
    super(scene, new THREE.Vector3(4, 1.7, -3), geo, 0x8b6914, new ResumeOverlay());
  }
}
```

- [ ] **Step 4: Create ProjectsZone.ts**

```typescript
import * as THREE from 'three';
import { Zone } from './Zone.js';
import { ProjectsOverlay } from '../ui/overlays/ProjectsOverlay.js';

export class ProjectsZone extends Zone {
  constructor(scene: THREE.Scene) {
    // Workbench: flat wide box (placeholder for workbench.glb)
    const geo = new THREE.BoxGeometry(2, 0.5, 1);
    super(scene, new THREE.Vector3(0, 1.45, 4), geo, 0x7a5c2e, new ProjectsOverlay());
  }
}
```

- [ ] **Step 5: Create ContactZone.ts**

```typescript
import * as THREE from 'three';
import { Zone } from './Zone.js';
import { ContactOverlay } from '../ui/overlays/ContactOverlay.js';

export class ContactZone extends Zone {
  constructor(scene: THREE.Scene) {
    // Radio: small box with antenna (placeholder for radio.glb)
    const geo = new THREE.BoxGeometry(0.5, 0.6, 0.4);
    super(scene, new THREE.Vector3(-3, 1.5, 3), geo, 0x4a3a2a, new ContactOverlay());
  }
}
```

- [ ] **Step 6: Commit**

```bash
git add client/src/zones/ client/src/ui/overlays/
git commit -m "feat: Zone base class and four portfolio zones with overlays"
```

---

### Task 18: InteractionPrompt + wire zones into main.ts

**Files:**
- Create: `client/src/ui/InteractionPrompt.ts`
- Modify: `client/src/main.ts`

- [ ] **Step 1: Create client/src/ui/InteractionPrompt.ts**

```typescript
export class InteractionPrompt {
  private el: HTMLElement;

  constructor() {
    this.el = document.createElement('div');
    this.el.style.cssText = `
      position: fixed; bottom: 80px; left: 50%; transform: translateX(-50%);
      background: rgba(10,6,8,0.7); color: #ffd580;
      padding: 8px 20px; border-radius: 20px; font-size: .9rem;
      pointer-events: none; display: none; letter-spacing: .04em;
      border: 1px solid #5a3a1a;
    `;
    document.getElementById('app')!.appendChild(this.el);
  }

  show(text: string): void {
    this.el.textContent = text;
    this.el.style.display = 'block';
  }

  hide(): void {
    this.el.style.display = 'none';
  }
}
```

- [ ] **Step 2: Update client/src/main.ts to include zones and prompt**

Replace `client/src/main.ts` fully:

```typescript
import { SceneManager } from './scene/SceneManager.js';
import { World } from './scene/World.js';
import { LocalPlayer } from './entities/LocalPlayer.js';
import { RemotePlayer } from './entities/RemotePlayer.js';
import { NetworkManager } from './network/NetworkManager.js';
import { AboutZone } from './zones/AboutZone.js';
import { ResumeZone } from './zones/ResumeZone.js';
import { ProjectsZone } from './zones/ProjectsZone.js';
import { ContactZone } from './zones/ContactZone.js';
import { InteractionPrompt } from './ui/InteractionPrompt.js';
import type { PlayerState } from './types.js';

const SERVER_URL = import.meta.env.VITE_SERVER_URL ?? 'http://localhost:3001';

const container = document.getElementById('app')!;
const sm = new SceneManager(container);
const world = new World(sm.scene);

const prompt = new InteractionPrompt();

// Zones
const zones = [
  { zone: new AboutZone(sm.scene), label: 'Press E to learn about me' },
  { zone: new ResumeZone(sm.scene), label: 'Press E to open resume' },
  { zone: new ProjectsZone(sm.scene), label: 'Press E to see projects' },
  { zone: new ContactZone(sm.scene), label: 'Press E to get in touch' },
];

let localPlayer: LocalPlayer | null = null;
const remotePlayers = new Map<string, RemotePlayer>();

const net = new NetworkManager(SERVER_URL);

net.onSnapshot = (players: PlayerState[]) => {
  for (const p of players) {
    if (p.id === net.myId) {
      localPlayer = new LocalPlayer(sm.scene, p.avatar, (pos, rot) => {
        net.sendMove({ x: pos.x, y: pos.y, z: pos.z }, rot);
      });
    } else {
      remotePlayers.set(p.id, new RemotePlayer(sm.scene, p.id, p.avatar, p.position));
    }
  }
};

net.onPlayerJoin = (player: PlayerState) => {
  if (player.id !== net.myId) {
    remotePlayers.set(player.id, new RemotePlayer(sm.scene, player.id, player.avatar, player.position));
  }
};

net.onPlayerMove = (id, position, rotation) => {
  remotePlayers.get(id)?.setTarget(position, rotation);
};

net.onPlayerLeave = (id) => {
  remotePlayers.get(id)?.destroy(sm.scene);
  remotePlayers.delete(id);
};

net.onWorldFull = (message) => {
  container.innerHTML = `<div style="color:#fff;display:flex;align-items:center;justify-content:center;height:100vh;font-size:1.4rem;">${message}</div>`;
};

sm.start((delta) => {
  world.update(delta);
  localPlayer?.update(delta, sm.camera, world.getSurfaceY());

  // Zone proximity + interaction
  let inAnyZone = false;
  if (localPlayer) {
    for (const { zone, label } of zones) {
      const inRange = zone.update(localPlayer.position, localPlayer.isInteractKeyPressed);
      if (inRange) { prompt.show(label); inAnyZone = true; }
    }
  }
  if (!inAnyZone) prompt.hide();

  for (const rp of remotePlayers.values()) {
    rp.update(sm.camera, sm.renderer);
  }
});
```

- [ ] **Step 3: Test in browser**

```bash
# Terminal 1: cd server && npm run dev
# Terminal 2: cd client && npm run dev
```

Walk near each zone object. Expected: "Press E to …" prompt appears, pressing E opens the overlay, Escape closes it.

- [ ] **Step 4: Commit**

```bash
git add client/src/ui/InteractionPrompt.ts client/src/main.ts
git commit -m "feat: interaction prompts and zone wiring in main loop"
```

---

## Phase 6 — Telescope Easter Egg

### Task 19: Telescope object + scope view

**Files:**
- Create: `client/src/scene/Telescope.ts`
- Modify: `client/src/main.ts`

- [ ] **Step 1: Create client/src/scene/Telescope.ts**

```typescript
import * as THREE from 'three';

const INTERACT_RADIUS = 2.5;

export class Telescope {
  private mesh: THREE.Group;
  private scopeOverlay: HTMLElement;
  private animMixer: THREE.AnimationMixer | null = null;
  private characterMesh: THREE.Mesh;
  private inScope = false;
  private wasEPressed = false;

  constructor(scene: THREE.Scene) {
    // Placeholder telescope: cylinder body + small box eyepiece
    this.mesh = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.2, 1.2, 8),
      new THREE.MeshLambertMaterial({ color: 0x5a4020 }),
    );
    body.rotation.z = Math.PI / 4;
    body.position.set(0, 0.6, 0);
    const stand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.15, 0.8, 6),
      new THREE.MeshLambertMaterial({ color: 0x3a2a10 }),
    );
    this.mesh.add(body, stand);
    this.mesh.position.set(2, 1.2, 4);
    scene.add(this.mesh);

    // Looping character-at-laptop scene (placeholder mesh, animates in update)
    this.characterMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.8, 0.3),
      new THREE.MeshLambertMaterial({ color: 0xffd580 }),
    );

    this.scopeOverlay = this.buildScopeOverlay(scene);
  }

  private buildScopeOverlay(scene: THREE.Scene): HTMLElement {
    const el = document.createElement('div');
    el.style.cssText = `
      display: none; position: fixed; inset: 0; z-index: 200;
      background: #000; align-items: center; justify-content: center;
    `;
    // Circular vignette mask
    el.innerHTML = `
      <div style="position:relative;width:min(80vw,80vh);height:min(80vw,80vh);border-radius:50%;overflow:hidden;border:6px solid #3a2510;box-shadow:0 0 0 9999px #000">
        <canvas id="scope-canvas" style="width:100%;height:100%"></canvas>
        <div style="position:absolute;inset:0;background:radial-gradient(circle,transparent 60%,rgba(0,0,0,.8) 100%);pointer-events:none"></div>
        <div style="position:absolute;bottom:20px;left:50%;transform:translateX(-50%);color:#ffd58088;font-size:.8rem">Press E or Esc to exit</div>
      </div>
    `;
    document.getElementById('app')!.appendChild(el);

    // Mini Three.js scene inside the scope canvas
    const scopeRenderer = new THREE.WebGLRenderer({ canvas: el.querySelector('#scope-canvas') as HTMLCanvasElement });
    const scopeScene = new THREE.Scene();
    scopeScene.background = new THREE.Color(0x1a0c04);
    const scopeCamera = new THREE.PerspectiveCamera(50, 1, 0.1, 50);
    scopeCamera.position.set(0, 1.2, 3);
    scopeCamera.lookAt(0, 0.8, 0);

    const deskLight = new THREE.PointLight(0xffd580, 3, 6);
    deskLight.position.set(0.5, 2, 1);
    scopeScene.add(deskLight);
    scopeScene.add(new THREE.AmbientLight(0x331100, 0.8));

    // Desk
    scopeScene.add(Object.assign(
      new THREE.Mesh(new THREE.BoxGeometry(2, 0.08, 1), new THREE.MeshLambertMaterial({ color: 0x6b3e18 })),
      { position: new THREE.Vector3(0, 0, 0) },
    ));

    // Character body (low-poly)
    const charBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.4, 0.6, 0.3),
      new THREE.MeshLambertMaterial({ color: 0x3a5caa }),
    );
    charBody.position.set(0, 0.7, 0.1);
    scopeScene.add(charBody);

    // Character head
    const charHead = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.28, 0.28),
      new THREE.MeshLambertMaterial({ color: 0xf5c9a0 }),
    );
    charHead.position.set(0, 1.1, 0.1);
    scopeScene.add(charHead);

    // Laptop screen (glowing blue)
    const laptop = new THREE.Mesh(
      new THREE.BoxGeometry(0.7, 0.45, 0.04),
      new THREE.MeshBasicMaterial({ color: 0x1a4aff }),
    );
    laptop.position.set(0, 0.4, -0.15);
    laptop.rotation.x = -0.3;
    scopeScene.add(laptop);

    // Arms that "type" — animated via rotation in render loop
    const armL = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.35, 0.1),
      new THREE.MeshLambertMaterial({ color: 0x3a5caa }),
    );
    armL.position.set(-0.22, 0.55, 0.3);
    const armR = armL.clone();
    armR.position.x = 0.22;
    scopeScene.add(armL, armR);

    let scopeTime = 0;
    const scopeSize = { w: 0, h: 0 };

    const resizeScopeCanvas = () => {
      const canvas = el.querySelector('#scope-canvas') as HTMLCanvasElement;
      const size = Math.min(window.innerWidth * 0.8, window.innerHeight * 0.8);
      scopeSize.w = size;
      scopeSize.h = size;
      scopeRenderer.setSize(size, size);
    };
    resizeScopeCanvas();
    window.addEventListener('resize', resizeScopeCanvas);

    // Expose render function so main loop can drive it
    (this as { _renderScope?: (delta: number) => void })._renderScope = (delta: number) => {
      scopeTime += delta;
      // Arm typing animation
      armL.rotation.x = Math.sin(scopeTime * 6) * 0.25;
      armR.rotation.x = Math.sin(scopeTime * 6 + Math.PI) * 0.25;
      scopeRenderer.render(scopeScene, scopeCamera);
    };

    return el;
  }

  update(playerPos: THREE.Vector3, eKeyDown: boolean): { inRange: boolean; inScope: boolean } {
    const dist = this.mesh.position.distanceTo(playerPos);
    const inRange = dist < INTERACT_RADIUS;

    if (inRange && eKeyDown && !this.wasEPressed) {
      if (this.inScope) {
        this.exitScope();
      } else {
        this.enterScope();
      }
    }
    this.wasEPressed = eKeyDown;
    return { inRange, inScope: this.inScope };
  }

  renderScope(delta: number): void {
    (this as { _renderScope?: (delta: number) => void })._renderScope?.(delta);
  }

  private enterScope(): void {
    this.scopeOverlay.style.display = 'flex';
    this.inScope = true;

    const escHandler = (e: KeyboardEvent) => {
      if (e.code === 'Escape') { this.exitScope(); window.removeEventListener('keydown', escHandler); }
    };
    window.addEventListener('keydown', escHandler);
  }

  private exitScope(): void {
    this.scopeOverlay.style.display = 'none';
    this.inScope = false;
  }

  get position(): THREE.Vector3 {
    return this.mesh.position;
  }
}
```

- [ ] **Step 2: Add Telescope to main.ts**

In `client/src/main.ts`, add the import and wire it up:

After the zone imports, add:
```typescript
import { Telescope } from './scene/Telescope.js';
```

After the `zones` array, add:
```typescript
const telescope = new Telescope(sm.scene);
```

Inside `sm.start((delta) => { ... })`, after the zone loop, add:
```typescript
  // Telescope
  if (localPlayer) {
    const { inRange, inScope } = telescope.update(localPlayer.position, localPlayer.isInteractKeyPressed);
    if (inScope) telescope.renderScope(delta);
    if (inRange && !inAnyZone) prompt.show('Press E to look through telescope');
  }
```

- [ ] **Step 3: Test in browser**

Walk to the telescope object. Expected: "Press E to look through telescope" prompt appears. Pressing E opens the circular scope view showing the low-poly character typing at a laptop. Arms animate. Escape or E exits.

- [ ] **Step 4: Commit**

```bash
git add client/src/scene/Telescope.ts client/src/main.ts
git commit -m "feat: telescope easter egg with animated scope view"
```

---

## Phase 7 — HUD

### Task 20: HUD — player count + ChatBox + Minimap

**Files:**
- Create: `client/src/ui/HUD.ts`
- Create: `client/src/ui/ChatBox.ts`
- Create: `client/src/ui/Minimap.ts`
- Modify: `client/src/main.ts`

- [ ] **Step 1: Create client/src/ui/HUD.ts**

```typescript
export class HUD {
  private countEl: HTMLElement;

  constructor() {
    this.countEl = document.createElement('div');
    this.countEl.style.cssText = `
      position: fixed; top: 16px; left: 16px; z-index: 50;
      color: #ffd580; font-size: .85rem; font-family: system-ui, sans-serif;
      text-shadow: 0 1px 3px #000; pointer-events: none;
    `;
    this.countEl.textContent = '1 explorer on the asteroid';
    document.getElementById('app')!.appendChild(this.countEl);
  }

  setCount(n: number): void {
    this.countEl.textContent = `${n} explorer${n === 1 ? '' : 's'} on the asteroid`;
  }
}
```

- [ ] **Step 2: Create client/src/ui/ChatBox.ts**

```typescript
import type { ChatMessage } from '../types.js';

const MAX_MESSAGES = 5;
const FADE_AFTER_MS = 10_000;

export class ChatBox {
  private logEl: HTMLElement;
  private inputEl: HTMLInputElement;
  private onSend: (message: string) => void;
  private messages: Array<{ el: HTMLElement; timer: ReturnType<typeof setTimeout> }> = [];

  constructor(onSend: (message: string) => void) {
    this.onSend = onSend;

    this.logEl = document.createElement('div');
    this.logEl.style.cssText = `
      position: fixed; bottom: 56px; left: 50%; transform: translateX(-50%);
      width: min(460px, 90vw); z-index: 50; pointer-events: none;
      display: flex; flex-direction: column; gap: 4px;
    `;

    this.inputEl = document.createElement('input');
    this.inputEl.type = 'text';
    this.inputEl.placeholder = 'Press T to chat…';
    this.inputEl.maxLength = 200;
    this.inputEl.style.cssText = `
      position: fixed; bottom: 16px; left: 50%; transform: translateX(-50%);
      width: min(460px, 90vw); z-index: 50;
      background: rgba(10,6,8,.75); border: 1px solid #5a3a1a;
      color: #f0dfc0; padding: 8px 14px; border-radius: 20px;
      font-size: .85rem; font-family: system-ui, sans-serif; outline: none;
    `;

    document.getElementById('app')!.appendChild(this.logEl);
    document.getElementById('app')!.appendChild(this.inputEl);

    window.addEventListener('keydown', (e) => {
      if (e.code === 'KeyT' && document.activeElement !== this.inputEl) {
        e.preventDefault();
        this.inputEl.focus();
      }
      if (e.code === 'Escape') this.inputEl.blur();
    });

    this.inputEl.addEventListener('keydown', (e) => {
      if (e.code === 'Enter') {
        const msg = this.inputEl.value.trim();
        if (msg) { this.onSend(msg); this.inputEl.value = ''; }
        this.inputEl.blur();
        e.stopPropagation();
      }
    });
  }

  receive(msg: ChatMessage, myId: string, displayName: string): void {
    const isMe = msg.id === myId;
    const el = document.createElement('div');
    el.style.cssText = `
      background: rgba(10,6,8,.7); border: 1px solid #3a2510;
      color: #f0dfc0; padding: 5px 12px; border-radius: 12px;
      font-size: .82rem; font-family: system-ui, sans-serif;
      max-width: 100%; word-break: break-word;
      ${isMe ? 'align-self: flex-end;' : ''}
    `;
    el.innerHTML = `<span style="color:#ffd580;font-weight:600">${isMe ? 'You' : displayName}:</span> ${msg.message}`;

    if (this.messages.length >= MAX_MESSAGES) {
      const old = this.messages.shift()!;
      clearTimeout(old.timer);
      old.el.remove();
    }

    this.logEl.appendChild(el);
    const timer = setTimeout(() => {
      el.style.transition = 'opacity 1s';
      el.style.opacity = '0';
      setTimeout(() => el.remove(), 1000);
    }, FADE_AFTER_MS);

    this.messages.push({ el, timer });
  }
}
```

- [ ] **Step 3: Create client/src/ui/Minimap.ts**

```typescript
export class Minimap {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private readonly SIZE = 120;
  private readonly SCALE = 8; // world units → minimap pixels

  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = this.SIZE;
    this.canvas.height = this.SIZE;
    this.canvas.style.cssText = `
      position: fixed; top: 16px; right: 16px; z-index: 50;
      border-radius: 50%; border: 2px solid #5a3a1a;
      background: rgba(10,6,8,.6);
    `;
    this.ctx = this.canvas.getContext('2d')!;
    document.getElementById('app')!.appendChild(this.canvas);
  }

  update(
    localPos: { x: number; z: number },
    remotePosMap: Map<string, { x: number; z: number }>,
  ): void {
    const { ctx, SIZE, SCALE } = this;
    const cx = SIZE / 2;
    const cy = SIZE / 2;

    ctx.clearRect(0, 0, SIZE, SIZE);

    // Asteroid circle
    ctx.beginPath();
    ctx.arc(cx, cy, cx - 4, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(181,101,42,0.25)';
    ctx.fill();

    // Remote players
    for (const pos of remotePosMap.values()) {
      const sx = cx + (pos.x / SCALE) * cx;
      const sy = cy + (pos.z / SCALE) * cy;
      ctx.beginPath();
      ctx.arc(sx, sy, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#ffd580';
      ctx.fill();
    }

    // Local player
    const lx = cx + (localPos.x / SCALE) * cx;
    const ly = cy + (localPos.z / SCALE) * cy;
    ctx.beginPath();
    ctx.arc(lx, ly, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();
  }
}
```

- [ ] **Step 4: Wire HUD, ChatBox, Minimap into main.ts**

Replace `client/src/main.ts` fully:

```typescript
import { SceneManager } from './scene/SceneManager.js';
import { World } from './scene/World.js';
import { LocalPlayer } from './entities/LocalPlayer.js';
import { RemotePlayer } from './entities/RemotePlayer.js';
import { NetworkManager } from './network/NetworkManager.js';
import { AboutZone } from './zones/AboutZone.js';
import { ResumeZone } from './zones/ResumeZone.js';
import { ProjectsZone } from './zones/ProjectsZone.js';
import { ContactZone } from './zones/ContactZone.js';
import { Telescope } from './scene/Telescope.js';
import { InteractionPrompt } from './ui/InteractionPrompt.js';
import { HUD } from './ui/HUD.js';
import { ChatBox } from './ui/ChatBox.js';
import { Minimap } from './ui/Minimap.js';
import type { PlayerState } from './types.js';

const SERVER_URL = import.meta.env.VITE_SERVER_URL ?? 'http://localhost:3001';
const container = document.getElementById('app')!;

const sm = new SceneManager(container);
const world = new World(sm.scene);
const prompt = new InteractionPrompt();
const hud = new HUD();
const minimap = new Minimap();

const zones = [
  { zone: new AboutZone(sm.scene), label: 'Press E to learn about me' },
  { zone: new ResumeZone(sm.scene), label: 'Press E to open resume' },
  { zone: new ProjectsZone(sm.scene), label: 'Press E to see projects' },
  { zone: new ContactZone(sm.scene), label: 'Press E to get in touch' },
];
const telescope = new Telescope(sm.scene);

let localPlayer: LocalPlayer | null = null;
let myDisplayName = '';
const remotePlayers = new Map<string, RemotePlayer>();
const remoteDisplayNames = new Map<string, string>();

const chat = new ChatBox((msg) => net.sendChat(msg));
const net = new NetworkManager(SERVER_URL);

function updateHUD(): void {
  hud.setCount(remotePlayers.size + (localPlayer ? 1 : 0));
}

net.onSnapshot = (players: PlayerState[]) => {
  for (const p of players) {
    if (p.id === net.myId) {
      myDisplayName = p.avatar.displayName;
      localPlayer = new LocalPlayer(sm.scene, p.avatar, (pos, rot) => {
        net.sendMove({ x: pos.x, y: pos.y, z: pos.z }, rot);
      });
    } else {
      remotePlayers.set(p.id, new RemotePlayer(sm.scene, p.id, p.avatar, p.position));
      remoteDisplayNames.set(p.id, p.avatar.displayName);
    }
  }
  updateHUD();
};

net.onPlayerJoin = (player: PlayerState) => {
  if (player.id !== net.myId) {
    remotePlayers.set(player.id, new RemotePlayer(sm.scene, player.id, player.avatar, player.position));
    remoteDisplayNames.set(player.id, player.avatar.displayName);
    updateHUD();
  }
};

net.onPlayerMove = (id, position, rotation) => {
  remotePlayers.get(id)?.setTarget(position, rotation);
};

net.onPlayerLeave = (id) => {
  remotePlayers.get(id)?.destroy(sm.scene);
  remotePlayers.delete(id);
  remoteDisplayNames.delete(id);
  updateHUD();
};

net.onChat = (msg) => {
  const name = msg.id === net.myId ? myDisplayName : (remoteDisplayNames.get(msg.id) ?? 'Unknown');
  chat.receive(msg, net.myId, name);
};

net.onWorldFull = (message) => {
  container.innerHTML = `<div style="color:#fff;display:flex;align-items:center;justify-content:center;height:100vh;font-size:1.4rem;">${message}</div>`;
};

sm.start((delta) => {
  world.update(delta);
  localPlayer?.update(delta, sm.camera, world.getSurfaceY());

  let inAnyZone = false;
  if (localPlayer) {
    for (const { zone, label } of zones) {
      if (zone.update(localPlayer.position, localPlayer.isInteractKeyPressed)) {
        prompt.show(label);
        inAnyZone = true;
      }
    }

    const { inRange, inScope } = telescope.update(localPlayer.position, localPlayer.isInteractKeyPressed);
    if (inScope) telescope.renderScope(delta);
    if (inRange && !inAnyZone) { prompt.show('Press E to look through telescope'); inAnyZone = true; }
  }
  if (!inAnyZone) prompt.hide();

  for (const rp of remotePlayers.values()) {
    rp.update(sm.camera, sm.renderer);
  }

  // Minimap
  if (localPlayer) {
    const remotePos = new Map(
      [...remotePlayers.entries()].map(([id, rp]) => [id, { x: rp.mesh.position.x, z: rp.mesh.position.z }])
    );
    minimap.update({ x: localPlayer.position.x, z: localPlayer.position.z }, remotePos);
  }
});
```

- [ ] **Step 5: Test full experience in browser**

```bash
# Terminal 1: cd server && npm run dev
# Terminal 2: cd client && npm run dev
```

Open two browser tabs. Expected:
- HUD shows player count (updates as tabs open/close)
- Press T to focus chat, type message, Enter sends — message appears in both tabs
- Minimap shows white dot (you) and yellow dots (others)
- All zone prompts and overlays work
- Telescope scope works

- [ ] **Step 6: Commit**

```bash
git add client/src/ui/ client/src/main.ts
git commit -m "feat: HUD player count, ChatBox, Minimap, full main loop"
```

---

## Phase 8 — Deployment Setup

### Task 21: vercel.json + render setup + README

**Files:**
- Create: `client/vercel.json`
- Create: `README.md`
- Modify: `STATUS.md`

- [ ] **Step 1: Create client/vercel.json**

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": null
}
```

- [ ] **Step 2: Create README.md**

```markdown
# Multiplayer 3D Portfolio

Real-time multiplayer 3D portfolio on a flying asteroid. Built with Three.js + Socket.IO.

## Local Development

\```bash
npm install          # install all workspace deps
npm run dev          # starts client (localhost:5173) + server (localhost:3001)
\```

## Environment Variables

**client/.env**
\```
VITE_SERVER_URL=http://localhost:3001
\```

**server/.env**
\```
PORT=3001
CLIENT_ORIGIN=http://localhost:5173
\```

## Deploy to Vercel (client)

1. Push repo to GitHub
2. Import project in Vercel — set root to `client/`
3. Build command: `npm run build`
4. Output dir: `dist`
5. Add env var: `VITE_SERVER_URL=https://your-app.onrender.com`

## Deploy to Render (server)

1. Create new Web Service in Render, connect repo
2. Root directory: `server`
3. Build command: `npm install && npm run build`
4. Start command: `node dist/index.js`
5. Add env var: `CLIENT_ORIGIN=https://your-app.vercel.app`

> **Note:** Render free tier spins down after 15 min of inactivity. First visitor may see a ~30s load. This is expected on the free tier.

## Adding Your Content

Edit `client/src/content.ts` — all portfolio text is in one file.

## Replacing Placeholder 3D Models

Drop GLTF/GLB files into `client/public/models/`. Good free sources:
- [kenney.nl](https://kenney.nl/assets)
- [poly.pizza](https://poly.pizza)
- [sketchfab.com](https://sketchfab.com) (filter Free + Downloadable)
```

- [ ] **Step 3: Update STATUS.md to reflect completion**

Replace STATUS.md:

```markdown
# Project Status

**Last updated:** 2026-04-05
**Current phase:** COMPLETE — all phases done, ready for deployment

## Completed
- [x] Phase 1: Monorepo scaffolding
- [x] Phase 2: Server networking (GameRoom, 15-player cap, all events)
- [x] Phase 3: Client networking (NetworkManager, socket routing)
- [x] Phase 4: 3D world + movement (SceneManager, World, LocalPlayer, RemotePlayer)
- [x] Phase 5: Portfolio zones + overlays (About/Resume/Projects/Contact)
- [x] Phase 6: Telescope easter egg (scope view, typing animation)
- [x] Phase 7: UI/HUD (player count, chat, minimap, interaction prompts)
- [x] Phase 8: Deployment setup (vercel.json, README, env vars)

## Immediate Next Steps (post-launch)
- Replace placeholder geometry with real GLTF models (see README)
- Fill in real content in client/src/content.ts
- Deploy: Vercel (client) + Render (server)

## Key Decisions (for context)
- Architecture: Component-based Three.js entities (Option A)
- Camera: Third-person follow cam
- Max players: 15
- Aesthetic: Warm earthy — orange/brown asteroid, soft blue Earth
- Portfolio zones: campfire (About), crate (Resume), workbench (Projects), radio (Contact)
- Telescope: animated scope view with low-poly character typing at laptop
- Free tier only: Vercel (client) + Render (server)
- 3D assets: downloaded free models (Kenney/Poly Pizza) + Blender MCP customization
- content.ts: single file for all portfolio text — edit this to go live
```

- [ ] **Step 4: Final test run**

```bash
npm run test   # all server + client tests pass
npm run dev    # both servers start, full experience works in browser
```

- [ ] **Step 5: Final commit**

```bash
git add client/vercel.json README.md STATUS.md
git commit -m "chore: deployment config, README, and STATUS.md"
```

---

## Self-Review Against Spec

| Spec Requirement | Covered By |
|---|---|
| Vite + Three.js + TypeScript client | Task 3 |
| Node.js + Express + Socket.IO server | Task 5 |
| npm workspaces monorepo | Task 1 |
| Asteroid world with Earth background | Task 10 |
| WASD + mouse look movement | Task 11 |
| Third-person follow cam | Task 11 |
| Unique random avatars (color/shape) | Task 6 (server assigns), Tasks 11-12 (rendered) |
| Remote players visible + smooth lerp | Task 12 |
| Portfolio zones (campfire/crate/workbench/radio) | Tasks 17-18 |
| About/Resume/Projects/Contact overlays | Task 16 |
| Telescope easter egg + looping animation | Task 19 |
| Player count HUD | Task 20 |
| Chat box | Task 20 |
| Minimap | Task 20 |
| Interaction prompt | Task 18 |
| 15-player cap + world:full message | Task 6 |
| In-memory state, no database | Task 6 |
| player:join/move/chat/leave events | Tasks 6-7 |
| CORS configured | Task 5 |
| Environment variables | Tasks 2-3, 21 |
| content.ts single file for portfolio data | Task 14 |
| Vercel deploy config | Task 21 |
| Render deploy instructions | Task 21 |
| npm run dev starts both | Task 1 |
| STATUS.md session tracker | Task 1, Task 21 |
