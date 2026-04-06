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

/** Connect and wait for connect event */
function connectClient(port: number): Promise<ClientSocket> {
  return new Promise((resolve) => {
    const socket = ioc(`http://localhost:${port}`, { autoConnect: false });
    socket.connect();
    socket.on('connect', () => resolve(socket));
  });
}

/** Create socket and register listener BEFORE connecting — prevents snapshot race */
function connectClientWithListener<T>(
  port: number,
  event: string,
): Promise<{ socket: ClientSocket; eventData: Promise<T> }> {
  const socket = ioc(`http://localhost:${port}`, { autoConnect: false });
  const eventData = new Promise<T>((resolve) => {
    socket.on(event, resolve);
  });
  socket.connect();
  return Promise.resolve({ socket, eventData });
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
    const { socket: client, eventData } = await connectClientWithListener<{ players: PlayerState[] }>(
      port,
      'player:snapshot',
    );
    const snapshot = await eventData;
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
