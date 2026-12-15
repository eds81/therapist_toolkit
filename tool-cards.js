/* =============================================
   TOOL CARDS — the "What's inside" cards, shared by the home page
   ("Eight tools, one goal") and About ("What Does This Toolkit Include?")
   so the two always match: a preview sketch of each tool, its tagline and
   "Use it" line on hover, its name and an arrow.
   ============================================= */

// Its own icon helper: the previews are built as this file loads, before the
// page's script (which has its own icon()) runs.
function tcIcon(id, extraClass) {
  return `<svg class="icon${extraClass ? ' ' + extraClass : ''}"><use href="#${id}"/></svg>`;
}

// ── Tool previews for "What's inside" ─────────
// Simplified sketches of each tool's real screen, so the card shows what the
// tool looks like. Purely decorative (the card text says what it does).
const TOOL_PREVIEWS = {
  // The three phases side by side, in their roadmap colors
  roadmap: `
    <div class="pv-roadmap">
      ${['Assess &amp; Understand', 'Train &amp; Teach Skills', 'Consolidate &amp; Next Steps'].map((t, i) => `
        <div class="pv-phase pv-phase-${i + 1}">
          <span class="pv-phase-num">${i + 1}</span>
          <span class="pv-phase-title">${t}</span>
          <span class="pv-bar"></span><span class="pv-bar pv-bar-short"></span>
        </div>`).join('')}
    </div>`,
  planner: `
    <svg viewBox="0 0 240 130" class="pv-svg">
      <circle cx="120" cy="65" r="56" class="pv-ring"/><circle cx="120" cy="65" r="42" class="pv-ring"/>
      <circle cx="120" cy="65" r="28" class="pv-ring"/><circle cx="120" cy="65" r="14" class="pv-ring pv-ring-core"/>
      <line x1="58" y1="30" x2="80" y2="40" class="pv-line pv-risk-line"/><line x1="58" y1="72" x2="94" y2="68" class="pv-line pv-risk-line"/>
      <line x1="182" y1="44" x2="158" y2="50" class="pv-line pv-prot-line"/><line x1="182" y1="90" x2="133" y2="70" class="pv-line pv-prot-line"/>
      <rect x="8" y="20" width="50" height="20" rx="10" class="pv-risk-1"/><rect x="8" y="62" width="50" height="20" rx="10" class="pv-risk-2"/>
      <rect x="182" y="34" width="50" height="20" rx="10" class="pv-prot-1"/><rect x="182" y="80" width="50" height="20" rx="10" class="pv-prot-2"/>
    </svg>`,
  safety: `
    <div class="pv-paper">
      <div class="pv-paper-title">My Safety Plan</div>
      ${['Warning signs', 'Coping strategies', 'Supports', 'Professional supports', 'Safer environment'].map((t, i) =>
        `<div class="pv-step"><span class="pv-step-num">${i + 1}</span><span class="pv-step-text">${t}</span><span class="pv-bar"></span></div>`).join('')}
    </div>`,
  // A practice's pop-up card, as it opens in the Treatment Library
  library: `
    <div class="pv-ebp">
      <div class="pv-ebp-top"><span class="pv-ebp-icon">${tcIcon('ic-star')}</span><span class="pv-badge">Evidence-Based Practice</span></div>
      <div class="pv-ebp-title">Safety Planning</div>
      <span class="pv-ebp-theme">Risk Assessment &amp; Safety Planning</span>
      <span class="pv-bar pv-bar-long"></span><span class="pv-bar"></span>
      <div class="pv-ebp-links">
        <div><span class="pv-label">For therapists</span><span class="pv-ebp-link">Safety plan template</span></div>
        <div><span class="pv-label">For clients &amp; families</span><span class="pv-ebp-link">Make A Safety Plan</span></div>
      </div>
    </div>`,
  community: `
    <div class="pv-stack">
      <div class="pv-search"><span class="pv-search-dot"></span>City, ZIP or facility</div>
      <div class="pv-map">
        <span class="pv-road pv-road-h"></span><span class="pv-road pv-road-v"></span>
        <span class="pv-pin" style="left:22%;top:30%"></span><span class="pv-pin" style="left:58%;top:55%"></span><span class="pv-pin" style="left:76%;top:24%"></span>
      </div>
    </div>`,
  schools: `
    <div class="pv-card">
      <div class="pv-card-head">Mental Health Contact Card</div>
      <div class="pv-card-body">
        <span class="pv-label">Rise therapist</span><span class="pv-bar pv-bar-long"></span>
        <span class="pv-label">Best times to reach me</span><span class="pv-bar"></span>
        <div class="pv-crisis">In a crisis: call or text 988</div>
      </div>
    </div>`,
  // The "What do you need?" picker highlighting the best-fit contact
  consultation: `
    <div class="pv-stack">
      <div class="pv-chips"><span>Talk through a case</span><span class="is-on">Clinical guidance</span><span>Decompress</span></div>
      <div class="pv-consult">
        <span class="pv-consult-badge">Best fit</span>
        <span class="pv-consult-icon"></span>
        <span class="pv-consult-title">Licensed clinical psychologist</span>
        <span class="pv-bar pv-bar-long"></span>
        <span class="pv-consult-btn">Schedule a call</span>
      </div>
    </div>`,
  selfcare: `
    <div class="pv-selfcare">
      <div class="pv-breathe"><span>Breathe</span></div>
      <div class="pv-pills"><span>Self-care tips</span><span>Wall of wins</span><span>Mindfulness</span></div>
    </div>`,
};

// One icon per tool, used wherever that tool is named on the home page.
const TOOL_ICONS = { roadmap: 'ic-map', consultation: 'ic-message', planner: 'ic-target', safety: 'ic-shield', library: 'ic-book-open', community: 'ic-map-pin', schools: 'ic-school', selfcare: 'ic-heart' };

// One card. t: a tool from home.json's tour.tools; tour: home.json's tour
// (for the "Use it" label). opts:
//   fade    — the home page's scroll fade-in
//   compact — a smaller card: the preview and the name only (no hover text)
//   reveal  — custom text to show on hover, in place of the tagline + "Use it"
function tourCardHtml(t, tour, i, opts) {
  opts = opts || {};
  const fade = opts.fade ? ` data-fade data-delay="${(i % 4) + 1}"` : '';
  const reveal = opts.compact ? '' : opts.reveal != null
    ? `<div class="tour-reveal"><p class="tour-tagline">${opts.reveal}</p></div>`
    : `<div class="tour-reveal">
        <p class="tour-tagline">${t.tagline}</p>
        <p class="tour-when">${tcIcon('ic-clock', 'icon-xs')}<span><strong>${tour.useWhenLabel}</strong>${t.useWhen}</span></p>
      </div>`;
  return `
    <a class="tour-card tour-card-${t.key}${opts.compact ? ' tour-card-compact' : ''}" href="${t.href}"${fade} style="--i:${i}">
      <div class="tour-preview" aria-hidden="true">${TOOL_PREVIEWS[t.key] || ''}</div>
      <!-- Description + "Use it": shown over the preview on hover/focus (always
           shown on touch screens, and always read by screen readers) -->
      ${reveal}
      <div class="tour-body">
        <h3 class="tour-title">${tcIcon(TOOL_ICONS[t.key] || 'ic-layers', 'icon-sm')}<span>${t.title}</span></h3>
        <span class="tour-open" aria-hidden="true">${tcIcon('i-arrow-right', 'icon-sm')}</span>
      </div>
    </a>`;
}
