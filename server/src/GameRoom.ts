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

    socket.on('disconnect', () => {
      players.delete(socket.id);
      io.emit('player:leave', { id: socket.id });
    });
  });
}
