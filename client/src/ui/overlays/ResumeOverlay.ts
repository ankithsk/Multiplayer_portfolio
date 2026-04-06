import { Overlay, overlayCard } from './Overlay.js';
import { RESUME } from '../../content.js';

export class ResumeOverlay extends Overlay {
  constructor() { super('overlay-resume'); }

  protected render(): string {
    const experience = RESUME.experience.map(e => `
      <div style="margin-bottom:20px">
        <strong>${e.role}</strong> — ${e.company}
        <span style="color:#b89060;float:right;font-size:.85rem">${e.period}</span>
        <ul style="margin:6px 0 0 20px;color:#c8a87a">
          ${e.bullets.map(b => `<li>${b}</li>`).join('')}
        </ul>
      </div>`).join('');

    const education = RESUME.education.map(e =>
      `<div>${e.degree} — ${e.school} <span style="color:#b89060">(${e.year})</span></div>`
    ).join('');

    const skills = RESUME.skills.map(s =>
      `<span style="background:#2a1a08;border:1px solid #5a3a1a;border-radius:6px;padding:4px 10px;font-size:.85rem">${s}</span>`
    ).join(' ');

    return overlayCard(`
      <h2 style="color:#ffd580;margin:0 0 24px">Resume</h2>
      <h4 style="color:#b89060;margin:0 0 12px;text-transform:uppercase;letter-spacing:.08em">Experience</h4>
      ${experience}
      <h4 style="color:#b89060;margin:16px 0 12px;text-transform:uppercase;letter-spacing:.08em">Education</h4>
      ${education}
      <h4 style="color:#b89060;margin:16px 0 12px;text-transform:uppercase;letter-spacing:.08em">Skills</h4>
      <div style="display:flex;flex-wrap:wrap;gap:8px">${skills}</div>
    `);
  }
}
