import { Overlay, overlayCard } from './Overlay.js';
import { PROJECTS } from '../../content.js';

export class ProjectsOverlay extends Overlay {
  constructor() { super('overlay-projects'); }

  protected render(): string {
    const cards = PROJECTS.map(p => {
      const links = [
        p.github ? `<a href="${p.github}" target="_blank" style="color:#ffd580">GitHub ↗</a>` : '',
        p.live ? `<a href="${p.live}" target="_blank" style="color:#ffd580">Live ↗</a>` : '',
      ].filter(Boolean).join(' · ');
      const tech = p.tech.map(t =>
        `<span style="background:#2a1a08;border:1px solid #5a3a1a;border-radius:4px;padding:2px 8px;font-size:.8rem">${t}</span>`
      ).join(' ');
      return `
        <div style="background:#120c04;border:1px solid #3a2510;border-radius:8px;padding:20px;margin-bottom:16px">
          <h3 style="margin:0 0 6px;color:#ffd580">${p.title}</h3>
          <p style="margin:0 0 10px;color:#c8a87a;font-size:.9rem">${p.description}</p>
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px">${tech}</div>
          ${links ? `<div style="font-size:.85rem">${links}</div>` : ''}
        </div>`;
    }).join('');

    return overlayCard(`
      <h2 style="color:#ffd580;margin:0 0 24px">Projects</h2>
      ${cards}
    `);
  }
}
