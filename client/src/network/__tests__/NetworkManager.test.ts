import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { PlayerState, ChatMessage, Vector3Like } from '../../types.js';

// Mock socket.io-client module
const mockEmitted: Array<{ event: string; data: unknown }> = [];
const mockHandlers: Record<string, ((...args: unknown[]) => void)[]> = {};

const mockSocket = {
  id: 'mock-id',
  on: vi.fn((event: string, cb: (...args: unknown[]) => void) => {
    mockHandlers[event] = mockHandlers[event] ?? [];
    mockHandlers[event].push(cb);
  }),
  emit: vi.fn((event: string, data: unknown) => {
    mockEmitted.push({ event, data });
  }),
  disconnect: vi.fn(),
};

vi.mock('socket.io-client', () => ({
  io: vi.fn(() => mockSocket),
}));

// Import AFTER mock is set up
const { NetworkManager } = await import('../NetworkManager.js');

describe('NetworkManager', () => {
  beforeEach(() => {
    mockEmitted.length = 0;
    Object.keys(mockHandlers).forEach(k => delete mockHandlers[k]);
    vi.clearAllMocks();
    // Re-register handlers (vi.clearAllMocks clears them)
    mockSocket.on.mockImplementation((event: string, cb: (...args: unknown[]) => void) => {
      mockHandlers[event] = mockHandlers[event] ?? [];
      mockHandlers[event].push(cb);
    });
    mockSocket.emit.mockImplementation((event: string, data: unknown) => {
      mockEmitted.push({ event, data });
    });
  });

  function trigger(event: string, ...args: unknown[]): void {
    mockHandlers[event]?.forEach(cb => cb(...args));
  }

  it('calls onSnapshot with players when player:snapshot fires', () => {
    const nm = new NetworkManager('http://localhost:3001');
    const received: PlayerState[][] = [];
    nm.onSnapshot = (players) => received.push(players);

    const fakePlayer: PlayerState = {
      id: 'abc',
      avatar: { hue: 0, shapeVariant: 1, displayName: 'CosmicComet' },
      position: { x: 0, y: 1.2, z: 0 },
      rotation: 0,
    };
    trigger('player:snapshot', { players: [fakePlayer] });

    expect(received).toHaveLength(1);
    expect(received[0][0].id).toBe('abc');
  });

  it('calls onPlayerJoin when player:join fires', () => {
    const nm = new NetworkManager('http://localhost:3001');
    const joined: PlayerState[] = [];
    nm.onPlayerJoin = (p) => joined.push(p);

    const fakePlayer: PlayerState = {
      id: 'xyz',
      avatar: { hue: 20, shapeVariant: 2, displayName: 'StellarComet' },
      position: { x: 1, y: 1.2, z: 1 },
      rotation: 0,
    };
    trigger('player:join', fakePlayer);

    expect(joined).toHaveLength(1);
    expect(joined[0].id).toBe('xyz');
  });

  it('calls onPlayerMove when player:move fires', () => {
    const nm = new NetworkManager('http://localhost:3001');
    const moves: Array<{ id: string; pos: Vector3Like; rot: number }> = [];
    nm.onPlayerMove = (id, pos, rot) => moves.push({ id, pos, rot });

    trigger('player:move', { id: 'abc', position: { x: 1, y: 1.2, z: 2 }, rotation: 0.5 });

    expect(moves).toHaveLength(1);
    expect(moves[0].id).toBe('abc');
    expect(moves[0].pos).toEqual({ x: 1, y: 1.2, z: 2 });
    expect(moves[0].rot).toBe(0.5);
  });

  it('calls onPlayerLeave when player:leave fires', () => {
    const nm = new NetworkManager('http://localhost:3001');
    const left: string[] = [];
    nm.onPlayerLeave = (id) => left.push(id);

    trigger('player:leave', { id: 'abc' });

    expect(left).toHaveLength(1);
    expect(left[0]).toBe('abc');
  });

  it('calls onChat when player:chat fires', () => {
    const nm = new NetworkManager('http://localhost:3001');
    const chats: ChatMessage[] = [];
    nm.onChat = (msg) => chats.push(msg);

    const msg: ChatMessage = { id: 'abc', message: 'hello', timestamp: 12345 };
    trigger('player:chat', msg);

    expect(chats).toHaveLength(1);
    expect(chats[0].message).toBe('hello');
  });

  it('emits player:move when sendMove is called', () => {
    const nm = new NetworkManager('http://localhost:3001');
    nm.sendMove({ x: 1, y: 1.2, z: 2 }, 0.3);

    const event = mockEmitted.find(e => e.event === 'player:move');
    expect(event).toBeDefined();
    expect((event!.data as { position: Vector3Like }).position).toEqual({ x: 1, y: 1.2, z: 2 });
    expect((event!.data as { rotation: number }).rotation).toBe(0.3);
  });

  it('emits player:chat when sendChat is called', () => {
    const nm = new NetworkManager('http://localhost:3001');
    nm.sendChat('hello world');

    const event = mockEmitted.find(e => e.event === 'player:chat');
    expect(event).toBeDefined();
    expect((event!.data as { message: string }).message).toBe('hello world');
  });
});
