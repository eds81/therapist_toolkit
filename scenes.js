/* =============================================
   SCENES — small animated illustrations for Navigating Schools and Therapist
   Self-Care, drawn with the same therapist and client characters
   (characters.js) and the same style as the Treatment Roadmap's phase scenes.
   Purely decorative: every scene is aria-hidden.
   ============================================= */

// A simple school building: roof, flag, windows and a door. (x, y) = the
// middle of its base.
function sceneSchool(x, y, s) {
  s = s || 1;
  return `
  <g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="0" cy="0" rx="62" ry="5" fill="#00000010"/>
    <rect x="-54" y="-70" width="108" height="70" rx="4" fill="#FFFFFF" stroke="#E3DCCB" stroke-width="2"/>
    <path d="M-62 -68 L0 -104 L62 -68 Z" fill="${ORIENT_TEAL}"/>
    <circle cx="0" cy="-80" r="9" fill="#FFFFFF"/><path d="M0 -86 v6 l4 3" stroke="${ORIENT_TEAL_DARK}" stroke-width="2" fill="none" stroke-linecap="round"/>
    <line x1="0" y1="-104" x2="0" y2="-128" stroke="#6E6656" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M0 -128 L20 -122 L0 -115 Z" fill="${ORIENT_GREEN}">
      <animateTransform attributeName="transform" type="skewY" values="0; -5; 0; 5; 0" dur="2.6s" repeatCount="indefinite"/>
    </path>
    ${[-38, -14, 14, 38].map(wx => `<rect x="${wx - 7}" y="-56" width="14" height="14" rx="2" fill="#DDF0F3"/>`).join('')}
    <rect x="-11" y="-30" width="22" height="30" rx="3" fill="#F5C842"/>
  </g>`;
}

// A bubble that pops in and out on a 6s loop (same timing style as the
// client's speech bubble). icon: one of ORIENT_BUBBLE_ICONS.
function scenePop(x, y, icon, at) {
  const a = at === undefined ? 0.2 : at;
  const t = [0, a, a + 0.08, a + 0.12, 0.85, 0.92, 1].map(v => +Math.min(v, 1).toFixed(2)).join('; ');
  return `
  <g transform="translate(${x} ${y})">
    <g>
      <animateTransform attributeName="transform" type="scale" values="0; 0; 1.1; 1; 1; 0; 0" keyTimes="${t}" dur="6s" repeatCount="indefinite"/>
      <circle r="15" fill="#FFFFFF" stroke="#D9D1BF" stroke-width="1.5"/>
      ${ORIENT_BUBBLE_ICONS[icon] || ''}
    </g>
  </g>`;
}

// A check that draws itself on a 6s loop, starting at `at` (0–1).
function sceneCheck(x, y, at, color) {
  return `<path d="M${x} ${y} l5 5 l9 -10" stroke="${color || ORIENT_GREEN}" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="22 60" stroke-dashoffset="24">
    <animate attributeName="stroke-dashoffset" values="24; 24; 0; 0; 24" keyTimes="0; ${at.toFixed(2)}; ${(at + 0.08).toFixed(2)}; .92; 1" dur="6s" repeatCount="indefinite"/>
  </path>`;
}

// A small heart that floats up and fades, on a loop.
function sceneHeart(x, y, delay) {
  return `
  <g transform="translate(${x} ${y})">
    <g opacity="0">
      <animateTransform attributeName="transform" type="translate" values="0 0; 0 -46" dur="4s" begin="${delay}s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0; 1; 1; 0" keyTimes="0; .15; .6; 1" dur="4s" begin="${delay}s" repeatCount="indefinite"/>
      <path d="M0 4 C-9 -2 -8 -9 -3.5 -9 C-1.5 -9 0 -7.5 0 -6 C0 -7.5 1.5 -9 3.5 -9 C8 -9 9 -2 0 4 Z" fill="#E58F8F"/>
    </g>
  </g>`;
}

// ── Navigating Schools: one scene per tip ──
const SCHOOL_SCENES = [
  // Tip 1 — find and connect with a school partner: the therapist waves; the
  // school answers back
  `<svg viewBox="0 0 300 210" class="scene-svg" aria-hidden="true">
    ${sceneSchool(200, 198, 0.95)}
    ${scenePop(232, 60, 'talk', 0.35)}
    ${orientTherapist(78, 200, [26, -40], '0 0 0; -24 0 0; 0 0 0')}
  </svg>`,
  // Tip 2 — the interview guide: questions on a clipboard check off one by one
  `<svg viewBox="0 0 300 210" class="scene-svg" aria-hidden="true">
    <g transform="translate(196 104)">
      <rect x="-50" y="-66" width="100" height="132" rx="10" fill="#FFFFFF" stroke="${ORIENT_TEAL}" stroke-width="3"/>
      <rect x="-20" y="-74" width="40" height="16" rx="5" fill="${ORIENT_TEAL}"/>
      ${[0, 1, 2, 3].map(i => `
        <text x="-36" y="${-34 + i * 26}" font-size="13" font-weight="900" fill="${ORIENT_TEAL_DARK}" font-family="Nunito, sans-serif">?</text>
        <rect x="-22" y="${-43 + i * 26}" width="52" height="7" rx="3.5" fill="#E3DCCB"/>
        ${sceneCheck(-40, -40 + i * 26, 0.18 + i * 0.16)}`).join('')}
    </g>
    ${orientTherapist(70, 200, [40, -20], '0 0 0; -8 0 0; 0 0 0')}
  </svg>`,
  // Tip 3 — who does what: Rise, the school and the therapist pop up around the client
  `<svg viewBox="0 0 300 210" class="scene-svg" aria-hidden="true">
    ${[[60, 70, ORIENT_TEAL, 'heart'], [150, 36, '#E8762A', 'school'], [240, 70, ORIENT_GREEN, 'person']].map(([x, y, c, kind], i) => {
      const a = 0.12 + i * 0.16;
      const t = [0, a, a + 0.08, a + 0.12, 0.88, 0.94, 1].map(v => +v.toFixed(2)).join('; ');
      const glyph = kind === 'heart'
        ? `<path d="M0 6 C-12 -2 -11 -12 -4.5 -12 C-2 -12 0 -10 0 -8 C0 -10 2 -12 4.5 -12 C11 -12 12 -2 0 6 Z" fill="${c}"/>`
        : kind === 'school'
          ? `<path d="M-11 6 V-4 L0 -11 L11 -4 V6 Z" fill="${c}"/><rect x="-3" y="-1" width="6" height="7" fill="#FFFFFF"/>`
          : `<circle cy="-6" r="5" fill="${c}"/><path d="M-9 7 C-9 -1 9 -1 9 7 Z" fill="${c}"/>`;
      return `<g transform="translate(${x} ${y})"><g>
        <animateTransform attributeName="transform" type="scale" values="0; 0; 1.12; 1; 1; 0; 0" keyTimes="${t}" dur="6s" repeatCount="indefinite"/>
        <circle r="22" fill="#FFFFFF" stroke="${c}" stroke-width="3"/>${glyph}
      </g></g>`;
    }).join('')}
    <path d="M78 88 Q110 120 138 132 M150 60 V112 M222 88 Q190 120 162 132" stroke="#D9D1BF" stroke-width="2.5" fill="none" stroke-dasharray="4 6"/>
    ${orientClient(150, 204, 'idea', 0.62)}
  </svg>`,
  // Tip 4 — a release of information: the form gets signed
  `<svg viewBox="0 0 300 210" class="scene-svg" aria-hidden="true">
    <g transform="translate(196 104)">
      <rect x="-48" y="-68" width="96" height="128" rx="8" fill="#FFFFFF" stroke="#E3DCCB" stroke-width="2.5"/>
      <rect x="-34" y="-52" width="44" height="8" rx="4" fill="${ORIENT_TEAL}"/>
      ${[0, 1, 2, 3].map(i => `<rect x="-34" y="${-34 + i * 14}" width="${68 - (i % 2) * 18}" height="6" rx="3" fill="#E3DCCB"/>`).join('')}
      <line x1="-34" y1="40" x2="34" y2="40" stroke="#9A9384" stroke-width="2"/>
      <path d="M-30 36 c6 -10 10 -10 12 0 c2 8 6 8 10 -2 c3 -8 6 -6 8 0 c2 6 6 4 10 -2" stroke="${ORIENT_TEAL_DARK}" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-dasharray="80 120" stroke-dashoffset="80">
        <animate attributeName="stroke-dashoffset" values="80; 80; 0; 0; 80" keyTimes="0; .2; .55; .9; 1" dur="6s" repeatCount="indefinite"/>
      </path>
      <g>
        <animateTransform attributeName="transform" type="translate" values="-30 26; -30 26; 26 22; 26 22; -30 26" keyTimes="0; .2; .55; .9; 1" dur="6s" repeatCount="indefinite"/>
        <path d="M0 0 L18 -26 L24 -22 L6 4 Z" fill="#F5C842" stroke="#B7950B" stroke-width="1"/><path d="M0 0 L6 4 L-1 6 Z" fill="#3E4B57"/>
      </g>
    </g>
    ${sceneCheck(232, 42, 0.6, ORIENT_GREEN)}
    ${orientTherapist(70, 200, [40, -24], '0 0 0; -8 0 0; 0 0 0')}
  </svg>`,
  // Tip 5 — back to school after a crisis: the client walks back to school,
  // the therapist cheers them on
  `<svg viewBox="0 0 300 210" class="scene-svg" aria-hidden="true">
    <path d="M70 198 C140 186 190 200 238 192" stroke="#E3DCCB" stroke-width="10" fill="none" stroke-linecap="round"/>
    <path d="M70 198 C140 186 190 200 238 192" stroke="#FFFFFF" stroke-width="2" fill="none" stroke-linecap="round" stroke-dasharray="6 9"/>
    ${sceneSchool(250, 192, 0.7)}
    <g>
      <animateTransform attributeName="transform" type="translate" values="0 0; 0 0; 70 -4; 70 -4; 70 -4" keyTimes="0; .1; .7; .9; 1" dur="6s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="1; 1; 1; 0; 0; 1" keyTimes="0; .1; .82; .9; .97; 1" dur="6s" repeatCount="indefinite"/>
      ${orientClient(130, 200, 'star', 0.42)}
    </g>
    ${orientTherapist(50, 202, [26, -40], '0 0 0; -22 0 0; 0 0 0')}
  </svg>`
].map(orientEase);

// ── Therapist Self-Care ──
const SELFCARE_SCENES = {
  // Wall of Wins: notes pop onto a little board, one after another
  wins: `<svg viewBox="0 0 300 150" class="scene-svg" aria-hidden="true">
    <rect x="94" y="14" width="190" height="122" rx="10" fill="#C7AE7F"/>
    <rect x="100" y="20" width="178" height="110" rx="7" fill="#D4BE92"/>
    ${[[134, 52, '#FBEBA9', -4], [190, 64, '#D7EEF2', 3], [246, 50, '#DCEFD7', -2], [162, 104, '#FBDDD6', 2]].map(([x, y, c, r], i) => {
      const a = 0.1 + i * 0.15;
      const t = [0, a, a + 0.08, a + 0.12, 0.88, 0.94, 1].map(v => +v.toFixed(2)).join('; ');
      return `<g transform="translate(${x} ${y}) rotate(${r})"><g>
        <animateTransform attributeName="transform" type="scale" values="0; 0; 1.12; 1; 1; 0; 0" keyTimes="${t}" dur="6s" repeatCount="indefinite"/>
        <rect x="-22" y="-20" width="44" height="40" rx="2" fill="${c}"/>
        <rect x="-15" y="-8" width="30" height="4" rx="2" fill="#00000018"/><rect x="-15" y="0" width="22" height="4" rx="2" fill="#00000018"/>
        <circle cy="-17" r="3.2" fill="#C0392B"/>
      </g></g>`;
    }).join('')}
    ${orientTherapist(50, 146, [30, -38], '0 0 0; -22 0 0; 0 0 0')}
  </svg>`
};
SELFCARE_SCENES.wins = orientEase(SELFCARE_SCENES.wins);

// ── Therapist Self-Care: a small scene atop each Overview tile ──
const SELFCARE_TILE_SCENES = [
  // Self-Care Tip Sheets: two sheets; the lines write in and a lightbulb lights up
  `<svg viewBox="0 0 240 110" class="scene-svg" aria-hidden="true">
    <rect x="76" y="20" width="70" height="80" rx="6" fill="#FFFFFF" stroke="#E3DCCB" stroke-width="2" transform="rotate(-6 111 60)"/>
    <g transform="rotate(4 128 58)">
      <rect x="92" y="16" width="72" height="82" rx="6" fill="#FFFFFF" stroke="${ORIENT_TEAL}" stroke-width="2.5"/>
      ${[0, 1, 2, 3].map(i => `<rect x="102" y="${32 + i * 14}" width="${52 - (i % 2) * 14}" height="6" rx="3" fill="#E3DCCB">
        <animate attributeName="width" values="0; 0; ${52 - (i % 2) * 14}; ${52 - (i % 2) * 14}; 0" keyTimes="0; ${(0.1 + i * 0.12).toFixed(2)}; ${(0.2 + i * 0.12).toFixed(2)}; .9; 1" dur="6s" repeatCount="indefinite"/>
      </rect>`).join('')}
    </g>
    <g transform="translate(178 30)">
      <circle r="16" fill="#F5C842" opacity=".25"><animate attributeName="r" values="12; 20; 12" dur="2.4s" repeatCount="indefinite"/></circle>
      <circle cy="-2" r="9" fill="#F5C842"/><rect x="-4" y="6" width="8" height="6" rx="2" fill="#9A9384"/>
    </g>
  </svg>`,
  // Therapist Stories: a video card with a pulsing play button; speech bubbles take turns
  `<svg viewBox="0 0 240 110" class="scene-svg" aria-hidden="true">
    <rect x="66" y="18" width="108" height="74" rx="10" fill="#FFFFFF" stroke="#E3DCCB" stroke-width="2"/>
    <rect x="74" y="26" width="92" height="46" rx="6" fill="#DDF0F3"/>
    <g transform="translate(120 49)">
      <circle r="14" fill="${ORIENT_TEAL}"><animate attributeName="r" values="13; 16; 13" dur="2s" repeatCount="indefinite"/></circle>
      <path d="M-4 -7 L8 0 L-4 7 Z" fill="#FFFFFF"/>
    </g>
    <rect x="76" y="78" width="56" height="5" rx="2.5" fill="#E3DCCB"/>
    ${scenePop(44, 40, 'talk', 0.15)}
    ${scenePop(198, 70, 'star', 0.5)}
  </svg>`,
  // Pre-Session Mindfulness: a breathing circle grows and shrinks
  `<svg viewBox="0 0 240 110" class="scene-svg" aria-hidden="true">
    <g transform="translate(120 56)">
      <circle r="46" fill="#E6F0F1"/>
      <circle r="30" fill="#BFE0E6"><animate attributeName="r" values="20; 42; 42; 20; 20" keyTimes="0; .4; .55; .95; 1" dur="8s" repeatCount="indefinite"/></circle>
      <circle r="15" fill="#FFFFFF"/>
      <text y="3.5" text-anchor="middle" font-size="8.5" font-weight="900" fill="${ORIENT_TEAL_DARK}" font-family="Nunito, sans-serif">BREATHE</text>
    </g>
    ${sceneHeart(58, 80, 0)}${sceneHeart(186, 78, 1.6)}
  </svg>`,
  // Schedule a Consultation: a calendar; a check lands on the day; a chat bubble pops
  `<svg viewBox="0 0 240 110" class="scene-svg" aria-hidden="true">
    <rect x="78" y="18" width="84" height="80" rx="8" fill="#FFFFFF" stroke="${ORIENT_TEAL}" stroke-width="2.5"/>
    <rect x="78" y="18" width="84" height="18" rx="8" fill="${ORIENT_TEAL}"/><rect x="78" y="28" width="84" height="8" fill="${ORIENT_TEAL}"/>
    <rect x="96" y="12" width="5" height="12" rx="2.5" fill="#3E4B57"/><rect x="139" y="12" width="5" height="12" rx="2.5" fill="#3E4B57"/>
    ${[0, 1, 2].map(r => [0, 1, 2, 3].map(c => `<rect x="${88 + c * 17}" y="${44 + r * 16}" width="11" height="9" rx="2" fill="${r === 1 && c === 2 ? '#DFF0DA' : '#EEE9DE'}"/>`).join('')).join('')}
    ${sceneCheck(119, 64, 0.3, ORIENT_GREEN)}
    ${scenePop(186, 34, 'talk', 0.55)}
  </svg>`
].map(orientEase);
