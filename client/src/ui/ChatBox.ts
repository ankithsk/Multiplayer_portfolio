import type { ChatMessage } from '../types.js';

const MAX_MESSAGES = 5;
const FADE_AFTER_MS = 10_000;

export class ChatBox {
  private logEl: HTMLElement;
  private inputEl: HTMLInputElement;
  private onSend: (message: string) => void;
  private messages: Array<{ el: HTMLElement; timer: ReturnType<typeof setTimeout> }> = [];

  constructor(onSend: (message: string) => void) {
    this.onSend = onSend;

    this.logEl = document.createElement('div');
    this.logEl.style.cssText = `
      position: fixed; bottom: 56px; left: 50%; transform: translateX(-50%);
      width: min(460px, 90vw); z-index: 50; pointer-events: none;
      display: flex; flex-direction: column; gap: 4px;
    `;

    this.inputEl = document.createElement('input');
    this.inputEl.type = 'text';
    this.inputEl.placeholder = 'Press T to chat…';
    this.inputEl.maxLength = 200;
    this.inputEl.style.cssText = `
      position: fixed; bottom: 16px; left: 50%; transform: translateX(-50%);
      width: min(460px, 90vw); z-index: 50;
      background: rgba(10,6,8,.75); border: 1px solid #5a3a1a;
      color: #f0dfc0; padding: 8px 14px; border-radius: 20px;
      font-size: .85rem; font-family: system-ui, sans-serif; outline: none;
    `;

    document.getElementById('app')!.appendChild(this.logEl);
    document.getElementById('app')!.appendChild(this.inputEl);

    window.addEventListener('keydown', (e) => {
      if (e.code === 'KeyT' && document.activeElement !== this.inputEl) {
        e.preventDefault();
        this.inputEl.focus();
      }
      if (e.code === 'Escape') this.inputEl.blur();
    });

    this.inputEl.addEventListener('keydown', (e) => {
      if (e.code === 'Enter') {
        const msg = this.inputEl.value.trim();
        if (msg) { this.onSend(msg); this.inputEl.value = ''; }
        this.inputEl.blur();
        e.stopPropagation();
      }
    });
  }

  receive(msg: ChatMessage, myId: string, displayName: string): void {
    const isMe = msg.id === myId;
    const el = document.createElement('div');
    el.style.cssText = `
      background: rgba(10,6,8,.7); border: 1px solid #3a2510;
      color: #f0dfc0; padding: 5px 12px; border-radius: 12px;
      font-size: .82rem; font-family: system-ui, sans-serif;
      max-width: 100%; word-break: break-word;
      ${isMe ? 'align-self: flex-end;' : ''}
    `;
    const sender = document.createElement('span');
    sender.style.cssText = 'color:#ffd580;font-weight:600';
    sender.textContent = `${isMe ? 'You' : displayName}:`;
    const text = document.createTextNode(` ${msg.message}`);
    el.appendChild(sender);
    el.appendChild(text);

    if (this.messages.length >= MAX_MESSAGES) {
      const old = this.messages.shift()!;
      clearTimeout(old.timer);
      old.el.remove();
    }

    this.logEl.appendChild(el);
    const timer = setTimeout(() => {
      el.style.transition = 'opacity 1s';
      el.style.opacity = '0';
      setTimeout(() => el.remove(), 1000);
    }, FADE_AFTER_MS);

    this.messages.push({ el, timer });
  }
}
