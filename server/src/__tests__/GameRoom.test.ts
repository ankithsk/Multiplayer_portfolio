import { createServer } from 'http';
import { Server } from 'socket.io';
import { io as ioc, Socket as ClientSocket } from 'socket.io-client';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { registerGameRoom } from '../GameRoom.js';
import type { PlayerState, Vector3Like } from '../types.js';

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

  it('rejects the 16th connection with world:full', async () => {
    // Connect 15 clients (max)
    const clients: ClientSocket[] = [];
    for (let i = 0; i < 15; i++) {
      clients.push(await connectClient(port));
    }
    // 16th client — register listener before connecting to catch world:full
    const { socket: extra, eventData: fullPromise } = await connectClientWithListener<{ message: string }>(
      port,
      'world:full',
    );
    const full = await fullPromise;
    expect(full.message).toContain('full');
    clients.forEach(c => c.disconnect());
    extra.disconnect();
  });
});
