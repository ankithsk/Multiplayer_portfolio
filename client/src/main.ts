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
  const div = document.createElement('div');
  div.style.cssText = 'color:#fff;display:flex;align-items:center;justify-content:center;height:100vh;font-size:1.4rem;';
  div.textContent = message;
  container.replaceChildren(div);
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
