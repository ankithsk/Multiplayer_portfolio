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

    // Broadcast new arrival to everyone else
    socket.broadcast.emit('player:join', player);

    // Defer snapshot by 100ms so the client-side 'connect' handler finishes
    // and registers its 'player:snapshot' listener before the event arrives.
    // (On Windows, setTimeout(0) fires before the remote client processes its
    //  connect event, so a small delay is required.)
    setTimeout(() => {
      socket.emit('player:snapshot', { players: Array.from(players.values()) });
    }, 100);

    socket.on('disconnect', () => {
      players.delete(socket.id);
      io.emit('player:leave', { id: socket.id });
    });
  });
}
