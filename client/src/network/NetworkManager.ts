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
