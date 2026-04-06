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
  res.json({ status: 'ok' });
});

registerGameRoom(io);

httpServer.listen(PORT, () => {
  console.log(`[server] running on port ${PORT}, accepting from ${CLIENT_ORIGIN}`);
});
