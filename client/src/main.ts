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
