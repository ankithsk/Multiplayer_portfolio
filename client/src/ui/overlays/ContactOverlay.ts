import { Overlay, overlayCard } from './Overlay.js';
import { CONTACT } from '../../content.js';

export class ContactOverlay extends Overlay {
  constructor() { super('overlay-contact'); }

  protected render(): string {
    const links = [
      { label: 'Email', href: `mailto:${CONTACT.email}`, display: CONTACT.email },
      { label: 'LinkedIn', href: CONTACT.linkedin, display: 'linkedin.com/in/…' },
      { label: 'GitHub', href: CONTACT.github, display: CONTACT.github.replace('https://', '') },
    ].map(l => `
      <div style="margin-bottom:16px">
        <span style="color:#b89060;display:inline-block;width:80px">${l.label}</span>
        <a href="${l.href}" target="_blank" style="color:#ffd580;text-decoration:none">${l.display} ↗</a>
      </div>`
    ).join('');

    return overlayCard(`
      <h2 style="color:#ffd580;margin:0 0 8px">Contact</h2>
      <p style="color:#b89060;margin:0 0 28px">I'd love to hear from you.</p>
      ${links}
    `);
  }
}
