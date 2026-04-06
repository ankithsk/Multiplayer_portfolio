# Multiplayer 3D Portfolio

Real-time multiplayer 3D portfolio on a flying asteroid. Built with Three.js + Socket.IO.

## Local Development

```bash
npm install          # install all workspace deps
npm run dev          # starts client (localhost:5173) + server (localhost:3001)
```

## Environment Variables

**client/.env**
```
VITE_SERVER_URL=http://localhost:3001
```

**server/.env**
```
PORT=3001
CLIENT_ORIGIN=http://localhost:5173
```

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
