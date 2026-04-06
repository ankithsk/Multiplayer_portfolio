import { Overlay, overlayCard } from './Overlay.js';
import { ABOUT } from '../../content.js';

export class AboutOverlay extends Overlay {
  constructor() { super('overlay-about'); }

  protected render(): string {
    return overlayCard(`
      <h2 style="color:#ffd580;margin:0 0 8px">About Me</h2>
      ${ABOUT.photoUrl ? `<img src="${ABOUT.photoUrl}" style="width:80px;height:80px;border-radius:50%;object-fit:cover;margin-bottom:16px">` : ''}
      <h3 style="margin:0 0 4px;font-size:1.4rem">${ABOUT.name}</h3>
      <p style="color:#b89060;margin:0 0 20px;font-size:.95rem">${ABOUT.title}</p>
      <p style="white-space:pre-line">${ABOUT.bio}</p>
    `);
  }
}
