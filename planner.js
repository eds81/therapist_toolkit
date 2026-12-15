/* =============================================
   PLANNING TOOL — Client Ecological Formulation & Treatment Plan
   ============================================= */

function icon(id, extraClass) {
  return `<svg class="icon${extraClass ? ' ' + extraClass : ''}"><use href="#${id}"/></svg>`;
}

// Phase 2 "Select Intervention" strategy/practice options — order doesn't
// matter here, the dropdown sorts alphabetically at render time. Any
// Evidence-Based Practice added to the Treatment Library (CMS) is added to
// this list once the library loads (see sortedInterventions()).
const INTERVENTION_OPTIONS = [
  'Psychoeducation', "Elicit Client Issues/Concerns", 'Agenda Setting', 'Treatment Goal Setting/Review',
  "Tracking/Review Client's Progress", 'Homework Assignment/Review', 'Individualized/Flexible Treatment Delivery',
  'Therapeutic Alliance/Relationship Building', 'Addressing Treatment Barriers', 'Digital/App-Based Tools',
  'Commitment to Safety', 'Safety Planning', 'Means Safety/Lethal Means Restriction', 'Safety Skills',
  'Distress Tolerance', 'Emotion Regulation', 'Impulse Control', 'Mindfulness', 'Problem Solving',
  'Interpersonal Effectiveness Skills', 'Assertiveness Training', 'Behavioral Activation/Activity Scheduling',
  'Cognitive Restructuring', 'Exposure', 'Trauma Narrative', 'Modeling', 'Skills Practice/Role Play',
  'Performance Feedback', 'Positive Reinforcement/Rewards', 'Live Caregiver-Youth Coaching', 'Antecedent Management',
  'Differential Reinforcement/Planned Ignoring', 'Redirection/Distraction', "Following the Child's Lead",
  'Parent-Child Quality Time', 'Effective Commands', 'Consequences', 'Behavioral Contracting', 'Caregiver Coping',
  'Youth Education/Academic Support', 'End of Session Positive', 'Progressive Muscle Relaxation', 'If-Then Planning',
  'Facing Your Inner Critic', 'Self-Compassion', 'Affect Identification/Feeling Thermometer', 'Feeling Thermometer',
  'Common Reactions to Trauma', 'Caregiver Emotion Coaching', 'Caregiver Support for Safety Plan',
  'Drawing on Strengths', 'Chain/Functional Analysis', 'Praise/Reinforcement', 'Crisis Survival Skills',
  'Diary Card (Youth)', 'Motivational Interviewing', 'Pros/Cons', 'Thanks Notes', 'Hope Box',
  'Dialectical Thinking', 'Cognitive Defusion', 'Diary Card (Parent)', 'Worry Time', 'Silver Linings',
  'Taking Ownership', 'Gratitude', 'Identifying Thoughts, Feelings, Behaviors', 'Stimulus Control',
  'Coping Cards', 'Family Album', 'Counseling about Disinhibiting Effects of Substances'
];

// Descriptions for the options above live in the Treatment Library
// (content/resources.json) as items of this type, matched by title, so the
// hover preview on Select Interventions and the library page share one source.
const PRACTICE_TYPE = 'Evidence-Based Practice';
const practiceLibrary = {}; // lowercased title -> Treatment Library item
function practiceInfo(name) { return practiceLibrary[name.toLowerCase()] || null; }
function treatmentLibraryHref(name) { return `resource-library.html?practice=${encodeURIComponent(name)}`; }
function practiceDescription(name) {
  const info = practiceInfo(name);
  return info && info.description ? info.description : '';
}

// ── Planner: Client Ecological Formulation & Treatment Plan ──
const RING_ORDER = ['community', 'school', 'family', 'peer', 'client'];
// Risk factors come first everywhere in this tool — inputs, the map (left
// side), the plan, print and email. Only risk factors are chosen as top
// factors and given interventions; protective factors are gathered into a
// reminder to amplify them throughout treatment (CU Boulder pilot).
const VALENCE_ORDER = ['risk', 'protective'];
const MAP_LEFT_VALENCE = 'risk';
const TOP_VALENCES = ['risk']; // which kinds of top factor get interventions
// Both kinds are picked as top factors: risk (treatment targets) and
// protective (strengths to amplify, add to the safety plan and hope box).
const TOP_PICK_VALENCES = ['risk', 'protective'];
// A "Start here" orientation comes first, then one step per ring, then the
// full map of every ring together. Two curation steps sit between the map
// and the final plan: pick the top risk factors, then choose interventions.
const STEP_KEYS = ['orientation', ...RING_ORDER, 'fullMap', 'topFactors', 'resourcePlan', 'review'];
const NON_RING_STEP_KEYS = ['orientation', 'fullMap', 'topFactors', 'resourcePlan', 'review'];
// ── The design options (Design dropdown). All share one plan (same saved
// state), walk four stages (Map the factors → Top factors → Interventions →
// Your treatment plan) and use the Simple arrangement: one picture and one
// sentence per stage (tips behind a button), tap-to-add example chips, short
// titles.
// 'simple' (default): the stage's guide above the activity.
// 'simpleCalm': the Simple arrangement with Calm's look (its light, warm
// background, soft tabs, thin borders and softer colors).
// 'sideSimple': the Simple arrangement, with the guide in a column on the left.
// (Earlier designs were retired in Dec 2026; the original step-bar code
// remains underneath as the shared engine.)
// 'sideHosted': Side-By-Side/Simple with the left column as one lightly
// shaded "How this works" panel holding the stage guide and the timeline.
const PLANNER_DESIGNS = ['simple', 'simpleCalm', 'sideSimple', 'sideHosted'];
const DEFAULT_PLANNER_DESIGN = 'simple';
const PLANNER_DESIGN_KEY = 'therapistToolkitPlannerDesign';
const STAGES = [
  { icon: 'ic-layers', steps: ['orientation', ...RING_ORDER, 'fullMap'] },
  { icon: 'ic-star', steps: ['topFactors'] },
  { icon: 'ic-tool', steps: ['resourcePlan'] },
  { icon: 'ic-clipboard', steps: ['review'] }
];
const STAGE_DEFAULTS = [
  { title: 'Map the factors', description: 'Add risk and protective factors at each of the five levels.' },
  { title: 'Top factors', description: 'Pick the top risk factors and the top protective factors.' },
  { title: 'Interventions', description: 'Choose interventions for each top risk factor.' },
  { title: 'Your treatment plan', description: 'Review it, add notes, then print or email it.' }
];
// The order Back/Next walk in the four-stage design (no Start Here or Full Map step).
const STAGES_FLOW = [...RING_ORDER, 'topFactors', 'resourcePlan', 'review'];
// Every current design moves through the four stages and is minimal.
function isStagesDesign() { return PLANNER_DESIGNS.includes(plannerState.design); }
function isGuidedDesign() { return PLANNER_DESIGNS.includes(plannerState.design); }
function isSimpleDesign() { return PLANNER_DESIGNS.includes(plannerState.design); }
function isSideDesign() { return plannerState.design === 'sideSimple' || plannerState.design === 'sideHosted'; }
function isHostedDesign() { return plannerState.design === 'sideHosted'; }
function isMinimalDesign() { return PLANNER_DESIGNS.includes(plannerState.design); }
function stageIndexForStep(key) { return STAGES.findIndex(st => st.steps.includes(key)); }
function stageText(i) {
  const items = (plannerState.data.planner.stages && plannerState.data.planner.stages.items) || [];
  return { ...STAGE_DEFAULTS[i], ...Object.fromEntries(Object.entries(items[i] || {}).filter(([, v]) => v)) };
}
// ?design=stages (or original) in the link wins; otherwise the last design used here.
function initialPlannerDesign() {
  const param = new URLSearchParams(window.location.search).get('design');
  if (PLANNER_DESIGNS.includes(param)) return param;
  try {
    const saved = localStorage.getItem(PLANNER_DESIGN_KEY);
    if (PLANNER_DESIGNS.includes(saved)) return saved;
  } catch (e) { /* ignore */ }
  return DEFAULT_PLANNER_DESIGN;
}

// Each step's icon (the step bar, the Start Here jump buttons and the level chips).
const STEP_ICONS = { orientation: 'ic-compass', community: 'ic-building', school: 'ic-school', family: 'ic-home', peer: 'ic-users', client: 'ic-user',
  fullMap: 'ic-layers', topFactors: 'ic-star', resourcePlan: 'ic-tool', review: 'ic-clipboard' };
// Saved progress from older versions of the step list points at the wrong
// step; this version number tells the loader how to shift it.
//   1 → 2: Start Here was added in front (everything moves up one)
//   2 → 3: Full Map was added after the five levels (Top Factors onward move up one)
const PLANNER_STEPS_VERSION = 3;


// One color per side for factor pills, connectors and rings. (Factors used to
// carry a 1–5 rating that shaded these; pilot clinicians preferred to sort
// their factors afterward instead, so the rating was removed.)
const FACTOR_COLORS = {
  risk: { fill: 'hsl(6, 55%, 77%)', stroke: 'hsl(6, 55%, 65%)', text: 'hsl(6, 60%, 22%)' },
  protective: { fill: 'hsl(112, 28%, 74%)', stroke: 'hsl(112, 28%, 60%)', text: 'hsl(112, 35%, 18%)' }
};

// Every ring outline is drawn at the same thickness — only color changes
// with what's mapped to a given ring.
const RING_STROKE_WIDTH = 4;

// ── Ecological map geometry — the whole diagram (rings, ring labels, risk/
// protective pills, connector lines) is one self-contained SVG computed
// entirely in viewBox units, so it scales as a single unit and the exact
// same markup can be reused for the printed/downloaded plan. ──
// Rings are spaced in equal steps outward from the client ring (center) —
// "space the rings evenly: equal gaps between radii."
const MAP_RING_STEP = 46;
const MAP_RING_BASE_R = 72; // client ring's starting radius
// The bubble at the very center, inside the client ring: suicidal thoughts
// and behaviors, what everything on the map is working to reduce.
const MAP_STB_R = 44;
const MAP_RING_BASE_RADII = (() => {
  const deepFirst = RING_ORDER.slice().reverse(); // client..community
  const radii = {};
  deepFirst.forEach((ring, i) => { radii[ring] = MAP_RING_BASE_R + i * MAP_RING_STEP; });
  return radii;
})();
const MAP_PILL_LINE_H = 22; // viewBox units per wrapped text line
const MAP_PILL_V_GAP = 12; // vertical gap between stacked pills
const MAP_PILL_MIN_W = 100;
const MAP_PILL_MAX_W = 240;
const MAP_PILL_CHAR_W = 9;
const MAP_PILL_GAP = 36; // gap between the outer ring's edge and the pill zone
// Connector routing: one straight line per pill, aimed at the circle's
// center and stopping at that pill's own ring — see stackColumn() below.
const MAP_CONNECTOR_WIDTH = 3;
const MAP_ENDPOINT_DOT_R = 4;
// Pills are laid out top-down: padding, then the (possibly multi-line) text.
const MAP_PILL_TOP_PAD = 26;      // pill top edge -> first text baseline
const MAP_PILL_BOTTOM_PAD = 14;   // last text baseline -> pill bottom
const MAP_PILL_H = MAP_PILL_TOP_PAD + MAP_PILL_BOTTOM_PAD; // minimum (single-line) height

function mapRingRadius(ringRadii, ring) {
  return ringRadii[ring];
}

// Midpoint radius between a ring and the next ring inward — where that
// ring's curved label sits, so it reads inside its own band instead of
// overlapping the ring line or the next label out.
function mapRingLabelRadius(ringRadii, ring) {
  // Uppercase glyphs sit above their baseline, so placing the arc at the
  // band's midpoint left the text hugging the outer line with empty space
  // below it. Anchor the baseline near the inner line instead — the glyphs
  // then grow upward into the band, reading close to its bottom edge.
  const i = RING_ORDER.indexOf(ring);
  const innerRing = RING_ORDER[i + 1];
  const nudge = ring === 'community' ? 4 : 0; // sits a hair high otherwise — pull it down slightly
  // The client ring's label sits just outside the center bubble.
  const innerR = innerRing ? mapRingRadius(ringRadii, innerRing) : MAP_STB_R;
  return innerR + 14 - nudge;
}

// ── Connector layout: one column per side, outer ring → inner ring ──
//
// Each side (risk on the left, protective on the right) is a single column
// of pills read top to bottom in ring order — Community / Structural first,
// then School, Family, Peer, and Client last — so scanning down the map
// moves steadily inward instead of bouncing between outer and inner rings.
//
// Every connector is one straight line, pill to ring — never an elbow —
// aimed at the circle's own center and stopping at the pill's ring. Lines
// aimed at one common point can only ever meet at that point, and no line
// reaches it (each stops at its ring, all of which have a radius > 0), so
// no two connectors can cross by construction. Pills in one column also
// sit at distinct heights, so no two lines share a direction either.

// Stacks one side's pills (already in outer → inner ring order) into a
// single column vertically centered on cy, top to bottom.
function stackColumn(items, cy) {
  const total = items.reduce((s, p) => s + p.h, 0) + MAP_PILL_V_GAP * Math.max(0, items.length - 1);
  let cursor = cy - total / 2;
  return items.map(item => {
    const y = cursor + item.h / 2;
    cursor += item.h + MAP_PILL_V_GAP;
    return { item, y };
  });
}

// Shortest distance between two line segments (all in viewBox units).
function segmentDistance(a, b) {
  const pts = (s) => [{ x: s.x1, y: s.y1 }, { x: s.x2, y: s.y2 }];
  const pointToSeg = (p, s) => {
    const dx = s.x2 - s.x1, dy = s.y2 - s.y1;
    const len2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((p.x - s.x1) * dx + (p.y - s.y1) * dy) / len2));
    return Math.hypot(p.x - (s.x1 + t * dx), p.y - (s.y1 + t * dy));
  };
  const cross = (o, p, q) => (p.x - o.x) * (q.y - o.y) - (p.y - o.y) * (q.x - o.x);
  const [a1, a2] = pts(a), [b1, b2] = pts(b);
  const d1 = cross(a1, a2, b1), d2 = cross(a1, a2, b2), d3 = cross(b1, b2, a1), d4 = cross(b1, b2, a2);
  if (((d1 > 0) !== (d2 > 0)) && ((d3 > 0) !== (d4 > 0))) return 0; // proper intersection
  return Math.min(pointToSeg(a1, b), pointToSeg(a2, b), pointToSeg(b1, a), pointToSeg(b2, a));
}

// Dev-time safety net: confirms no two connectors (from different factors)
// cross or come within a few px of each other. The center-aimed layout
// above makes this impossible by construction — this just catches any
// real regression immediately instead of silently shipping an overlap.
function verifyNoConnectorOverlap(segments) {
  const pad = 4;
  const violations = [];
  for (let i = 0; i < segments.length; i++) {
    for (let j = i + 1; j < segments.length; j++) {
      const a = segments[i], b = segments[j];
      if (a.factorId === b.factorId) continue;
      if (segmentDistance(a, b) < pad) violations.push([a, b]);
    }
  }
  if (violations.length) console.warn(`Ecological map: ${violations.length} connector pair(s) crossing or within ${pad}px`, violations);
  return violations.length === 0;
}

// Dev-time safety net: confirms no connector passes through the small arc
// each ring label occupies near the top of its own band. Labels still
// render after (on top of) the connector lines, so text stays legible even
// in an edge case this estimate misses — this is a diagnostic, not the
// only protection.
function verifyLabelClearance(segments, ringRadii, cx, cy) {
  const violations = [];
  RING_ORDER.filter(r => r !== 'client').forEach(ring => {
    const labelR = mapRingLabelRadius(ringRadii, ring);
    const labelText = (plannerState.ringLabelByKey[ring] || ring).toUpperCase();
    const halfWidthPx = Math.max(20, labelText.length * 3.6);
    const halfAngle = Math.min(1.4, halfWidthPx / labelR);
    segments.forEach(seg => {
      if (seg.ring === ring) return; // a ring's own connectors end right at its edge, not through its label
      for (let k = 0; k <= 40; k++) {
        const t = k / 40;
        const x = seg.x1 + (seg.x2 - seg.x1) * t, y = seg.y1 + (seg.y2 - seg.y1) * t;
        const r = Math.hypot(x - cx, y - cy);
        if (r < labelR - 14 || r > labelR + 4 || y > cy) continue;
        const angleFromTop = Math.abs(Math.atan2(x - cx, cy - y));
        if (angleFromTop <= halfAngle) { violations.push({ ring, seg }); return; }
      }
    });
  });
  if (violations.length) console.warn(`Ecological map: ${violations.length} connector(s) pass through a ring label's band`, violations);
  return violations.length === 0;
}

function escapeXml(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// All pills on one side share a single width (see preparedPills() below),
// so sizing happens in two steps. First, how wide a given factor's text
// would want to be completely unwrapped (capped) — used only to find the
// widest pill on a side.
function mapNaturalWidth(text) {
  return Math.max(MAP_PILL_MIN_W, Math.min(MAP_PILL_MAX_W, String(text).length * MAP_PILL_CHAR_W + 56));
}

// Full factor text always shows — never truncated with "…" — so it wraps
// onto as many lines as it needs instead, against whatever width every
// pill on this side ended up sharing. Greedy word-wrap.
function mapWrapAtWidth(text, w) {
  const availChars = Math.floor((w - 56) / MAP_PILL_CHAR_W);
  const words = String(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let current = '';
  words.forEach(word => {
    const candidate = current ? `${current} ${word}` : word;
    if (current && candidate.length > availChars) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  });
  if (current) lines.push(current);
  return lines.length ? lines : [''];
}

// topIds (the Treatment Plan's map): color rings by the top factors shown only.
function mapRingVisual(ring, topIds) {
  const keep = () => f => !topIds || topIds.has(f.id);
  const riskFactors = plannerState.factors[ring].risk.filter(keep('risk'));
  const protFactors = plannerState.factors[ring].protective.filter(keep('protective'));
  const hasRisk = riskFactors.length > 0, hasProt = protFactors.length > 0;
  let stroke = 'var(--cream-dark)';
  if (hasRisk && hasProt) stroke = 'var(--teal)';
  else if (hasRisk) stroke = FACTOR_COLORS.risk.stroke;
  else if (hasProt) stroke = FACTOR_COLORS.protective.stroke;
  return { stroke, strokeWidth: RING_STROKE_WIDTH, hasRisk, hasProt };
}

// Builds the full map as one <svg> markup string — reused identically for
// the on-screen wizard/review AND the printed plan (no stripped-down copy).
function buildEcoMapSvg(opts) {
  opts = opts || {};
  const currentRing = opts.currentRing || null;
  const locked = !!opts.locked;
  const idPrefix = opts.idPrefix || 'map';
  // On a ring step (steps 1–5), only that ring's own factors show as pills —
  // e.g. School's factors don't appear while working on Peer. Review and the
  // other curation steps pass this as false and still see every ring.
  const onlyCurrentRing = !!opts.onlyCurrentRing;
  // The Treatment Plan (and its PDF) shows only the top risk factors chosen
  // in Top Factors, not everything that was mapped.
  const onlyTopFactors = !!opts.onlyTopFactors;
  const topIds = onlyTopFactors ? new Set(TOP_PICK_VALENCES.flatMap(v => plannerState.topContributors[v].filter(id => id !== null))) : null;
  const p = plannerState.data.planner;

  // One pill per ring per side — never more than 5 pills on either side. A
  // ring with several factors gets one pill with a row per factor, each row
  // with its own remove button.
  function pillsFor(valence) {
    const rings = onlyCurrentRing && currentRing ? [currentRing] : RING_ORDER;
    const pills = [];
    rings.forEach(ring => {
      const rows = plannerState.factors[ring][valence].map((f, idx) => ({ idx, id: f.id, text: f.text }))
        .filter(r => !topIds || topIds.has(r.id));
      if (rows.length) pills.push({ ring, id: `${valence}-${ring}`, rows }); // group id drives hover/highlight
    });
    return pills;
  }
  // Every pill on one side shares one width — the widest any factor's text
  // naturally wants — so left pills all right-align to one inner edge and
  // right pills all left-align to the other. Each row's text wraps against
  // that shared width; a pill's height is the sum of its rows' heights.
  function preparedPills(valence) {
    const groups = pillsFor(valence);
    const allRows = groups.flatMap(g => g.rows);
    const uniformW = allRows.length ? Math.max(...allRows.map(r => mapNaturalWidth(r.text))) : MAP_PILL_MIN_W;
    return groups.map(g => {
      const rows = g.rows.map(r => {
        const lines = mapWrapAtWidth(r.text, uniformW);
        return { ...r, lines, h: MAP_PILL_H + (lines.length - 1) * MAP_PILL_LINE_H };
      });
      const h = rows.reduce((sum, r) => sum + r.h, 0);
      return { ...g, rows, w: uniformW, h };
    });
  }
  const riskPills = preparedPills('risk');
  const protPills = preparedPills('protective');

  const sumH = list => list.reduce((sum, p) => sum + p.h, 0) + MAP_PILL_V_GAP * Math.max(0, list.length - 1);
  // One column per side, centered on the circle's vertical center. The
  // canvas is tall enough for whichever is taller: the longer column or
  // the circle itself.
  const ringRadii = { ...MAP_RING_BASE_RADII };
  const vbH = Math.max(560, Math.max(sumH(riskPills), sumH(protPills)) + 2 * MAP_PILL_V_GAP + 60, 2 * ringRadii.community + 90);
  const cy = vbH / 2;
  const riskStacked = stackColumn(riskPills, cy);
  const protStacked = stackColumn(protPills, cy);
  const outerR = ringRadii.community; // anchors the pill zone just outside the outermost ring

  // Risk and protective pills can have different uniform widths, so the
  // circle's own center (cx) isn't necessarily the viewBox's midpoint —
  // it's wherever the risk-side margin puts it.
  const riskW = riskPills.length ? riskPills[0].w : MAP_PILL_MIN_W;
  const protW = protPills.length ? protPills[0].w : MAP_PILL_MIN_W;
  // Protective pills on the left (read first), risk pills on the right.
  const leftW = MAP_LEFT_VALENCE === 'risk' ? riskW : protW;
  const rightW = MAP_LEFT_VALENCE === 'risk' ? protW : riskW;
  const leftMargin = outerR + MAP_PILL_GAP + leftW + 20;
  const rightMargin = outerR + MAP_PILL_GAP + rightW + 20;
  const vbW = leftMargin + rightMargin;
  const cx = leftMargin;

  // The current-step ring (steps 1–5) reuses the exact same solid-yellow
  // "is-ring-match" treatment as the Review hover-highlight, instead of its
  // own separate dashed indicator — one consistent visual language for
  // "this is the ring you're looking at" everywhere in the tool.
  const ringsSvg = RING_ORDER.map(ring => {
    const r = ringRadii[ring];
    const v = mapRingVisual(ring, topIds);
    const isCurrent = ring === currentRing;
    // A separate class from is-ring-match: applyReviewHighlight() toggles
    // is-ring-match off on every ring whenever nothing is hovered, which
    // would otherwise strip this right back off on every re-render.
    return `<circle class="planner-ring${isCurrent ? ' is-current-ring' : ''}" data-ring="${ring}" cx="${cx}" cy="${cy}" r="${r}" style="stroke:${v.stroke}" stroke-width="${v.strokeWidth}"/>`;
  }).join('');

  // Each label curves along the midline of its own ring's band (rather than
  // sitting as straight text above the ring) so it reads inside that
  // section without overlapping the band above it. Labels render after
  // (on top of) the connector lines below, so the text stays legible even
  // in the rare case a connector's estimated clearance (see
  // verifyLabelClearance) runs close.
  const labelsSvg = RING_ORDER.map(ring => {
    const labelR = mapRingLabelRadius(ringRadii, ring);
    const hasFactors = plannerState.factors[ring].risk.length || plannerState.factors[ring].protective.length;
    // The client ring uses its short name ("Client") to fit its smaller arc.
    const label = (ring === 'client' ? (p.centerLabel || 'Client') : (plannerState.ringLabelByKey[ring] || ring)).toUpperCase();
    const pathId = `${idPrefix}-labelarc-${ring}`;
    return `
      <path id="${pathId}" d="M ${(cx - labelR).toFixed(1)} ${cy} A ${labelR} ${labelR} 0 0 1 ${(cx + labelR).toFixed(1)} ${cy}" fill="none" stroke="none"/>
      <text class="planner-ring-label${hasFactors ? ' has-factors' : ''}" data-ring="${ring}">
        <textPath href="#${pathId}" startOffset="50%" text-anchor="middle">${escapeXml(label)}</textPath>
      </text>`;
  }).join('');

  // The center bubble: suicidal thoughts and behaviors (CMS: planner.stbLabel),
  // wrapped onto as many short lines as it needs to fit the circle.
  const stbWords = String(p.stbLabel || 'Suicidal thoughts and behaviors').split(/\s+/).filter(Boolean);
  const stbLines = [];
  stbWords.forEach(w => {
    const last = stbLines[stbLines.length - 1];
    if (last && (last + ' ' + w).length <= 12) stbLines[stbLines.length - 1] = last + ' ' + w;
    else stbLines.push(w);
  });
  const stbLineH = 13;
  const stbTop = cy - ((stbLines.length - 1) * stbLineH) / 2 + 4;
  const centerSvg = `
    <g class="planner-stb">
      <circle cx="${cx}" cy="${cy}" r="${MAP_STB_R}"/>
      ${stbLines.map((line, i) => `<text x="${cx}" y="${(stbTop + i * stbLineH).toFixed(1)}" text-anchor="middle">${escapeXml(line)}</text>`).join('')}
    </g>`;

  function sideSvg(stacked, valence) {
    const records = stacked.map(({ item, y }) => {
      const { w, h } = item;
      const ringR = ringRadii[item.ring];
      const onLeft = valence === MAP_LEFT_VALENCE;
      const pillX = onLeft ? (cx - outerR - MAP_PILL_GAP - w) : (cx + outerR + MAP_PILL_GAP);
      const lineStartX = onLeft ? pillX + w : pillX;
      // Aim straight at the circle's center and stop where that line meets
      // this pill's own ring: center + (unit vector toward the pill) × r.
      const vx = lineStartX - cx, vy = y - cy;
      const len = Math.hypot(vx, vy) || 1;
      const entryX = cx + (vx / len) * ringR;
      const entryY = cy + (vy / len) * ringR;
      return { item, w, h, y, pillX, lineStartX, entryX, entryY };
    });

    let lines = '', pillsHtml = '';
    records.forEach(rec => {
      const { item, w, h, y, pillX, lineStartX, entryX, entryY } = rec;
      const color = FACTOR_COLORS[valence].stroke;

      // One straight line, pill to ring — never an elbow. A small terminal
      // dot caps the endpoint so the ring it belongs to reads
      // unambiguously, even where the line crosses other rings on the way in.
      const connectorPath = `M ${lineStartX.toFixed(1)} ${y.toFixed(1)} L ${entryX.toFixed(1)} ${entryY.toFixed(1)}`;
      lines += `<path class="planner-connector planner-connector-${valence}" data-ring="${item.ring}" data-factor-id="${item.id}" d="${connectorPath}" fill="none" stroke-width="${MAP_CONNECTOR_WIDTH}" style="stroke:${color}"/>` +
        `<circle class="planner-connector planner-connector-dot planner-connector-${valence}" data-ring="${item.ring}" data-factor-id="${item.id}" cx="${entryX.toFixed(1)}" cy="${entryY.toFixed(1)}" r="${MAP_ENDPOINT_DOT_R}" style="fill:${color}"/>`;
      connectorSegments.push({ x1: lineStartX, y1: y, x2: entryX, y2: entryY, factorId: item.id, ring: item.ring });

      const pillTop = y - h / 2;
      const clipId = `${idPrefix}-pillclip-${item.id}`;
      const textX = pillX + 14;
      const removeX = valence === MAP_LEFT_VALENCE ? pillX - 12 : pillX + w + 12;

      let rowTop = pillTop;
      const rowsHtml = item.rows.map((row, ri) => {
        const rowColor = FACTOR_COLORS[valence].fill;
        const textColor = FACTOR_COLORS[valence].text;
        const firstLineY = rowTop + MAP_PILL_TOP_PAD;

        // Outside the pill on the page background, level with this row's
        // first line of text — always a fixed dark color so it never blends in.
        const removeBtn = locked ? '' : `
          <g class="eco-pill-remove" data-ring="${item.ring}" data-valence="${valence}" data-index="${row.idx}" transform="translate(${removeX.toFixed(1)},${(firstLineY - 6).toFixed(1)})" style="color:var(--text)">
            <circle r="9" fill="transparent"/>
            <line x1="-4" y1="-4" x2="4" y2="4"/><line x1="-4" y1="4" x2="4" y2="-4"/>
          </g>`;

        // Full text, never truncated — wrapped across as many lines as needed.
        const textHtml = row.lines.map((line, li) =>
          `<text x="${textX.toFixed(1)}" y="${(firstLineY + li * MAP_PILL_LINE_H).toFixed(1)}" fill="${textColor}">${escapeXml(line)}</text>`
        ).join('');

        // A thin divider between rows of the same pill.
        const divider = ri > 0
          ? `<line class="eco-pill-divider" x1="${pillX.toFixed(1)}" y1="${rowTop.toFixed(1)}" x2="${(pillX + w).toFixed(1)}" y2="${rowTop.toFixed(1)}"/>` : '';

        const html = `
          <g class="eco-pill-row" style="color:${textColor}">
            <rect class="eco-pill-row-bg" x="${pillX.toFixed(1)}" y="${rowTop.toFixed(1)}" width="${w.toFixed(1)}" height="${row.h.toFixed(1)}" fill="${rowColor}" clip-path="url(#${clipId})"/>
            ${divider}${textHtml}
          </g>${removeBtn}`;
        rowTop += row.h;
        return html;
      }).join('');

      pillsHtml += `
        <g class="eco-pill" data-ring="${item.ring}" data-factor-id="${item.id}">
          <clipPath id="${clipId}"><rect x="${pillX.toFixed(1)}" y="${pillTop.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="20"/></clipPath>
          ${rowsHtml}
          <rect class="eco-pill-outline" x="${pillX.toFixed(1)}" y="${pillTop.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="20" fill="none"/>
        </g>`;
    });
    return { lines, pillsHtml };
  }

  const connectorSegments = [];
  const riskSide = sideSvg(riskStacked, 'risk');
  const protSide = sideSvg(protStacked, 'protective');
  verifyNoConnectorOverlap(connectorSegments);
  verifyLabelClearance(connectorSegments, ringRadii, cx, cy);

  // Paint order matters here: rings (with their opaque fill) go down first,
  // THEN the connector lines on top of that fill — otherwise every ring
  // drawn after a line would paint right over it, making lines to inner
  // rings look like they stop at the outermost ring instead of visibly
  // crossing through it. Pills stay on top of everything.
  return `<svg viewBox="0 0 ${vbW} ${vbH}" class="planner-eco-svg${locked ? ' is-locked' : ''}" role="img" aria-label="Concentric circle diagram of client ecological formulation">
    ${ringsSvg}
    ${riskSide.lines}${protSide.lines}
    ${labelsSvg}${centerSvg}
    ${riskSide.pillsHtml}${protSide.pillsHtml}
  </svg>`;
}

const plannerState = {
  data: null, factors: {}, currentStep: 0, furthestStep: 0, hasGenerated: false,
  nextFactorId: 1, // stable per-factor id so the top-3 picker can track a factor across re-renders
  topContributors: { risk: [null, null, null], protective: [null, null, null] },
  interventionsByFactor: {}, // factor id -> array of intervention strings; each top factor gets its own list
  protectiveActionsByFactor: {}, // top protective factor id -> chosen actions ('amplify', 'safetyPlan', 'hopeBox')
  phaseComments: ['', '', ''], // freeform notes per Phase 1/2/3, shown on Review and in the printed plan
  planOrder: [], // top-factor ids in the order the clinician arranged them on the Treatment Plan
  phase3Checks: [], // Phase 3 checklist: true for each item checked off (by item position)
  fullMapRing: null, // the level picked on the Full Map step
  ringLabelByKey: {}
};
RING_ORDER.forEach(k => { plannerState.factors[k] = { risk: [], protective: [] }; });

// Persist progress in this browser only (nothing is sent anywhere) so switching
// tabs or reloading doesn't lose an in-progress formulation.
const PLANNER_STORAGE_KEY = 'therapistToolkitPlannerState';

function persistPlannerState() {
  try {
    localStorage.setItem(PLANNER_STORAGE_KEY, JSON.stringify({
      factors: plannerState.factors,
      stepsVersion: PLANNER_STEPS_VERSION,
      currentStep: plannerState.currentStep,
      furthestStep: plannerState.furthestStep,
      hasGenerated: plannerState.hasGenerated,
      nextFactorId: plannerState.nextFactorId,
      topContributors: plannerState.topContributors,
      interventionsByFactor: plannerState.interventionsByFactor,
      protectiveActionsByFactor: plannerState.protectiveActionsByFactor,
      phaseComments: plannerState.phaseComments,
      planOrder: plannerState.planOrder,
      phase3Checks: plannerState.phase3Checks
    }));
  } catch (e) { /* localStorage unavailable (private browsing, quota, etc.) — fail silently */ }
}

function loadPersistedPlannerState() {
  try {
    const raw = localStorage.getItem(PLANNER_STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (!saved || !saved.factors) return;
    plannerState.nextFactorId = saved.nextFactorId || 1;
    // Upgrade factors saved in older shapes (plain strings, objects missing
    // an id, or with the retired 1–5 rating) into the current {id, text} shape.
    const toFactor = f => {
      if (typeof f === 'string') f = { text: f };
      if (!f.id) f.id = plannerState.nextFactorId++;
      return { id: f.id, text: f.text };
    };
    RING_ORDER.forEach(r => {
      if (!saved.factors[r]) return;
      plannerState.factors[r] = {
        risk: (saved.factors[r].risk || []).map(toFactor),
        protective: (saved.factors[r].protective || []).map(toFactor)
      };
    });
    const version = saved.stepsVersion || 1;
    const upgrade = n => {
      n = n || 0;
      if (version < 2) n += 1;           // Start Here added in front
      if (version < 3 && n >= 6) n += 1; // Full Map added before Top Factors
      return n;
    };
    const clampStep = n => Math.min(STEP_KEYS.length - 1, Math.max(0, upgrade(n)));
    plannerState.currentStep = clampStep(saved.currentStep);
    plannerState.furthestStep = clampStep(saved.furthestStep);
    plannerState.hasGenerated = !!saved.hasGenerated;
    if (saved.topContributors) {
      // At least 3 slots, but never truncate — a clinician may have added a
      // 4th/5th/6th+ factor beyond the original 3.
      const fix = list => {
        const clean = Array.isArray(list) ? list.slice() : [];
        while (clean.length < 3) clean.push(null);
        return clean;
      };
      plannerState.topContributors = {
        risk: fix(saved.topContributors.risk),
        protective: fix(saved.topContributors.protective)
      };
    }
    if (saved.interventionsByFactor && typeof saved.interventionsByFactor === 'object') {
      plannerState.interventionsByFactor = saved.interventionsByFactor;
    }
    if (saved.protectiveActionsByFactor && typeof saved.protectiveActionsByFactor === 'object') {
      plannerState.protectiveActionsByFactor = saved.protectiveActionsByFactor;
    }
    if (Array.isArray(saved.phaseComments)) {
      plannerState.phaseComments = [0, 1, 2].map(i => saved.phaseComments[i] || '');
    }
    if (Array.isArray(saved.phase3Checks)) {
      plannerState.phase3Checks = saved.phase3Checks.map(Boolean);
    }
    if (Array.isArray(saved.planOrder)) {
      plannerState.planOrder = saved.planOrder.filter(id => typeof id === 'number');
    }
  } catch (e) { /* ignore corrupt or inaccessible storage */ }
}

// Maps each ecological level to the Roadmap phase and resource category it most
// directly informs. Content is drawn from the existing toolkit sections —
// this is a decision-support starting point, not a substitute for clinical judgment.
const RING_RECOMMENDATIONS = {
  client: {
    risk: {
      phaseIndex: 0, resourceKeys: ['clinician', 'youth'],
      planNote: "Individual-level risk (e.g. hopelessness, suicidal thoughts and behaviors, non-suicidal self-injury) makes safety the priority — lead with the Columbia Suicide Severity Rating Scale (C-SSRS) and a Stanley-Brown Safety Plan before moving to skills work."
    },
    protective: {
      phaseIndex: 2, resourceKeys: ['youth'],
      planNote: "Existing coping and treatment skills are a strength to reinforce directly in relapse-prevention planning rather than starting from scratch."
    }
  },
  peer: {
    risk: {
      phaseIndex: 1, resourceKeys: ['youth', 'community'],
      planNote: "Social isolation is a target for behavioral activation and support-seeking skills — help the client identify and re-engage safe peer connections, or connect them to community peer support if none exist."
    },
    protective: {
      phaseIndex: 2, resourceKeys: ['youth'],
      planNote: "A supportive peer can be named explicitly in the safety plan as a support-seeking contact — use a safety planning template to formalize it."
    }
  },
  family: {
    risk: {
      phaseIndex: 0, resourceKeys: ['family', 'clinician'],
      planNote: "Family conflict raises the stakes on caregiver psychoeducation and a safety plan that accounts for the home environment (e.g. means restriction)."
    },
    protective: {
      phaseIndex: 2, resourceKeys: ['family'],
      planNote: "A supportive caregiver should be included directly in safety planning, family engagement, and the warm handoff to ongoing care."
    }
  },
  school: {
    risk: {
      phaseIndex: 1, resourceKeys: ['schools', 'youth'],
      planNote: "Academic stress is a common driver of distress — consider coordinating with school staff and using coping-skills work focused on stress management."
    },
    protective: {
      phaseIndex: 2, resourceKeys: ['schools'],
      planNote: "A trusted teacher or staff member can be named as a support-seeking resource in the safety plan and included in transition planning."
    }
  },
  community: {
    risk: {
      phaseIndex: 2, resourceKeys: ['community', 'clinician'],
      planNote: "Limited healthcare access means linkage-to-care and referral planning need to start early, not just at termination."
    },
    protective: {
      phaseIndex: 2, resourceKeys: ['community'],
      planNote: "Existing community resources should be confirmed and included in the transition and linkage-to-care plan."
    }
  }
};

function renderPlanner(data) {
  plannerState.data = data;
  const p = data.planner;
  plannerState.ringLabelByKey = {};
  p.rings.forEach(r => { plannerState.ringLabelByKey[r.key] = r.label; });

  document.getElementById('plannerLabel').textContent = p.sectionLabel;
  document.getElementById('plannerHeading').textContent = p.heading;
  document.getElementById('plannerSubheading').textContent = p.subheading || '';
  document.getElementById('plannerIntro').innerHTML = String(p.intro || '').split(/\n\s*\n/)
    .map(para => `<p>${escapeXml(para.trim())}</p>`).join('');
  // Five level steps: a note that they can be done in any order.
  const orderNote = document.getElementById('plannerOrderNote');
  orderNote.innerHTML = p.levelOrderNote ? `${icon('ic-compass', 'icon-sm')}<span>${escapeXml(p.levelOrderNote)}</span>` : '';

  // Select Interventions: the Treatment Library, in a new tab.
  const lib = p.libraryLink;
  document.getElementById('plannerLibraryLink').innerHTML = lib && lib.text
    ? `${icon('ic-book-open', 'icon-sm')}<a href="resource-library.html" target="_blank" rel="noopener">${escapeXml(lib.text)} <span class="sr-only">(opens in a new tab)</span>${icon('i-arrow-right', 'icon-xs')}</a>${lib.hint ? `<span class="planner-library-link-hint">${escapeXml(lib.hint)}</span>` : ''}`
    : '';

  const rl = p.roadmapLink;
  const rlEl = document.getElementById('plannerRoadmapLink');
  if (rl && rl.text) {
    rlEl.innerHTML = `<a href="roadmap.html">${icon('ic-map', 'icon-sm')}<span>${escapeXml(rl.text)}</span> ${icon('i-arrow-right', 'icon-xs')}</a>${rl.hint ? `<span class="planner-roadmap-link-hint">${escapeXml(rl.hint)}</span>` : ''}`;
  } else rlEl.hidden = true;
  renderOrientation(data);
  renderExtensionLinks(p);
  document.getElementById('plannerDisclaimer').innerHTML = `${icon('i-shield', 'icon-sm')}<span>${p.disclaimer}</span>`;
  document.getElementById('plannerRiskLabel').textContent = p.riskColumnLabel;
  document.getElementById('plannerProtectiveLabel').textContent = p.protectiveColumnLabel;
  document.getElementById('plannerEcoMapRiskTitle').textContent = p.ecoMapRiskLabel;
  document.getElementById('plannerEcoMapProtectiveTitle').textContent = p.ecoMapProtectiveLabel;
  document.getElementById('plannerRestartLink').textContent = p.resetButtonLabel;
  document.getElementById('plannerDownloadBtn').textContent = p.downloadButtonLabel;
  document.getElementById('plannerDownloadHint').textContent = p.downloadHint;
  document.getElementById('plannerEmptyState').textContent = p.emptyStateText;
  document.getElementById('plannerBackBtn').textContent = p.backButtonLabel;

  // One notes box on the Treatment Plan.
  document.getElementById('plannerPhase1CommentLabel').textContent = p.phaseCommentLabel;
  document.getElementById('plannerPhase1CommentInput').placeholder = p.phaseCommentPlaceholder;
  document.getElementById('plannerEmailBtn').textContent = p.emailPlan.buttonLabel;
  document.getElementById('plannerEmailHint').textContent = p.emailPlan.hint;
  // Hover / focus note on the email button: why share a copy with the Rise team.
  const ep = p.emailPlan;
  document.getElementById('plannerEmailWhy').innerHTML = `
    <strong>${icon('ic-heart', 'icon-xs')}${escapeXml(ep.whyHeading || 'Why send it to the Rise team?')}</strong>
    <span>${escapeXml(ep.whyText || '')}</span>`;

  // A dropdown of common examples under each input — choosing one adds it to
  // the map right away (CMS: each level's Protective / Risk example options).
  function exampleSelectHtml(r, valence) {
    const opts = (valence === 'risk' ? r.riskOptions : r.protectiveOptions) || [];
    if (!opts.length) return '';
    const kind = valence === 'risk' ? 'risk' : 'protective';
    return `<select class="planner-example-select" data-ring="${r.key}" data-valence="${valence}" aria-label="Add a common ${kind} factor for ${escapeXml(r.label)}">
      <option value="">${escapeXml(p.exampleSelectLabel || 'Or pick a common example…')}</option>
      ${opts.map(o => `<option value="${escapeXml(o)}">${escapeXml(o)}</option>`).join('')}
    </select>`;
  }

  // Simple design: the same common examples as tap-to-add chips (tap again to remove).
  function exampleChipsHtml(r, valence) {
    const opts = (valence === 'risk' ? r.riskOptions : r.protectiveOptions) || [];
    if (!opts.length) return '';
    return `<div class="planner-example-chips" role="group" aria-label="${escapeXml((p.stages && p.stages.tapToAddLabel) || 'Tap to add')}">
      ${opts.map(o => `<button type="button" class="planner-example-chip planner-example-chip-${valence}" data-ring="${r.key}" data-valence="${valence}" data-text="${escapeXml(o)}" aria-pressed="false">${icon('i-plus', 'icon-xs')}${escapeXml(o)}</button>`).join('')}
    </div>`;
  }

  function rowsHtml(valence) {
    return p.rings.map(r => `
      <div class="planner-row" data-ring="${r.key}">
        <label>${r.label}</label>
        <div class="planner-input-group">
          <input type="text" class="planner-input" data-ring="${r.key}" data-valence="${valence}"
                 placeholder="${valence === 'risk' ? r.placeholderRisk : r.placeholderProtective}" />
          <button type="button" class="planner-add-btn planner-add-btn-${valence}" data-ring="${r.key}" data-valence="${valence}" aria-label="${p.addButtonLabel}">${icon('i-plus', 'icon-xs')}</button>
        </div>
        ${exampleSelectHtml(r, valence)}
        ${exampleChipsHtml(r, valence)}
      </div>`).join('');
  }

  document.getElementById('plannerRiskRows').innerHTML = rowsHtml('risk');
  document.getElementById('plannerProtectiveRows').innerHTML = rowsHtml('protective');

  const orient = p.orientation || {};
  const stepLabels = [orient.stepLabel || 'Start Here'].concat(p.rings.map(r => r.label),
    [(p.fullMap && p.fullMap.stepLabel) || 'Full Map', 'Top Factors', 'Interventions', 'Treatment Plan']);

  document.getElementById('plannerStepper').innerHTML = `
    <div class="planner-stepper-steps">${stepLabels.map((label, i) => `
      <button type="button" class="planner-step-item" data-step-index="${i}" data-ring="${STEP_KEYS[i]}" aria-label="${escapeXml(label)}">
        <span class="planner-step-dot">${icon(STEP_ICONS[STEP_KEYS[i]] || 'ic-clipboard', 'step-icon')}</span>
        <span class="planner-step-label">${label}</span>
      </button>`).join('')}
    </div>`;

  // ── Four-stage design ──
  const sg = p.stages || {};
  const designNames = { simple: sg.simpleLabel || 'Simple (from last week) with mods',
    simpleCalm: sg.simpleCalmLabel || 'Calm/Simple Combo',
    sideSimple: sg.sideSimpleLabel || 'Side-By-Side/Simple',
    sideHosted: sg.sideHostedLabel || 'Side-By-Side/Simple + How this works' };
  document.getElementById('plannerSideHeading').innerHTML = `${icon('ic-compass', 'icon-sm')}<span>${escapeXml(sg.sideHeading || 'How this works')}</span>`;
  document.getElementById('plannerDesignLabel').textContent = sg.designLabel || 'Design';
  document.getElementById('plannerDesignSelect').innerHTML = PLANNER_DESIGNS
    .map(key => `<option value="${key}">${escapeXml(designNames[key] || key)}</option>`).join('');

  document.getElementById('plannerStages').setAttribute('aria-label', sg.roadLabel || 'The four stages');
  document.getElementById('plannerStages').innerHTML = `
    <div class="ps-road" aria-hidden="true"><span class="ps-road-fill"></span></div>
    <ol class="ps-stops">${STAGES.map((st, i) => {
      const txt = stageText(i);
      return `
      <li><button type="button" class="ps-stop" data-stage="${i}">
        <span class="ps-dot">${icon(st.icon, 'step-icon')}</span>
        <span class="ps-title">${escapeXml(txt.title)}</span>
        <span class="ps-desc">${escapeXml(txt.description)}</span>
      </button></li>`;
    }).join('')}
    </ol>
    <p class="ps-current-desc" aria-hidden="true"></p>`;

  document.getElementById('plannerLevelChips').innerHTML = `
    <span class="plc-label">${escapeXml(sg.levelsLabel || 'Choose a level to map:')}</span>
    <div class="plc-list">${p.rings.map(r => `
      <button type="button" class="planner-level-chip" data-ring="${r.key}">
        ${icon(STEP_ICONS[r.key], 'icon-sm')}<span>${escapeXml(r.label)}</span><span class="plc-count" hidden></span>
      </button>`).join('')}
    </div>`;

  document.querySelector('.planner-guide-icon').innerHTML = icon('ic-compass', 'icon-sm');

  document.getElementById('plannerOrientSummary').textContent = sg.orientSummary || 'How this tool works';
  document.getElementById('plannerOrientSummaryHint').textContent = sg.orientSummaryHint || '';
  document.querySelector('.planner-orient-summary-icon').innerHTML = icon('ic-compass', 'icon-sm');
}

// ── Step 1: Start Here ──
// A short guided tour of the tool's four steps — map the factors (with the
// five-level circle map), choose the top factors, select interventions,
// review the plan — one slide each. A strip across the top shows all four
// and jumps to any of them; Back/Next move through them; "Skip intro" and the
// last slide's "Start mapping" go to the first mapping step.
const ORIENT_RING_ICONS = { community: 'ic-building', school: 'ic-school', family: 'ic-home', peer: 'ic-users', client: 'ic-user' };
const ORIENT_RING_RADII = [140, 113, 86, 59, 32]; // community (outer) → client (center)


// The therapist and client characters (and orientEase) live in characters.js,
// shared with the Treatment Roadmap page.

// Part 1 pills: all share one 6s cycle so they arrive one after another,
// rest together, then fade out as a group before the loop starts again.
function orientPill(fromX, fromY, toX, toY, w, fill, order) {
  const start = 0.06 + order * 0.16, land = start + 0.14;
  const ease = '.45 0 .55 1';
  return `
  <g opacity="0">
    <rect x="${-w / 2}" y="-9" width="${w}" height="18" rx="9" fill="${fill}"/>
    <animateTransform attributeName="transform" type="translate"
      values="${fromX} ${fromY}; ${fromX} ${fromY}; ${toX} ${toY}; ${toX} ${toY}"
      keyTimes="0; ${start.toFixed(2)}; ${land.toFixed(2)}; 1" calcMode="spline" keySplines="0 0 1 1; ${ease}; 0 0 1 1" dur="6s" repeatCount="indefinite"/>
    <animate attributeName="opacity" values="0; 0; 1; 1; 0; 0"
      keyTimes="0; ${start.toFixed(2)}; ${(start + 0.05).toFixed(2)}; .86; .95; 1" calcMode="spline" keySplines="0 0 1 1; ${ease}; 0 0 1 1; ${ease}; 0 0 1 1" dur="6s" repeatCount="indefinite"/>
  </g>`;
}
const ORIENT_VIEWBOX = '14 0 346 230';
const ORIENT_ILLUSTRATIONS = [
  // Part 1 — placing risk and protective factors on the five-level circles
  `<svg viewBox="${ORIENT_VIEWBOX}" class="po-illus" aria-hidden="true">
    <g transform="translate(250 112)">
      ${[78, 62, 46, 30, 14].map((r, i) => `<circle r="${r}" fill="${['#E6F0F1', '#D3E8EC', '#BFE0E6', '#A9D7E0', '#CFE6CB'][i]}" stroke="#FFFFFF" stroke-width="2"/>`).join('')}
    </g>
    ${orientPill(130, 82, 196, 60, 46, ORIENT_RED_LIGHT, 0)}
    ${orientPill(130, 82, 208, 150, 52, ORIENT_RED, 1)}
    ${orientPill(130, 82, 300, 74, 40, ORIENT_GREEN_LIGHT, 2)}
    ${orientPill(130, 82, 292, 160, 38, ORIENT_GREEN, 3)}
    ${orientTherapist(80, 210, [34, -16], '0 0 0; -16 0 0; 0 0 0')}
  </svg>`,
  // Part 2 — choosing the top risk factors (a star lands on a card, which moves up)
  `<svg viewBox="${ORIENT_VIEWBOX}" class="po-illus" aria-hidden="true">
    <rect x="160" y="22" width="180" height="58" rx="12" fill="#FFFFFF" stroke="${ORIENT_RED}" stroke-width="2" stroke-dasharray="6 5"/>
    <text x="250" y="16" text-anchor="middle" font-size="11" font-weight="800" fill="${ORIENT_RED}" font-family="Nunito, sans-serif">TOP RISK FACTORS</text>
    ${[0, 1, 2].map(i => `<rect x="176" y="${110 + i * 34}" width="148" height="24" rx="12" fill="${ORIENT_RED_LIGHT}"/>`).join('')}
    <g>
      <rect x="176" y="110" width="148" height="24" rx="12" fill="${ORIENT_RED}"/>
      <animateTransform attributeName="transform" type="translate" values="0 0; 0 0; 0 -72; 0 -72; 0 0" keyTimes="0; .25; .5; .9; 1" dur="4s" repeatCount="indefinite"/>
    </g>
    <g transform="translate(330 104)">
      <polygon points="0,-11 3.2,-3.5 11,-3.4 4.8,1.6 7,9.5 0,4.8 -7,9.5 -4.8,1.6 -11,-3.4 -3.2,-3.5" fill="#F5C842" stroke="#B7950B" stroke-width="1">
        <animateTransform attributeName="transform" type="scale" values="0; 1.3; 1; 1; 0" keyTimes="0; .15; .25; .9; 1" dur="4s" repeatCount="indefinite"/>
      </polygon>
    </g>
    ${orientTherapist(90, 210, [40, -26], '0 0 0; -10 0 0; 0 0 0')}
  </svg>`,
  // Part 3 — the Select Interventions screen in miniature: click into the
  // "Type or choose" box under a risk factor, the practice list opens, the
  // highlight moves to one, it's added as an intervention chip, and the
  // protective-factor reminder shows underneath.
  `<svg viewBox="${ORIENT_VIEWBOX}" class="po-illus" aria-hidden="true" font-family="Nunito, sans-serif">
    <rect x="128" y="10" width="226" height="210" rx="14" fill="#FFFFFF" stroke="#E3DCCB" stroke-width="2"/>
    <rect x="142" y="24" width="40" height="16" rx="8" fill="${ORIENT_RED_LIGHT}"/>
    <text x="162" y="35.5" text-anchor="middle" font-size="8.5" font-weight="900" fill="${ORIENT_RED}">RISK</text>
    <text x="190" y="36.5" font-size="13" font-weight="800" fill="#2B2B2B">hopelessness</text>
    <rect x="142" y="50" width="198" height="26" rx="13" fill="#FFFFFF" stroke="#D9D1BF" stroke-width="1.5">
      <animate attributeName="stroke" values="#D9D1BF; #D9D1BF; ${ORIENT_TEAL}; ${ORIENT_TEAL}; #D9D1BF; #D9D1BF" keyTimes="0; .1; .14; .5; .54; 1" dur="6s" repeatCount="indefinite"/>
    </rect>
    <text x="156" y="67" font-size="10.5" font-weight="700" fill="#9A9384">Type or choose a practice…</text>
    <g opacity="0">
      <animate attributeName="opacity" values="0; 0; 1; 1; 0; 0" keyTimes="0; .14; .18; .48; .52; 1" dur="6s" repeatCount="indefinite"/>
      <rect x="142" y="80" width="198" height="86" rx="10" fill="#FFFFFF" stroke="${ORIENT_TEAL}" stroke-width="1.5"/>
      <rect x="148" y="86" width="186" height="22" rx="6" fill="#D6F0F4">
        <animateTransform attributeName="transform" type="translate" values="0 0; 0 0; 0 26; 0 26" keyTimes="0; .26; .34; 1" dur="6s" repeatCount="indefinite"/>
        <animate attributeName="fill" values="#D6F0F4; #D6F0F4; ${ORIENT_TEAL}; #D6F0F4" keyTimes="0; .4; .43; .46" dur="6s" repeatCount="indefinite"/>
      </rect>
      <text x="158" y="101" font-size="10.5" font-weight="700" fill="#2B2B2B">Behavioral Activation</text>
      <text x="158" y="127" font-size="10.5" font-weight="800" fill="#2B2B2B">Problem Solving</text>
      <text x="158" y="153" font-size="10.5" font-weight="700" fill="#2B2B2B">Safety Planning</text>
    </g>
    <g opacity="0">
      <animate attributeName="opacity" values="0; 0; 1; 1; 0" keyTimes="0; .52; .56; .95; 1" dur="6s" repeatCount="indefinite"/>
      <rect x="142" y="84" width="112" height="22" rx="11" fill="#D6F0F4"/>
      <text x="153" y="99" font-size="10.5" font-weight="800" fill="${ORIENT_TEAL_DARK}">Problem Solving</text>
      <path d="M241 91 l6 6 M247 91 l-6 6" stroke="${ORIENT_TEAL_DARK}" stroke-width="1.6" stroke-linecap="round"/>
    </g>
    <g opacity="0">
      <animate attributeName="opacity" values="0; 0; 1; 1; 0" keyTimes="0; .62; .68; .95; 1" dur="6s" repeatCount="indefinite"/>
      <rect x="142" y="150" width="198" height="56" rx="10" fill="#EEF7EC" stroke="#BEE0B7" stroke-width="1.5"/>
      <text x="154" y="168" font-size="8.5" font-weight="900" fill="${ORIENT_GREEN}">PROTECTIVE FACTORS · AMPLIFY</text>
      <rect x="154" y="176" width="74" height="20" rx="10" fill="${ORIENT_GREEN_LIGHT}"/>
      <text x="191" y="190" text-anchor="middle" font-size="9.5" font-weight="800" fill="#2B4A26">close friend</text>
      <rect x="234" y="176" width="92" height="20" rx="10" fill="${ORIENT_GREEN_LIGHT}"/>
      <text x="280" y="190" text-anchor="middle" font-size="9.5" font-weight="800" fill="#2B4A26">plays guitar</text>
    </g>
    <g>
      <path d="M0 0 L0 15 L4 11 L7.5 18 L10 17 L6.5 10 L12 10 Z" fill="#2B2B2B" stroke="#FFFFFF" stroke-width="1.2" stroke-linejoin="round"/>
      <animateTransform attributeName="transform" type="translate"
        values="118 120; 250 60; 250 60; 250 98; 250 124; 250 124; 118 120"
        keyTimes="0; .1; .2; .28; .36; .9; 1" dur="6s" repeatCount="indefinite"/>
    </g>
    ${orientTherapist(66, 214, [34, -18], '0 0 0; -10 0 0; 0 0 0')}
  </svg>`,
  // Part 4 — reviewing the finished plan: the therapist checks over the plan
  // on her clipboard, then it comes out as a PDF to download.
  `<svg viewBox="${ORIENT_VIEWBOX}" class="po-illus" aria-hidden="true" font-family="Nunito, sans-serif">
    <rect x="160" y="34" width="112" height="146" rx="10" fill="#FFFFFF" stroke="${ORIENT_TEAL}" stroke-width="3"/>
    <rect x="192" y="26" width="48" height="16" rx="5" fill="${ORIENT_TEAL}"/>
    ${[0, 1, 2, 3].map(i => `
      <rect x="196" y="${64 + i * 28}" width="62" height="8" rx="4" fill="#E3DCCB"/>
      <path d="M174 ${68 + i * 28} l5 5 l9 -10" stroke="${i < 2 ? ORIENT_RED : ORIENT_GREEN}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="24 60" stroke-dashoffset="28">
        <animate attributeName="stroke-dashoffset" values="28; 28; 0; 0; 28" keyTimes="0; ${(0.04 + i * 0.09).toFixed(2)}; ${(0.12 + i * 0.09).toFixed(2)}; .92; 1" dur="6s" repeatCount="indefinite"/>
      </path>`).join('')}
    <g opacity="0">
      <animateTransform attributeName="transform" type="translate" values="216 110; 216 110; 312 150; 312 150; 312 150" keyTimes="0; .46; .62; .92; 1" dur="6s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0; 0; 1; 1; 0; 0" keyTimes="0; .46; .5; .9; .96; 1" dur="6s" repeatCount="indefinite"/>
      <path d="M-20 -26 H10 L22 -14 V26 H-20 Z" fill="#FFFFFF" stroke="${ORIENT_TEAL_DARK}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M10 -26 V-14 H22" fill="none" stroke="${ORIENT_TEAL_DARK}" stroke-width="2" stroke-linejoin="round"/>
      <rect x="-14" y="-6" width="26" height="12" rx="3" fill="${ORIENT_TEAL}"/>
      <text x="-1" y="3.5" text-anchor="middle" font-size="8.5" font-weight="900" fill="#FFFFFF">PDF</text>
      <path d="M-1 11 V20 M-5 16 L-1 20 L3 16" fill="none" stroke="${ORIENT_TEAL_DARK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <animateTransform attributeName="transform" type="translate" values="0 0; 0 0; 0 3; 0 0; 0 3; 0 0" keyTimes="0; .64; .7; .76; .82; 1" dur="6s" repeatCount="indefinite"/>
      </path>
    </g>
    ${orientTherapist(100, 210, [40, -20], '0 0 0; -8 0 0; 0 0 0')}
  </svg>`,
];

// Which planner steps each part covers (Part 1 = the five levels, …).
ORIENT_ILLUSTRATIONS.forEach((svg, i) => { ORIENT_ILLUSTRATIONS[i] = orientEase(svg); });
const ORIENT_PART_STEPS = [[...RING_ORDER, 'fullMap'], ['topFactors'], ['resourcePlan'], ['review']];

// **double stars** in CMS text mark the words to bold (after escaping, so
// nothing else in the text can turn into markup).
function boldMarks(html) { return String(html).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>'); }

function renderOrientation(data) {
  const p = data.planner;
  const o = p.orientation;
  const el = document.getElementById('plannerOrientationSection');
  if (!o) return;
  const lv = o.levels || {};
  const t = o.tour || {};
  const rings = RING_ORDER.map(k => p.rings.find(r => r.key === k)).filter(Boolean);
  const stripEg = x => String(x || '').replace(/^e\.g\.\s*/i, '');
  const firstRingStep = STEP_KEYS.indexOf(RING_ORDER[0]);

  const ringSvg = `
    <svg viewBox="-4 -4 308 308" class="po-map" role="img" aria-label="Five nested circles: community/structural, school, family, peer, and the client at the center">
      ${rings.map((r, i) => `<circle class="po-ring po-ring-${i + 1}" data-level="${r.key}" cx="150" cy="150" r="${ORIENT_RING_RADII[i]}"><title>${escapeXml(r.label)}</title></circle>`).join('')}
      ${rings.map((r, i) => i < rings.length - 1
        ? `<text class="po-ring-label po-ring-label-${i + 1}" data-level="${r.key}" x="150" y="${150 - ORIENT_RING_RADII[i] + 18}">${escapeXml(r.label)}</text>`
        : `<text class="po-ring-label po-ring-label-${i + 1}" data-level="${r.key}" x="150" y="154">${escapeXml(r.label.replace(/\s*\(.*\)/, ''))}</text>`).join('')}
    </svg>`;

  // The five-level circle map, folded away by default to keep Part 1 simple.
  const levelsBlock = `
    <details class="po-levels">
      <summary class="po-levels-toggle">${icon('ic-layers', 'icon-sm')}${escapeXml(lv.toggleLabel || lv.heading || 'See the five levels')}</summary>
      ${lv.hint ? `<p class="po-hint">${escapeXml(lv.hint)}</p>` : ''}
      <div class="po-levels-layout">
        <div class="po-map-wrap">${ringSvg}</div>
        <div>
          <div class="po-level-chips" role="tablist" aria-label="Levels">
            ${rings.map((r, i) => `<button type="button" class="po-level-chip po-level-chip-${i + 1}" role="tab" data-level="${r.key}" aria-selected="false">${icon(ORIENT_RING_ICONS[r.key] || 'ic-layers', 'icon-xs')}${escapeXml(r.label)}</button>`).join('')}
          </div>
          <div class="po-level-detail" role="tabpanel" aria-live="polite"></div>
        </div>
      </div>
    </details>`;

  const steps = o.steps || [];
  // The planner step names (as in the step bar) and numbers each part covers.
  const STEP_NAMES = { fullMap: (p.fullMap && p.fullMap.stepLabel) || 'Full Map', topFactors: 'Top Factors', resourcePlan: 'Interventions', review: 'Treatment Plan' };
  const stepName = key => STEP_NAMES[key] || (p.rings.find(r => r.key === key) || {}).label || key;
  const partSteps = i => (ORIENT_PART_STEPS[i] || []).map(key => ({ key, num: STEP_KEYS.indexOf(key) + 1 })).filter(x => x.num > 0);

  const stepSlide = (st, i) => {
    const covers = partSteps(i);
    return `
    <div class="po-stepslide">
      <div class="po-stepslide-grid">
        <div>
          <div class="po-stepslide-head">
            <span class="po-step-badge" aria-hidden="true">${icon(st.icon || 'ic-check-circle')}</span>
            <h4>${escapeXml(st.title)}</h4>
          </div>
          ${st.summary ? `<p class="po-step-summary">${boldMarks(escapeXml(st.summary))}</p>` : ''}
          ${(st.bullets || []).length ? `<ul class="po-step-list">${st.bullets.map(x => `<li>${escapeXml(x)}</li>`).join('')}</ul>` : ''}
          ${covers.length ? `
          <div class="po-covers">
            <span class="po-covers-label">${escapeXml(t.coversLabel || 'In the planner')}:</span>
            ${covers.map(c => `<button type="button" class="po-jump" data-goto-step="${c.num - 1}" data-step-key="${c.key}"><b>${icon(STEP_ICONS[c.key] || 'ic-check-circle', 'icon-xs')}</b>${escapeXml(stepName(c.key))}</button>`).join('')}
          </div>` : ''}
        </div>
        <div class="po-illus-wrap">${ORIENT_ILLUSTRATIONS[i] || ''}</div>
      </div>
      ${st.showLevels ? levelsBlock : ''}
      ${i === steps.length - 1 && o.note ? `<p class="po-note">${icon('ic-lock', 'icon-xs')}<span>${escapeXml(o.note)}</span></p>` : ''}
    </div>`;
  };

  // When to use this tool: build the plan over sessions 2–4; by session 4 the
  // plan is ready, and sessions 4–12 follow it. Two cards (the road drawing
  // was removed after the pilot: it confused more than it helped).
  const tl = o.timeline;
  const total = (tl && tl.sessions) || 12;
  const sw = (tl && tl.sessionsWord) || 'Sessions';
  const timelineHtml = tl ? `
    <div class="po-timeline" style="--sessions:${total}; --build-from:${tl.buildFrom}; --build-to:${tl.buildTo}; --follow-to:${total}">
      <div class="po-tl-head">
        ${icon('ic-clock', 'icon-sm')}
        <strong>${escapeXml(tl.heading || '')}</strong>
      </div>
      <div class="po-tl-cards">
        <div class="po-tl-card is-build">
          <span class="po-tl-card-tag">${escapeXml(tl.buildLabel || '')}</span>
          <span class="po-tl-card-range">${escapeXml(sw)} ${tl.buildFrom}–${tl.buildTo}</span>
          <p>${escapeXml(tl.buildText || '')}</p>
        </div>
        <div class="po-tl-card is-follow">
          <span class="po-tl-card-tag">${escapeXml(tl.followLabel || '')}</span>
          <span class="po-tl-card-range">${escapeXml(sw)} ${tl.buildTo}–${total}</span>
          <p>${escapeXml(tl.followText || '')}</p>
        </div>
      </div>
      <p class="sr-only">${escapeXml(tl.srText || '')}</p>
    </div>` : '';

  const slides = steps.map(stepSlide);
  el.innerHTML = `
    <div class="po-tour">
      ${timelineHtml}
      <div class="po-tour-top">
        <ol class="po-stepnav" aria-label="${escapeXml(t.stepsLabel || 'The four steps')}">
          ${steps.map((st, i) => `<li><button type="button" class="po-stepnav-btn" data-slide-to="${i}"><b>${icon(st.icon || 'ic-check-circle', 'icon-xs')}</b><span>${escapeXml(st.shortTitle || st.title)}</span></button></li>`).join('')}
        </ol>
        <button type="button" class="po-skip" data-goto-step="${firstRingStep}">${escapeXml(t.skipLabel || 'Skip intro')} ${icon('i-arrow-right', 'icon-xs')}</button>
      </div>
      ${slides.map((html, i) => `<div class="po-slide" data-slide="${i}" hidden>${html}</div>`).join('')}
      <div class="po-tour-nav">
        <button type="button" class="btn btn-outline po-back">${escapeXml(t.backLabel || 'Back')}</button>
        <span class="po-count" aria-hidden="true">${steps.map((_, i) => `<i data-dot="${i}"></i>`).join('')}</span>
        <button type="button" class="btn btn-primary po-next">${escapeXml(t.nextLabel || 'Next')}</button>
        <button type="button" class="btn btn-primary po-start" data-goto-step="${firstRingStep}">${escapeXml(t.startLabel || 'Start mapping')} ${icon('i-arrow-right', 'icon-xs')}</button>
      </div>
    </div>`;

  // ── slide navigation ──
  let current = 0;
  const show = i => {
    current = Math.max(0, Math.min(slides.length - 1, i));
    el.querySelectorAll('.po-slide').forEach(sl => { sl.hidden = parseInt(sl.dataset.slide, 10) !== current; });
    el.querySelectorAll('.po-stepnav-btn').forEach(btn => {
      const n = parseInt(btn.dataset.slideTo, 10);
      btn.classList.toggle('is-current', n === current);
      btn.classList.toggle('is-done', n < current);
      if (n === current) btn.setAttribute('aria-current', 'step'); else btn.removeAttribute('aria-current');
    });
    el.querySelector('.po-back').style.visibility = current === 0 ? 'hidden' : 'visible';
    const last = current === slides.length - 1;
    el.querySelector('.po-next').hidden = last;
    el.querySelector('.po-start').hidden = !last;
    el.querySelectorAll('.po-count i').forEach(d => d.classList.toggle('is-on', parseInt(d.dataset.dot, 10) === current));
  };
  el.querySelectorAll('.po-stepnav-btn').forEach(btn => {
    btn.addEventListener('click', () => show(parseInt(btn.dataset.slideTo, 10)));
  });
  el.querySelector('.po-back').addEventListener('click', () => show(current - 1));
  el.querySelector('.po-next').addEventListener('click', () => show(current + 1));
  plannerState.showOrientSlide = i => show(i); // the guided design shows one part per stage
  plannerState.resetOrientationTour = () => {
    show(0);
    // replay the timeline animation each time Start Here is shown
    const tlEl = el.querySelector('.po-timeline');
    if (tlEl) { tlEl.classList.remove('is-playing'); void tlEl.offsetWidth; tlEl.classList.add('is-playing'); }
  };
  // Reduced motion: hold every illustration still.
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    el.querySelectorAll('svg.po-illus').forEach(svg => {
      try { svg.pauseAnimations(); svg.setCurrentTime(1.6); } catch (e) { /* ignore */ }
    });
  }
  show(0);

  // ── five levels: click a ring or a level chip to see it (hover previews on the map) ──
  const detail = el.querySelector('.po-level-detail');
  let pinned = RING_ORDER[0];
  function showLevel(key) {
    const r = rings.find(x => x.key === key);
    const idx = rings.indexOf(r);
    el.querySelectorAll('.po-ring, .po-ring-label').forEach(n => {
      n.classList.toggle('is-active', n.dataset.level === key);
      n.classList.toggle('is-dim', n.dataset.level !== key);
    });
    el.querySelectorAll('.po-level-chip').forEach(c => {
      c.classList.toggle('is-active', c.dataset.level === key);
      c.setAttribute('aria-selected', String(c.dataset.level === key));
    });
    detail.className = `po-level-detail po-level-${idx + 1}`;
    detail.innerHTML = `
      <h5>${icon(ORIENT_RING_ICONS[key] || 'ic-layers', 'icon-sm')}${escapeXml(r.label)}</h5>
      ${r.description ? `<p>${escapeXml(r.description)}</p>` : ''}
      <div class="po-examples">
        <span class="po-eg po-eg-protective"><b>${escapeXml(lv.protectiveLabel || p.protectiveColumnLabel)}</b>${escapeXml(stripEg(r.placeholderProtective))}</span>
        <span class="po-eg po-eg-risk"><b>${escapeXml(lv.riskLabel || p.riskColumnLabel)}</b>${escapeXml(stripEg(r.placeholderRisk))}</span>
      </div>`;
  }
  el.querySelectorAll('.po-ring').forEach(ring => {
    ring.addEventListener('mouseenter', () => showLevel(ring.dataset.level));
    ring.addEventListener('mouseleave', () => showLevel(pinned));
    ring.addEventListener('click', () => { pinned = ring.dataset.level; showLevel(pinned); });
  });
  el.querySelectorAll('.po-level-chip').forEach(chip => {
    chip.addEventListener('click', () => { pinned = chip.dataset.level; showLevel(pinned); });
  });
  showLevel(pinned);
}

// ── "File an extension" (Rise portal) — Phase 2 suggests it, Phase 3 offers a button ──
function renderExtensionLinks(p) {
  const ext = p.extension;
  const el3 = document.getElementById('plannerPhase3Extension');
  if (!ext || !ext.href) { el3.hidden = true; return; }
  el3.innerHTML = `${icon('ic-refresh', 'icon-sm')}<span>${escapeXml(ext.phase3Text)}</span>
    <a class="btn btn-primary planner-extension-btn" href="${ext.href}" target="_blank" rel="noopener">${escapeXml(ext.phase3ButtonText)}</a>`;
}

function initPlanner() {
  const layout = document.getElementById('plannerLayout');
  if (!layout) return;

  // ── Ring hover highlight (ring steps and Review alike): hovering a ring's
  // name (left stepper or a row label) spotlights that ring's factors and
  // circle, and fades the rest.
  const reviewHighlightState = { ring: null };

  // On ring steps (1–5), the circles and ring/center wording default to
  // "current ring lit, the rest lighter" even with nothing hovered — hovering
  // a different ring/pill temporarily previews that one instead (see
  // applyRingHighlight, shared with the pill-hover system below).
  function defaultHighlightRing() {
    const stepKey = STEP_KEYS[plannerState.currentStep];
    if (stepKey === 'fullMap') return plannerState.fullMapRing;
    return RING_ORDER.includes(stepKey) ? stepKey : null;
  }
  // The ring that stays lit when nothing is hovered (the Full Map's pick).
  function pinnedRing() {
    return STEP_KEYS[plannerState.currentStep] === 'fullMap' ? plannerState.fullMapRing : null;
  }

  function applyRingHighlight() {
    const hoveredPillRing = pillHighlightState.factorId != null
      ? document.querySelector(`.eco-pill[data-factor-id="${pillHighlightState.factorId}"]`)?.dataset.ring
      : null;
    const ring = hoveredPillRing || reviewHighlightState.ring || defaultHighlightRing();
    const active = !!ring;
    document.querySelectorAll('.planner-ring[data-ring]').forEach(el => {
      el.classList.toggle('is-ring-match', active && el.dataset.ring === ring);
      el.classList.toggle('is-ring-dim', active && el.dataset.ring !== ring);
    });
    document.querySelectorAll('.planner-ring-label[data-ring], .planner-center-label[data-ring], .planner-center-sub[data-ring]').forEach(lbl => {
      lbl.classList.toggle('is-ring-match', active && lbl.dataset.ring === ring);
      lbl.classList.toggle('is-ring-dim', active && lbl.dataset.ring !== ring);
    });
  }

  function applyReviewHighlight(ring) {
    const active = !!ring;
    document.querySelectorAll('.planner-row[data-ring]').forEach(row => {
      row.classList.toggle('is-ring-match', active && row.dataset.ring === ring);
      row.classList.toggle('is-ring-dim', active && row.dataset.ring !== ring);
    });
    document.querySelectorAll('.planner-step-item[data-ring]').forEach(item => {
      const isNonRingStep = NON_RING_STEP_KEYS.includes(item.dataset.ring);
      item.classList.toggle('is-ring-match', active && item.dataset.ring === ring);
      item.classList.toggle('is-ring-dim', active && !isNonRingStep && item.dataset.ring !== ring);
    });
    document.querySelectorAll('.planner-connector[data-ring]').forEach(line => {
      line.classList.toggle('is-ring-match', active && line.dataset.ring === ring);
      line.classList.toggle('is-ring-dim', active && line.dataset.ring !== ring);
    });
    document.querySelectorAll('.eco-pill[data-ring]').forEach(pill => {
      pill.classList.toggle('is-ring-match', active && pill.dataset.ring === ring);
      pill.classList.toggle('is-ring-dim', active && pill.dataset.ring !== ring);
    });
    applyRingHighlight();
  }

  function setReviewHighlight(ring) {
    ring = ring || pinnedRing();
    reviewHighlightState.ring = ring;
    applyReviewHighlight(ring);
  }

  const plannerSection = document.getElementById('planner');
  function ringFromHoverTarget(target) {
    const stepItem = target.closest('.planner-step-item[data-ring]');
    if (stepItem && !NON_RING_STEP_KEYS.includes(stepItem.dataset.ring)) return stepItem.dataset.ring;
    const label = target.closest('.planner-row > label, .planner-ring-label[data-ring]');
    if (label) return label.dataset.ring || label.closest('.planner-row').dataset.ring;
    const ring = target.closest('.planner-ring[data-ring]');
    if (ring) return ring.dataset.ring;
    return null;
  }

  // Hovering one specific pill (anywhere the map shows, not just Review)
  // isolates just that one connector line instead of the whole ring — with
  // several factors in play, it's the only reliable way to tell exactly
  // which line a given bubble belongs to.
  const pillHighlightState = { factorId: null };
  function applyPillHighlight(factorId) {
    const active = factorId != null;
    document.querySelectorAll('.eco-pill[data-factor-id]').forEach(pill => {
      pill.classList.toggle('is-pill-match', active && pill.dataset.factorId === String(factorId));
      pill.classList.toggle('is-pill-dim', active && pill.dataset.factorId !== String(factorId));
    });
    document.querySelectorAll('.planner-connector[data-factor-id]').forEach(line => {
      line.classList.toggle('is-pill-match', active && line.dataset.factorId === String(factorId));
      line.classList.toggle('is-pill-dim', active && line.dataset.factorId !== String(factorId));
    });

    // Also spotlight the ring this pill belongs to — same is-ring-match/
    // is-ring-dim treatment as hovering that ring/layer directly, just
    // triggered from the pill instead (shared with applyReviewHighlight;
    // falls back to the step's default ring when no pill is hovered).
    applyRingHighlight();
  }
  function setPillHighlight(factorId) {
    pillHighlightState.factorId = factorId;
    applyPillHighlight(factorId);
  }

  if (plannerSection) {
    plannerSection.addEventListener('mouseover', e => {
      const pill = e.target.closest('.eco-pill[data-factor-id]');
      if (pill) { setPillHighlight(pill.dataset.factorId); return; }
      const ring = ringFromHoverTarget(e.target);
      if (ring) setReviewHighlight(ring);
    });
    plannerSection.addEventListener('mouseout', e => {
      const pill = e.target.closest('.eco-pill[data-factor-id]');
      if (pill) { if (!pill.contains(e.relatedTarget)) setPillHighlight(null); return; }
      const hoverable = e.target.closest('.planner-step-item[data-ring], .planner-row > label, .planner-ring-label[data-ring], .planner-ring[data-ring]');
      if (!hoverable || hoverable.contains(e.relatedTarget)) return;
      setReviewHighlight(null);
    });
    plannerSection.addEventListener('focusin', e => {
      const stepItem = e.target.closest('.planner-step-item[data-ring]');
      if (stepItem && !NON_RING_STEP_KEYS.includes(stepItem.dataset.ring)) setReviewHighlight(stepItem.dataset.ring);
    });
    plannerSection.addEventListener('focusout', e => {
      if (e.target.closest('.planner-step-item[data-ring]')) setReviewHighlight(null);
    });
  }

  // Rebuilds the whole map SVG from current state and re-applies whatever
  // hover highlight was active — this one call replaces the old separate
  // chip-render / ring-color / connector-line / current-step-indicator steps,
  // since the entire map now regenerates together as a single unit.
  function renderEcoMap() {
    const container = document.getElementById('plannerEcoMap');
    if (!container) return;
    const stepKey = STEP_KEYS[plannerState.currentStep];
    const locked = stepKey === 'review' || stepKey === 'fullMap';
    const currentRing = RING_ORDER.includes(stepKey) ? stepKey : null;
    const onReview = stepKey === 'review';
    // Original design: a level step shows only that level's factors. Four-stage
    // design: the whole map stays in view, with the level being mapped lit.
    container.innerHTML = buildEcoMapSvg({ currentRing, locked, idPrefix: 'live',
      onlyCurrentRing: !!currentRing && !isStagesDesign(), onlyTopFactors: onReview });
    // The Treatment Plan's map shows the top risk factors only.
    document.getElementById('plannerEcoMapRiskTitle').textContent = onReview ? (p.ecoMapTopRiskLabel || 'Top Risk Factors') : p.ecoMapRiskLabel;
    document.getElementById('plannerEcoMapProtectiveTitle').textContent = onReview ? (p.ecoMapTopProtectiveLabel || 'Top Protective Factors') : p.ecoMapProtectiveLabel;
    if (onReview && !selectedTopContributors().length && !topProtectiveFactors().length) {
      container.insertAdjacentHTML('beforeend', `<p class="planner-ecomap-empty">${escapeXml(p.ecoMapTopEmpty || 'No top factors chosen yet. Choose them in Top Factors to see them on the map.')}</p>`);
    }
    applyReviewHighlight(reviewHighlightState.ring);
    applyPillHighlight(pillHighlightState.factorId);
    renderStagesState(); // keeps the level chips' factor counts current
    updateExampleChips();
  }
  // Simple design: a chip shows as picked while that factor is on the map.
  function updateExampleChips() {
    document.querySelectorAll('.planner-example-chip').forEach(chip => {
      const { ring, valence, text } = chip.dataset;
      const on = plannerState.factors[ring][valence].some(f => f.text.toLowerCase() === text.toLowerCase());
      chip.classList.toggle('is-on', on);
      chip.setAttribute('aria-pressed', String(on));
      chip.querySelector('svg use').setAttribute('href', on ? '#ic-check-circle' : '#i-plus');
    });
  }
  // Simple design: one Tips button shows or hides the longer orientation text.
  function setSimpleTips(on) {
    const sg = plannerState.data.planner.stages || {};
    document.body.classList.toggle('simple-show-tips', on);
    const btn = document.getElementById('plannerTipsBtn');
    btn.setAttribute('aria-expanded', String(on));
    btn.innerHTML = `<span aria-hidden="true">?</span>${escapeXml(on ? (sg.hideTipsLabel || 'Hide tips') : (sg.tipsLabel || 'Tips'))}`;
  }
  document.getElementById('plannerTipsBtn').addEventListener('click', () => setSimpleTips(!document.body.classList.contains('simple-show-tips')));

  function updateGenerateState() {
    const any = RING_ORDER.some(r => plannerState.factors[r].risk.length || plannerState.factors[r].protective.length);
    const onOrientation = STEP_KEYS[plannerState.currentStep] === 'orientation';
    document.getElementById('plannerEmptyState').style.display = any || onOrientation ? 'none' : 'block';
  }

  // ── Wizard: one ecological level per step, full map only on Review ──
  const p = plannerState.data.planner;

  function renderStepperState() {
    document.querySelectorAll('.planner-step-item').forEach(item => {
      const i = parseInt(item.dataset.stepIndex, 10);
      item.classList.toggle('is-current', i === plannerState.currentStep);
      item.classList.toggle('is-done', i < plannerState.currentStep);
      item.classList.add('is-clickable'); // free navigation — every step is reachable at any time
    });
  }

  // The four-stage road and the level chips (four-stage design only).
  function renderStagesState() {
    if (!isStagesDesign()) return;
    const stepKey = STEP_KEYS[plannerState.currentStep];
    const cur = stageIndexForStep(stepKey);
    const road = document.getElementById('plannerStages');
    road.style.setProperty('--stage', cur);
    road.querySelectorAll('.ps-stop').forEach(btn => {
      const i = parseInt(btn.dataset.stage, 10);
      btn.classList.toggle('is-current', i === cur);
      btn.classList.toggle('is-done', i < cur);
      if (i === cur) btn.setAttribute('aria-current', 'step'); else btn.removeAttribute('aria-current');
    });
    road.querySelector('.ps-current-desc').textContent = stageText(cur).description;
    if (isGuidedDesign()) renderGuideState(cur);
    document.querySelectorAll('.planner-level-chip').forEach(chip => {
      const ring = chip.dataset.ring;
      const n = plannerState.factors[ring].risk.length + plannerState.factors[ring].protective.length;
      chip.classList.toggle('is-current', ring === stepKey);
      if (ring === stepKey) chip.setAttribute('aria-current', 'true'); else chip.removeAttribute('aria-current');
      const count = chip.querySelector('.plc-count');
      count.hidden = !n;
      count.textContent = n;
    });
  }

  // Guided design: show this stage's part of the orientation above its tools.
  function renderGuideState(cur) {
    if (plannerState.showOrientSlide) plannerState.showOrientSlide(cur);
    updateGuideSummary();
  }
  // The guide's fold bar names the stage.
  function updateGuideSummary() {
    const sg = plannerState.data.planner.stages || {};
    const cur = stageIndexForStep(STEP_KEYS[plannerState.currentStep]);
    // In the hosted panel, the panel's own heading says what it is, so the
    // guide is just labelled with the stage.
    document.getElementById('plannerGuideSummary').textContent = isHostedDesign()
      ? stageText(Math.max(0, cur)).title
      : `${sg.guideLabel || 'How this stage works'}: ${stageText(Math.max(0, cur)).title}`;
  }

  // Back/Next: one step at a time in the original design; in the four-stage
  // design, the five levels and then each stage in turn.
  function neighborStep(index, dir) {
    if (!isStagesDesign()) return Math.max(0, Math.min(STEP_KEYS.length - 1, index + dir));
    const pos = STAGES_FLOW.indexOf(STEP_KEYS[index]);
    return STEP_KEYS.indexOf(STAGES_FLOW[Math.max(0, Math.min(STAGES_FLOW.length - 1, pos + dir))]);
  }

  function applyPlannerDesign(design) {
    plannerState.design = PLANNER_DESIGNS.includes(design) ? design : DEFAULT_PLANNER_DESIGN;
    const stages = isStagesDesign();
    document.getElementById('planner').classList.toggle('is-stages-design', stages);
    // On <body> so the page header above the tool can slim down too.
    document.body.classList.toggle('is-minimal-design', isMinimalDesign());
    document.body.classList.toggle('is-calm-design', plannerState.design === 'simpleCalm');
    document.body.classList.toggle('is-simple-design', isSimpleDesign());
    document.getElementById('plannerTipsBtn').hidden = !isSimpleDesign();
    if (isSimpleDesign()) { document.getElementById('plannerGuide').open = true; setSimpleTips(false); }
    const guided = isGuidedDesign();
    document.getElementById('planner').classList.toggle('is-guided-design', guided);
    document.getElementById('plannerStepper').hidden = stages;
    document.getElementById('plannerStages').hidden = !stages;
    document.getElementById('plannerGuide').hidden = !guided;
    document.getElementById('plannerGuideTimeline').hidden = !guided;
    document.getElementById('plannerDesignSelect').value = plannerState.design;
    const details = document.getElementById('plannerOrientDetails');
    const orient = document.getElementById('plannerOrientationSection');
    details.hidden = !stages || guided;
    // Start Here moves to the top of the page in the four-stage design; in the
    // guided design it's split across the stages (one part each), with its
    // timeline above the road.
    if (guided) document.getElementById('plannerGuideSlot').appendChild(orient);
    else if (stages) document.getElementById('plannerOrientSlot').appendChild(orient);
    else document.getElementById('plannerLevelChips').after(orient);
    // Side by side: the timeline and this stage's guide move into the left column.
    const side = isSideDesign();
    document.getElementById('planner').classList.toggle('is-side-design', side);
    document.getElementById('planner').classList.toggle('is-hosted-design', isHostedDesign());
    document.getElementById('plannerSideHeading').hidden = !isHostedDesign();
    const sideCol = document.getElementById('plannerSide');
    const guideTimeline = document.getElementById('plannerGuideTimeline');
    const guide = document.getElementById('plannerGuide');
    sideCol.hidden = !side;
    if (side) {
      sideCol.append(guide, guideTimeline); // this stage's guide first, then when to use the tool
      guide.open = true;
      // The stage tabs sit over the activity column only, so they don't read as
      // the heading of the guide beside it.
      document.getElementById('plannerActivity').prepend(document.querySelector('.planner-stepper-row'));
    } else {
      document.getElementById('plannerBody').before(document.querySelector('.planner-stepper-row'));
      document.querySelector('.planner-stepper-row').before(guideTimeline);
      document.getElementById('plannerOrderNote').before(guide);
    }
    const timeline = orient.querySelector('.po-timeline') || document.querySelector('#plannerGuideTimeline .po-timeline');
    if (timeline) {
      if (guided) document.getElementById('plannerGuideTimeline').appendChild(timeline);
      else orient.querySelector('.po-tour').prepend(timeline);
    }
    try { localStorage.setItem(PLANNER_DESIGN_KEY, plannerState.design); } catch (e) { /* ignore */ }
  }

  // When you move to another step from further down the page, bring the new
  // step's start up to just under the sticky step bar (no jump if it's already
  // in view, e.g. on first load).
  function scrollToStepStart() {
    if (plannerState.initialRender) return;
    const header = document.getElementById('plannerStepHeader');
    const bar = document.querySelector('.planner-stepper-row');
    const navH = document.getElementById('mainNav').offsetHeight;
    const offset = navH + (getComputedStyle(bar).position === 'sticky' ? bar.offsetHeight : 0) + 12;
    const top = header.getBoundingClientRect().top;
    if (top < offset || top > window.innerHeight * 0.6) {
      window.scrollTo({ top: window.scrollY + top - offset, behavior: 'smooth' });
    }
  }

  function goToStep(index) {
    if (index < 0 || index > STEP_KEYS.length - 1) return;
    const stages = isStagesDesign();
    // The four-stage design has no Start Here or Full Map step: Start Here is
    // at the top of the page, and the map is always whole while mapping.
    if (stages && STEP_KEYS[index] === 'orientation') index = STEP_KEYS.indexOf(RING_ORDER[0]);
    if (stages && STEP_KEYS[index] === 'fullMap') index = STEP_KEYS.indexOf(RING_ORDER[RING_ORDER.length - 1]);
    plannerState.currentStep = index;
    plannerState.furthestStep = Math.max(plannerState.furthestStep, index);

    const stepKey = STEP_KEYS[index];
    const isRingStep = RING_ORDER.includes(stepKey);
    const isOrientation = stepKey === 'orientation';
    const isFullMapStep = stepKey === 'fullMap';
    const isTopFactorsStep = stepKey === 'topFactors';
    const isResourcePlanStep = stepKey === 'resourcePlan';
    const onReview = stepKey === 'review';
    if (isRingStep) plannerState.lastRing = stepKey;

    reviewHighlightState.ring = null;
    applyReviewHighlight(null);

    // Only an actual ring step narrows the risk/protective rows down to one
    // ring — every other step (including the two curation steps) shows the
    // full map as context, with its own module appearing beneath it.
    document.querySelectorAll('.planner-row').forEach(row => {
      row.classList.toggle('step-hidden', isRingStep && row.dataset.ring !== stepKey);
    });

    // Start Here has its own Back/Next inside the tour, so the planner's own nav stays out of the way.
    document.getElementById('plannerStepNav').hidden = onReview || isOrientation;
    if (isOrientation && plannerState.resetOrientationTour) plannerState.resetOrientationTour();
    document.getElementById('plannerActions').hidden = !onReview;
    document.getElementById('plannerDownloadHint').hidden = !onReview;
    document.getElementById('plannerEmailHint').hidden = !onReview;
    // The generated plan only belongs on Review — once you've generated it,
    // it shouldn't keep trailing along at the bottom of every other step.
    document.getElementById('plannerOutput').hidden = !(onReview && plannerState.hasGenerated);
    // The add-factor forms only belong on ring steps — Review has nothing left
    // to add, and both curation steps (Top Factors, Resources) stand on their own.
    document.getElementById('plannerLayout').hidden = !isRingStep;
    // The ecological map belongs on ring steps and Review — both curation
    // steps (Top Factors, Resources) stand on their own without it. Its
    // "Phase 1" header only belongs on Review, since steps 1–5 already have
    // their own per-ring step header above.
    document.getElementById('plannerEcoMapWrap').hidden = isOrientation || isTopFactorsStep || isResourcePlanStep;
    document.getElementById('plannerEcoMapWrap').classList.toggle('is-fullmap', isFullMapStep);
    document.getElementById('plannerFullMapPanel').hidden = !isFullMapStep;
    document.getElementById('plannerOrientationSection').hidden = !isOrientation && !stages;
    // Smaller map while entering factors, so the whole step (and the sticky
    // step bar) fits on screen; full size on the Treatment Plan.
    document.getElementById('plannerEcoMapWrap').classList.toggle('is-compact', isRingStep && (!stages || isMinimalDesign()));
    document.getElementById('plannerLevelChips').hidden = !(stages && isRingStep);
    document.getElementById('plannerTopFactorsSection').hidden = !isTopFactorsStep;
    document.getElementById('plannerResourcePlanSection').hidden = !isResourcePlanStep;

    if (isTopFactorsStep) renderTopFactorsStep();
    if (isFullMapStep) renderFullMapPanel();
    if (isResourcePlanStep) renderInterventionStep();

    // Review gets the same "Step X of Y: Label" header as every other step —
    // no separate custom heading/intro. The last three steps conclude the
    // mapping activity as three named phases.
    // No step numbers in the titles (only session numbers appear in the tool).
    let title, hint, definition = '';
    if (isOrientation) {
      title = (p.orientation && p.orientation.title) || 'Start Here';
      hint = (p.orientation && p.orientation.hint) || '';
    } else if (onReview) {
      title = stages ? stageText(3).title : 'Treatment Plan';
      hint = '';
    } else if (isRingStep) {
      const ringData = p.rings.find(r => r.key === stepKey);
      title = stages ? `${stageText(0).title}: ${ringData.label}` : ringData.label;
      hint = stages ? ((p.stages && p.stages.mapHint) || p.stepHint) : p.stepHint;
      definition = ringData.description || '';
    } else if (isFullMapStep) {
      const fm = p.fullMap || {};
      title = fm.title || 'Your Full Map';
      hint = fm.hint || 'Here is everything you mapped, all five levels together. Click a circle to see the factors in it.';
    } else if (isTopFactorsStep) {
      title = 'Identify Top Factors Impacting the Client';
      hint = p.topFactorsHint || 'Drag, or click, the risk factors most tied to your client\'s suicidal thoughts and behaviors into the boxes below. These become your treatment targets.';
    } else {
      title = 'Select Interventions';
      hint = p.interventionsHint || 'Type to choose a strategy or practice for each top risk factor below, or write in your own. Add as many as you need per factor.';
    }
    // Minimal design: the title only (the road already names the stage).
    if (isMinimalDesign()) {
      hint = ''; definition = '';
      if (isRingStep) title = p.rings.find(r => r.key === stepKey).label;
      // Simple: every other stage's title is just its name.
      if (isSimpleDesign() && !isRingStep) title = stageText(stageIndexForStep(stepKey)).title;
    }
    document.getElementById('plannerStepTitle').textContent = title;
    // Each level's definition comes from the same planner.rings[].description
    // used on Start Here, so it's written (and edited in the CMS) once.
    const defEl = document.getElementById('plannerStepDefinition');
    defEl.textContent = definition;
    defEl.hidden = !definition;
    document.getElementById('plannerOrderNote').hidden = !isRingStep || !p.levelOrderNote || isMinimalDesign();
    document.getElementById('plannerStepHint').textContent = hint;
    document.getElementById('plannerStepHint').hidden = !hint;

    if (!onReview) {
      document.getElementById('plannerBackBtn').hidden = neighborStep(index, -1) === index;
      // The step right before Review doubles as "Generate" — one click both
      // reviews and generates the plan, instead of a separate button on Review.
      let nextLabel = index === STEP_KEYS.length - 2 ? p.generateButtonLabel : p.nextButtonLabel;
      if (stages && isRingStep) {
        // Mapping walks the levels in order, then moves on to the next stage.
        const nextKey = STEP_KEYS[neighborStep(index, 1)];
        nextLabel = RING_ORDER.includes(nextKey)
          ? `${(p.stages && p.stages.nextLevelLabel) || 'Next level'}: ${plannerState.ringLabelByKey[nextKey] || nextKey}`
          : `${p.nextButtonLabel || 'Next'}: ${stageText(1).title}`;
      }
      document.getElementById('plannerNextBtn').textContent = nextLabel;
    }

    renderStepperState();
    renderStagesState();
    updateGenerateState();
    scrollToStepStart();
    renderEcoMap();
    persistPlannerState();

    // Review IS the generated output now — keep it current every time you land here.
    if (onReview) generatePlan();
  }

  // The factor rows stay visible (as reference) on both curation steps, so
  // adding/removing a factor from there must refresh whichever
  // curation step is currently showing — otherwise its pool goes stale.
  function refreshActiveCurationStep() {
    const key = STEP_KEYS[plannerState.currentStep];
    if (key === 'topFactors') renderTopFactorsStep();
    if (key === 'resourcePlan') renderInterventionStep();
    if (key === 'fullMap') renderFullMapPanel();
    // Review shows the generated plan directly, so an edit made there (the
    // factor rows stay visible/editable on Review) needs to regenerate it.
    if (key === 'review') generatePlan();
  }

  function addFactor(ring, valence, text) {
    text = text.trim();
    if (!text) return;
    plannerState.factors[ring][valence].push({ id: plannerState.nextFactorId++, text });
    renderEcoMap();
    updateGenerateState();
    refreshActiveCurationStep();
    persistPlannerState();
  }

  function removeFactor(ring, valence, index) {
    const removed = plannerState.factors[ring][valence][index];
    plannerState.factors[ring][valence].splice(index, 1);
    // A removed factor can't stay picked as a top contributor.
    if (removed) {
      const slots = plannerState.topContributors[valence];
      const slotIndex = slots.indexOf(removed.id);
      if (slotIndex !== -1) slots[slotIndex] = null;
    }
    renderEcoMap();
    updateGenerateState();
    refreshActiveCurationStep();
    persistPlannerState();
  }

  layout.querySelectorAll('.planner-add-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const { ring, valence } = btn.dataset;
      const input = layout.querySelector(`.planner-input[data-ring="${ring}"][data-valence="${valence}"]`);
      addFactor(ring, valence, input.value);
      input.value = '';
      input.focus();
    });
  });

  // Picking a common example adds it (unless it's already on the map), then resets.
  layout.addEventListener('click', e => {
    const chip = e.target.closest('.planner-example-chip');
    if (!chip) return;
    const { ring, valence, text } = chip.dataset;
    const idx = plannerState.factors[ring][valence].findIndex(f => f.text.toLowerCase() === text.toLowerCase());
    if (idx > -1) removeFactor(ring, valence, idx);
    else addFactor(ring, valence, text);
  });

  layout.querySelectorAll('.planner-example-select').forEach(sel => {
    sel.addEventListener('change', () => {
      const { ring, valence } = sel.dataset;
      const text = sel.value;
      if (text && !plannerState.factors[ring][valence].some(f => f.text.toLowerCase() === text.toLowerCase())) {
        addFactor(ring, valence, text);
      }
      sel.value = '';
    });
  });

  layout.querySelectorAll('.planner-input').forEach(input => {
    input.addEventListener('keydown', e => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      addFactor(input.dataset.ring, input.dataset.valence, input.value);
      input.value = '';
    });
  });

  const ecoMapEl = document.getElementById('plannerEcoMap');
  if (ecoMapEl) {
    ecoMapEl.addEventListener('click', e => {
      const removeBtn = e.target.closest('.eco-pill-remove');
      if (removeBtn) {
        removeFactor(removeBtn.dataset.ring, removeBtn.dataset.valence, parseInt(removeBtn.dataset.index, 10));
        return;
      }
      // Full Map: clicking a circle (its band, label or a factor in it)
      // shows that level's factors underneath. The center bubble is the client's.
      // Four-stage design, while mapping: clicking a circle picks that level.
      const key = STEP_KEYS[plannerState.currentStep];
      const picksLevel = isStagesDesign() && RING_ORDER.includes(key);
      if (key !== 'fullMap' && !picksLevel) return;
      const hit = e.target.closest('[data-ring], .planner-stb');
      const ring = hit ? (hit.dataset.ring || 'client') : null;
      if (!ring) return;
      if (picksLevel) { if (ring !== key) goToStep(STEP_KEYS.indexOf(ring)); }
      else pickFullMapRing(ring);
    });
  }

  // ── Step: Full Map — every level together. Picking a level lights it on
  // the map and lists its risk and protective factors (nothing to select). ──
  function pickFullMapRing(ring) {
    plannerState.fullMapRing = ring;
    renderFullMapPanel();
    setReviewHighlight(ring);
  }
  function renderFullMapPanel() {
    const panel = document.getElementById('plannerFullMapPanel');
    if (!panel) return;
    const fm = p.fullMap || {};
    const ring = plannerState.fullMapRing;
    const ringData = ring ? p.rings.find(r => r.key === ring) : null;
    const listFor = valence => {
      const items = ring ? plannerState.factors[ring][valence] : [];
      const label = valence === 'risk' ? (fm.riskLabel || 'Risk factors') : (fm.protectiveLabel || 'Protective factors');
      return `<div class="fullmap-col fullmap-col-${valence}">
        <h5>${escapeXml(label)}</h5>
        ${items.length
          ? `<ul>${items.map(f => `<li class="planner-chip planner-chip-${valence}"><span class="planner-chip-text">${escapeXml(f.text)}</span></li>`).join('')}</ul>`
          : `<p class="fullmap-none">${escapeXml(fm.noneLabel || 'None mapped at this level.')}</p>`}
      </div>`;
    };
    panel.innerHTML = `
      <div class="fullmap-levels" role="group" aria-label="${escapeXml(fm.levelsLabel || 'Levels')}">
        ${RING_ORDER.map(key => {
          const r = p.rings.find(x => x.key === key);
          const count = plannerState.factors[key].risk.length + plannerState.factors[key].protective.length;
          return `<button type="button" class="fullmap-level${key === ring ? ' is-active' : ''}" data-fullmap-ring="${key}" aria-pressed="${key === ring}">${icon(ORIENT_RING_ICONS[key] || 'ic-layers', 'icon-xs')}${escapeXml(r ? r.label : key)}<span class="fullmap-count">${count}</span></button>`;
        }).join('')}
      </div>
      <div class="fullmap-detail" aria-live="polite">
        ${ringData ? `
          <h4>${escapeXml(ringData.label)}</h4>
          ${ringData.description ? `<p class="fullmap-def">${escapeXml(ringData.description)}</p>` : ''}
          <div class="fullmap-cols">${VALENCE_ORDER.map(listFor).join('')}</div>`
        : `<p class="fullmap-prompt">${icon('ic-layers', 'icon-sm')}${escapeXml(fm.prompt || 'Click a circle on the map, or a level above, to see the factors in it.')}</p>`}
      </div>`;
  }
  document.getElementById('plannerFullMapPanel').addEventListener('click', e => {
    const btn = e.target.closest('[data-fullmap-ring]');
    if (btn) pickFullMapRing(btn.dataset.fullmapRing);
  });

  // ── Step: Top Contributors — drag (or click) the top 3 risk and top 3
  // protective factors, pooled from every ring, into the selected slots. ──
  function findFactorById(valence, id) {
    for (const ring of RING_ORDER) {
      const f = plannerState.factors[ring][valence].find(x => x.id === id);
      if (f) return { ...f, ring, ringLabel: plannerState.ringLabelByKey[ring] };
    }
    return null;
  }

  function renderTopFactorsStep() {
    const section = document.getElementById('plannerTopFactorsSection');
    if (!section) return;

    const poolChipHtml = f => `
      <span class="planner-chip planner-chip-${f.valence} planner-pool-chip" draggable="true" data-id="${f.id}" data-valence="${f.valence}">
        <span class="planner-chip-text">${f.text}</span>
        <span class="planner-chip-ring-tag">${f.ringLabel}</span>
      </span>`;

    TOP_PICK_VALENCES.forEach(valence => {
      const slots = plannerState.topContributors[valence];
      const selectedIds = new Set(slots.filter(id => id !== null));
      const pool = [];
      RING_ORDER.forEach(ring => {
        plannerState.factors[ring][valence].forEach(f => {
          if (!selectedIds.has(f.id)) pool.push({ ...f, valence, ring, ringLabel: plannerState.ringLabelByKey[ring] });
        });
      });

      const poolEl = document.getElementById(valence === 'risk' ? 'plannerRiskPool' : 'plannerProtectivePool');
      poolEl.innerHTML = pool.length
        ? pool.map(poolChipHtml).join('')
        : `<p class="planner-pool-empty">${RING_ORDER.some(r => plannerState.factors[r][valence].length)
            ? `All your ${valence === 'risk' ? 'risk' : 'protective'} factors are selected below.`
            : `No ${valence === 'risk' ? 'risk' : 'protective'} factors entered yet — add some in the steps above.`}</p>`;

      const slotsEl = document.getElementById(valence === 'risk' ? 'plannerRiskSlots' : 'plannerProtectiveSlots');
      slotsEl.innerHTML = slots.map((id, i) => {
        const found = id !== null ? findFactorById(valence, id) : null;
        if (!found) {
          // The original 3 slots are a permanent floor and stay empty-but-
          // present; a 4th+ empty slot (e.g. right after clicking "+") can
          // be removed outright so an accidental add is easy to undo.
          const removable = i >= 3;
          return `<div class="planner-slot" data-valence="${valence}" data-slot-index="${i}">
            <span class="planner-slot-num">${i + 1}</span>
            <span class="planner-slot-hint">Drag or click a ${valence === 'risk' ? 'risk' : 'protective'} factor</span>
            ${removable ? `<button type="button" class="planner-chip-remove" data-clear-slot="${valence}:${i}" aria-label="Remove this slot">${icon('i-x', 'icon-xs')}</button>` : ''}
          </div>`;
        }
        // A selected factor can be reordered: drag it onto another slot, or
        // use its up/down buttons (keyboard and screen-reader friendly).
        const lastFilled = slots.reduce((m, sid, j) => (sid !== null ? j : m), -1);
        const firstFilled = slots.findIndex(sid => sid !== null);
        return `<div class="planner-slot is-filled" draggable="true" data-valence="${valence}" data-slot-index="${i}" data-factor-id="${found.id}">
          <span class="planner-slot-num">${i + 1}</span>
          <span class="planner-slot-order">
            <button type="button" class="planner-slot-move" data-slot-move="${valence}:${i}:-1" aria-label="Move up: ${escapeXml(found.text)}"${i === firstFilled ? ' disabled' : ''}>${icon('i-arrow-up', 'icon-xs')}</button>
            <button type="button" class="planner-slot-move" data-slot-move="${valence}:${i}:1" aria-label="Move down: ${escapeXml(found.text)}"${i === lastFilled ? ' disabled' : ''}>${icon('i-arrow-down', 'icon-xs')}</button>
          </span>
          <span class="planner-chip planner-chip-${valence}">
            <span class="planner-chip-text">${found.text}</span>
            <span class="planner-chip-ring-tag">${found.ringLabel}</span>
            <button type="button" class="planner-chip-remove" data-clear-slot="${valence}:${i}" aria-label="Remove">${icon('i-x', 'icon-xs')}</button>
          </span>
        </div>`;
      }).join('') + `
        <button type="button" class="planner-add-slot-btn" data-add-slot="${valence}">${icon('i-plus', 'icon-xs')} Add another ${valence === 'risk' ? 'risk' : 'protective'} factor</button>`;
    });
    // What to do with the top protective factors.
    document.getElementById('plannerTopProtectiveActions').innerHTML = protectiveActionsHtml();
  }

  function placeTopContributor(valence, factorId, slotIndex) {
    const slots = plannerState.topContributors[valence];
    if (slots.includes(factorId)) return;
    let targetIndex = slotIndex !== undefined ? slotIndex : slots.indexOf(null);
    // No empty slot (specific or otherwise) — grow a new one for this pick,
    // so dropping/clicking a 4th+ factor always works, not just the first 3.
    if (targetIndex === -1 || targetIndex === undefined) targetIndex = slots.length;
    slots[targetIndex] = factorId;
    renderTopFactorsStep();
    persistPlannerState();
  }

  // Clearing one of the original 3 slots just empties it (that floor always
  // shows); clearing a 4th+ slot removes it entirely.
  function clearTopContributor(valence, slotIndex) {
    const slots = plannerState.topContributors[valence];
    if (slotIndex >= 3) slots.splice(slotIndex, 1);
    else slots[slotIndex] = null;
    renderTopFactorsStep();
    persistPlannerState();
  }

  // Reorder the selected top factors within one list. Moving onto a filled
  // slot swaps the two; the Treatment Plan's order follows (and vice versa).
  function moveTopSlot(valence, from, to) {
    const slots = plannerState.topContributors[valence];
    if (to < 0 || to >= slots.length || from === to || slots[from] === null) return false;
    [slots[from], slots[to]] = [slots[to], slots[from]];
    if (TOP_VALENCES.includes(valence)) syncPlanOrderFromSlots(valence);
    renderTopFactorsStep();
    persistPlannerState();
    return true;
  }
  // Step 7 → Treatment Plan: that list's plan order becomes the slot order.
  function syncPlanOrderFromSlots(valence) {
    const ids = plannerState.topContributors[valence].filter(id => id !== null);
    const others = TOP_VALENCES.filter(v => v !== valence);
    const byValence = {};
    others.forEach(v => { byValence[v] = topFactorGroup(v).map(f => f.id); });
    byValence[valence] = ids;
    plannerState.planOrder = TOP_VALENCES.flatMap(v => byValence[v]);
  }

  function addTopFactorSlot(valence) {
    plannerState.topContributors[valence].push(null);
    renderTopFactorsStep();
    persistPlannerState();
  }

  const topFactorsSection = document.getElementById('plannerTopFactorsSection');
  if (topFactorsSection) {
    topFactorsSection.addEventListener('click', e => {
      const clearBtn = e.target.closest('[data-clear-slot]');
      if (clearBtn) {
        const [valence, idx] = clearBtn.dataset.clearSlot.split(':');
        clearTopContributor(valence, parseInt(idx, 10));
        return;
      }
      const moveBtn = e.target.closest('[data-slot-move]');
      if (moveBtn) {
        if (moveBtn.disabled) return;
        const [valence, idx, dir] = moveBtn.dataset.slotMove.split(':');
        const from = parseInt(idx, 10), step = parseInt(dir, 10);
        // skip past empty slots so a move always lands on the next selected factor
        const slots = plannerState.topContributors[valence];
        let to = from + step;
        while (to >= 0 && to < slots.length && slots[to] === null) to += step;
        if (to < 0 || to >= slots.length) return;
        const id = slots[from];
        if (moveTopSlot(valence, from, to)) {
          const again = topFactorsSection.querySelector(`.planner-slot[data-factor-id="${id}"] [data-slot-move$=":${step}"]`);
          const other = topFactorsSection.querySelector(`.planner-slot[data-factor-id="${id}"] [data-slot-move$=":${-step}"]`);
          (again && !again.disabled ? again : other)?.focus();
          const announce = document.getElementById('plannerReorderAnnounce');
          const f = findFactorById(valence, id);
          if (announce && f) announce.textContent = `Moved "${f.text}" to position ${to + 1}.`;
        }
        return;
      }
      const addSlotBtn = e.target.closest('[data-add-slot]');
      if (addSlotBtn) { addTopFactorSlot(addSlotBtn.dataset.addSlot); return; }
      const poolChip = e.target.closest('.planner-pool-chip');
      if (poolChip) placeTopContributor(poolChip.dataset.valence, parseInt(poolChip.dataset.id, 10));
    });
    topFactorsSection.addEventListener('dragstart', e => {
      const slotEl = e.target.closest('.planner-slot.is-filled');
      if (slotEl) {
        e.dataTransfer.setData('text/plain', JSON.stringify({ valence: slotEl.dataset.valence, fromSlot: parseInt(slotEl.dataset.slotIndex, 10) }));
        e.dataTransfer.effectAllowed = 'move';
        slotEl.classList.add('is-dragging');
        return;
      }
      const chip = e.target.closest('.planner-pool-chip');
      if (!chip) return;
      e.dataTransfer.setData('text/plain', JSON.stringify({ id: parseInt(chip.dataset.id, 10), valence: chip.dataset.valence }));
      e.dataTransfer.effectAllowed = 'move';
    });
    // Dropping anywhere in a valence's slot zone works, not just on an empty
    // slot box — if every current slot is full, it grows a new one, so a
    // 4th/5th/6th+ factor can be dropped in directly.
    topFactorsSection.addEventListener('dragover', e => {
      const container = e.target.closest('.planner-slots');
      if (!container) return;
      e.preventDefault();
      container.classList.add('is-over');
    });
    topFactorsSection.addEventListener('dragend', () => {
      topFactorsSection.querySelectorAll('.is-dragging, .is-over').forEach(el => el.classList.remove('is-dragging', 'is-over'));
    });
    topFactorsSection.addEventListener('dragleave', e => {
      const container = e.target.closest('.planner-slots');
      if (container) container.classList.remove('is-over');
    });
    topFactorsSection.addEventListener('drop', e => {
      const container = e.target.closest('.planner-slots');
      if (!container) return;
      e.preventDefault();
      container.classList.remove('is-over');
      let payload;
      try { payload = JSON.parse(e.dataTransfer.getData('text/plain')); } catch (err) { return; }
      if (!payload || payload.valence !== container.dataset.valence) return;
      // A selected factor dragged within its list: swap with the slot it lands on.
      if (payload.fromSlot !== undefined) {
        const target = e.target.closest('.planner-slot');
        const slots = plannerState.topContributors[payload.valence];
        const to = target ? parseInt(target.dataset.slotIndex, 10) : slots.length - 1;
        moveTopSlot(payload.valence, payload.fromSlot, to);
        return;
      }
      const emptySlot = e.target.closest('.planner-slot:not(.is-filled)');
      placeTopContributor(payload.valence, payload.id, emptySlot ? parseInt(emptySlot.dataset.slotIndex, 10) : undefined);
    });
  }

  // ── Step: Phase 2 — Select Intervention. Every selected top factor (up to
  // 3 risk + 3 protective) gets its own picker — a dropdown plus a write-in
  // field — so each factor ends up with at least one assigned
  // strategy/practice, with multiple allowed per factor. ──
  // Each factor's input opens a custom suggestion dropdown (a native
  // <datalist> can't show anything on hover). Typing filters the 71
  // options, but anything can still be typed and added. Hovering (or
  // arrowing to) an option previews its description with a link to that
  // practice in the Treatment Library.
  function renderInterventionStep() {
    const container = document.getElementById('interventionFactorsList');
    if (!container) return;
    renderProtectiveActions();
    const factors = selectedTopContributors();
    if (!factors.length) {
      container.innerHTML = `<p class="planner-pool-empty">Pick your top risk factors on the previous step first. Each one gets its own interventions here.</p>`;
      return;
    }

    let lastValence = null;
    container.innerHTML = factors.map(f => {
      let groupHead = '';
      if (f.valence !== lastValence) {
        lastValence = f.valence;
        const lbl = factorGroupLabels(f.valence);
        groupHead = `<div class="intervention-group-head intervention-group-head-${f.valence}">
          <h4 class="intervention-group-heading">${icon(f.valence === 'protective' ? 'ic-shield' : 'ic-alert', 'icon-sm')}${escapeXml(lbl.heading)}</h4>
          ${lbl.hint ? `<p class="intervention-group-hint">${escapeXml(lbl.hint)}</p>` : ''}
        </div>`;
      }
      const chosen = plannerState.interventionsByFactor[f.id] || [];
      const chipsHtml = chosen.map((text, i) => `
        <span class="planner-chip planner-chip-neutral">
          <span class="planner-chip-text">${escapeXml(text)}</span>
          <button type="button" class="planner-chip-remove" data-remove-intervention="${f.id}:${i}" aria-label="Remove">${icon('i-x', 'icon-xs')}</button>
        </span>`).join('');
      return groupHead + `
        <div class="intervention-factor-row intervention-factor-row-${f.valence}">
          <div class="intervention-factor-header">
            <span class="planner-note-tag planner-note-tag-${f.valence}">${f.valence === 'risk' ? 'Risk' : 'Protective'}</span>
            <strong class="intervention-factor-name">${escapeXml(f.text)}</strong>
            <span class="intervention-factor-ring">${escapeXml(f.ringLabel)}</span>
          </div>
          <div class="intervention-input-row">
            <div class="intervention-combo">
              <input type="text" class="planner-input intervention-input" autocomplete="off"
                     role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="interventionListbox"
                     data-factor-id="${f.id}" placeholder="Type or choose a strategy/practice…" />
            </div>
            <button type="button" class="btn btn-primary intervention-add-btn" data-factor-id="${f.id}">Add</button>
          </div>
          ${chipsHtml ? `<div class="intervention-selected-list">${chipsHtml}</div>` : ''}
        </div>`;
    }).join('');
  }

  // Interventions: each top protective factor gets its own row with three
  // buttons to click on or off: amplify, add to the safety plan, add to the
  // hope box (saved per factor; shown on the Treatment Plan, PDF and email).
  function renderProtectiveActions() {
    const el = document.getElementById('plannerProtectiveReminder');
    if (!el) return;
    const t = protectiveReminderText();
    const top = topProtectiveFactors();
    const lbl = factorGroupLabels('protective');
    const rows = top.map(f => {
      const chosen = plannerState.protectiveActionsByFactor[f.id] || [];
      return `
        <div class="intervention-factor-row intervention-factor-row-protective pa-row">
          <div class="intervention-factor-header">
            <span class="planner-note-tag planner-note-tag-protective">Protective</span>
            <strong class="intervention-factor-name">${escapeXml(f.text)}</strong>
            <span class="intervention-factor-ring">${escapeXml(f.ringLabel)}</span>
          </div>
          <div class="pa-btns" role="group" aria-label="${escapeXml(t.text)} ${escapeXml(f.text)}">
            ${protectiveActionDefs().map(a => {
              const on = chosen.includes(a.key);
              return `<button type="button" class="pa-btn${on ? ' is-on' : ''}" data-factor-id="${f.id}" data-action="${a.key}" aria-pressed="${on}">
                <span class="pa-btn-icon" aria-hidden="true">${icon(on ? 'ic-check-circle' : a.icon, 'icon-sm')}</span>
                <span class="pa-btn-text"><strong>${escapeXml(a.label)}</strong>${a.hint ? `<small>${escapeXml(a.hint)}</small>` : ''}</span>
              </button>`;
            }).join('')}
          </div>
        </div>`;
    }).join('');
    el.innerHTML = `
      <div class="intervention-group-head intervention-group-head-protective">
        <h4 class="intervention-group-heading">${icon('ic-sun', 'icon-sm')}${escapeXml(t.heading)}</h4>
        <p class="intervention-group-hint">${escapeXml(top.length ? t.introText : t.pickFirstText)}</p>
      </div>
      ${rows ? `<div class="pa-rows">${rows}</div>` : ''}
      <div class="pa-links">
        <a href="safety-plan.html" target="_blank" rel="noopener">${icon('ic-shield', 'icon-xs')}${escapeXml(t.openSafetyPlanText)} <span class="sr-only">(opens in a new tab)</span>${icon('i-arrow-right', 'icon-xs')}</a>
        <a href="${treatmentLibraryHref(t.hopeKitPractice)}" target="_blank" rel="noopener">${icon('ic-heart', 'icon-xs')}${escapeXml(t.openHopeBoxText)} <span class="sr-only">(opens in a new tab)</span>${icon('i-arrow-right', 'icon-xs')}</a>
      </div>`;
  }
  const protectiveActionsEl = document.getElementById('plannerProtectiveReminder');
  if (protectiveActionsEl) {
    protectiveActionsEl.addEventListener('click', e => {
      const btn = e.target.closest('.pa-btn');
      if (!btn) return;
      const id = parseInt(btn.dataset.factorId, 10), key = btn.dataset.action;
      const list = plannerState.protectiveActionsByFactor[id] = plannerState.protectiveActionsByFactor[id] || [];
      const i = list.indexOf(key);
      if (i > -1) list.splice(i, 1); else list.push(key);
      // keep a fixed order (amplify, safety plan, hope box)
      const order = protectiveActionDefs().map(a => a.key);
      list.sort((a, b) => order.indexOf(a) - order.indexOf(b));
      persistPlannerState();
      renderProtectiveActions();
      protectiveActionsEl.querySelector(`.pa-btn[data-factor-id="${id}"][data-action="${key}"]`)?.focus();
    });
  }

  function addIntervention(factorId, text) {
    text = text.trim();
    if (!text) return;
    const list = plannerState.interventionsByFactor[factorId] = plannerState.interventionsByFactor[factorId] || [];
    if (list.includes(text)) return;
    list.push(text);
    renderInterventionStep();
    persistPlannerState();
  }

  function removeIntervention(factorId, index) {
    const list = plannerState.interventionsByFactor[factorId];
    if (!list) return;
    list.splice(index, 1);
    renderInterventionStep();
    persistPlannerState();
  }

  // ── Intervention suggestion dropdown — one shared panel that moves into
  // whichever factor's combo is focused. Left: filtered options. Right (or
  // below, on narrow screens): a preview of the hovered/arrowed option with
  // its description and a "Learn more" link into the Treatment Library. ──
  // Built-in options plus every practice in the Treatment Library, so a
  // practice added in the CMS shows up here too. Sorted on each use because
  // the library can finish loading after this step first renders.
  function sortedInterventions() {
    const byKey = new Map();
    INTERVENTION_OPTIONS.concat(Object.values(practiceLibrary).map(p => p.title))
      .forEach(name => { const k = name.trim().toLowerCase(); if (!byKey.has(k)) byKey.set(k, name.trim()); });
    return [...byKey.values()].sort((a, b) => a.localeCompare(b));
  }
  const combo = { input: null, panel: null, options: [], active: -1, pointerType: 'mouse' };

  function comboPanel() {
    if (combo.panel && document.contains(combo.panel)) return combo.panel;
    const panel = document.createElement('div');
    panel.className = 'intervention-dropdown';
    panel.innerHTML = `
      <ul class="intervention-options" id="interventionListbox" role="listbox" aria-label="Strategies and practices"></ul>
      <div class="intervention-preview" aria-live="polite"></div>`;
    // Keep focus in the input when picking with the mouse.
    panel.addEventListener('mousedown', e => { if (!e.target.closest('a, button')) e.preventDefault(); });
    panel.addEventListener('pointerdown', e => { combo.pointerType = e.pointerType || 'mouse'; });
    panel.addEventListener('mouseover', e => {
      const li = e.target.closest('.intervention-option');
      if (li) setComboActive(parseInt(li.dataset.index, 10), false);
    });
    panel.addEventListener('click', e => {
      const addBtn = e.target.closest('.intervention-preview-add');
      if (addBtn) { pickComboOption(combo.options[combo.active]); return; }
      const li = e.target.closest('.intervention-option');
      if (!li) return;
      const index = parseInt(li.dataset.index, 10);
      // Touch has no hover, so the first tap previews and the preview's
      // "Add" button confirms; a mouse click adds straight away.
      if (combo.pointerType === 'touch' && combo.active !== index) setComboActive(index, false);
      else pickComboOption(combo.options[index]);
    });
    combo.panel = panel;
    return panel;
  }

  function practicePreviewHtml(name) {
    const info = practiceInfo(name);
    const description = info && info.description
      ? escapeXml(info.description)
      : '<em>Description coming soon.</em>';
    return `
      <h4>${escapeXml(name)}</h4>
      <p>${description}</p>
      <div class="intervention-preview-actions">
        <a class="btn btn-outline intervention-learn-more" href="${treatmentLibraryHref(name)}" target="_blank" rel="noopener">Learn more</a>
        <button type="button" class="btn btn-primary intervention-preview-add">Add</button>
      </div>`;
  }

  function setComboActive(index, scroll) {
    const panel = comboPanel();
    combo.active = index;
    panel.querySelectorAll('.intervention-option').forEach((li, i) => {
      const on = i === index;
      li.classList.toggle('is-active', on);
      li.setAttribute('aria-selected', String(on));
      if (on && scroll) li.scrollIntoView({ block: 'nearest' });
    });
    const preview = panel.querySelector('.intervention-preview');
    if (index >= 0 && combo.options[index]) {
      preview.innerHTML = practicePreviewHtml(combo.options[index]);
      combo.input.setAttribute('aria-activedescendant', `interventionOption${index}`);
    } else {
      preview.innerHTML = `<p class="intervention-preview-hint">Hover over a practice to see what it is.</p>`;
      combo.input && combo.input.removeAttribute('aria-activedescendant');
    }
  }

  function openCombo(input) {
    const panel = comboPanel();
    if (combo.input && combo.input !== input) combo.input.setAttribute('aria-expanded', 'false');
    combo.input = input;
    const q = input.value.trim().toLowerCase();
    const all = sortedInterventions();
    combo.options = q ? all.filter(opt => opt.toLowerCase().includes(q)) : all;
    const list = panel.querySelector('.intervention-options');
    list.innerHTML = combo.options.length
      ? combo.options.map((opt, i) => `<li class="intervention-option" id="interventionOption${i}" role="option" aria-selected="false" data-index="${i}">${escapeXml(opt)}</li>`).join('')
      : `<li class="intervention-option-empty">No match — press Enter or Add to use &ldquo;${escapeXml(input.value.trim())}&rdquo;.</li>`;
    if (panel.parentElement !== input.parentElement) input.parentElement.appendChild(panel);
    panel.hidden = false;
    input.setAttribute('aria-expanded', 'true');
    setComboActive(-1, false);
  }

  function closeCombo() {
    if (combo.panel) combo.panel.hidden = true;
    if (combo.input) {
      combo.input.setAttribute('aria-expanded', 'false');
      combo.input.removeAttribute('aria-activedescendant');
    }
    combo.active = -1;
  }

  function pickComboOption(value) {
    if (!combo.input || !value) return;
    const fid = combo.input.dataset.factorId;
    closeCombo();
    addIntervention(fid, value);
    // renderInterventionStep() rebuilds the whole list, so re-query the
    // fresh input for this factor and refocus it for rapid entry.
    interventionFactorsList.querySelector(`.intervention-input[data-factor-id="${fid}"]`)?.focus({ preventScroll: true });
  }

  const interventionFactorsList = document.getElementById('interventionFactorsList');
  if (interventionFactorsList) {
    interventionFactorsList.addEventListener('click', e => {
      const input = e.target.closest('.intervention-input');
      if (input) { openCombo(input); return; }
      const addBtn = e.target.closest('.intervention-add-btn');
      if (addBtn) {
        const fid = addBtn.dataset.factorId;
        const field = interventionFactorsList.querySelector(`.intervention-input[data-factor-id="${fid}"]`);
        closeCombo();
        addIntervention(fid, field.value);
        interventionFactorsList.querySelector(`.intervention-input[data-factor-id="${fid}"]`)?.focus();
        return;
      }
      const removeBtn = e.target.closest('[data-remove-intervention]');
      if (removeBtn) {
        const [fid, idx] = removeBtn.dataset.removeIntervention.split(':');
        removeIntervention(fid, parseInt(idx, 10));
      }
    });
    interventionFactorsList.addEventListener('input', e => {
      const input = e.target.closest('.intervention-input');
      if (input) openCombo(input);
    });
    interventionFactorsList.addEventListener('keydown', e => {
      const input = e.target.closest('.intervention-input');
      if (!input) return;
      const open = combo.panel && !combo.panel.hidden && combo.input === input;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (!open) { openCombo(input); return; }
        const n = combo.options.length;
        if (!n) return;
        const step = e.key === 'ArrowDown' ? 1 : -1;
        setComboActive(combo.active < 0 ? (step > 0 ? 0 : n - 1) : (combo.active + step + n) % n, true);
      } else if (e.key === 'Escape' && open) {
        e.preventDefault();
        closeCombo();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (open && combo.active >= 0) { pickComboOption(combo.options[combo.active]); return; }
        const fid = input.dataset.factorId;
        closeCombo();
        addIntervention(fid, input.value);
        interventionFactorsList.querySelector(`.intervention-input[data-factor-id="${fid}"]`)?.focus();
      }
    });
    // Close when focus or a click lands outside the open combo.
    interventionFactorsList.addEventListener('focusout', e => {
      if (!combo.input || !combo.panel || combo.panel.hidden) return;
      const wrap = combo.input.parentElement;
      if (e.relatedTarget && !wrap.contains(e.relatedTarget)) closeCombo();
    });
    document.addEventListener('mousedown', e => {
      if (!combo.panel || combo.panel.hidden) return;
      if (!e.target.closest('.intervention-combo')) closeCombo();
    });
  }

  function resetPlanner() {
    RING_ORDER.forEach(r => {
      plannerState.factors[r] = { risk: [], protective: [] };
    });
    plannerState.topContributors = { risk: [null, null, null], protective: [null, null, null] };
    plannerState.interventionsByFactor = {};
    plannerState.protectiveActionsByFactor = {};
    plannerState.phaseComments = ['', '', ''];
    plannerState.planOrder = [];
    plannerState.phase3Checks = [];
    document.querySelectorAll('.planner-phase-comment-input').forEach(el => { el.value = ''; });
    document.getElementById('plannerOutput').hidden = true;
    document.getElementById('plannerDownloadBtn').hidden = true;
    document.getElementById('plannerDownloadHint').hidden = true;
    document.getElementById('plannerEmailBtn').hidden = true;
    document.getElementById('plannerEmailHint').hidden = true;
    const firstRingStep = STEP_KEYS.indexOf(RING_ORDER[0]);
    plannerState.currentStep = firstRingStep;
    plannerState.furthestStep = firstRingStep;
    plannerState.hasGenerated = false;
    goToStep(firstRingStep);
    updateGenerateState();
    try { localStorage.removeItem(PLANNER_STORAGE_KEY); } catch (e) { /* ignore */ }
  }

  document.getElementById('plannerDownloadBtn').addEventListener('click', () => {
    // Regenerate right before printing so the PDF always reflects the
    // latest factors and interventions, even if nothing else changed.
    generatePlan();
    window.print();
  });
  document.getElementById('plannerRestartLink').addEventListener('click', resetPlanner);

  document.getElementById('plannerBackBtn').addEventListener('click', () => {
    goToStep(neighborStep(plannerState.currentStep, -1));
  });
  document.getElementById('plannerNextBtn').addEventListener('click', () => {
    goToStep(neighborStep(plannerState.currentStep, 1));
  });
  // Four-stage design: the road's stops, the level chips and the design picker.
  document.getElementById('plannerStages').addEventListener('click', e => {
    const stop = e.target.closest('.ps-stop');
    if (!stop) return;
    const i = parseInt(stop.dataset.stage, 10);
    goToStep(STEP_KEYS.indexOf(i === 0 ? (plannerState.lastRing || RING_ORDER[0]) : STAGES[i].steps[0]));
  });
  document.getElementById('plannerLevelChips').addEventListener('click', e => {
    const chip = e.target.closest('.planner-level-chip');
    if (chip) goToStep(STEP_KEYS.indexOf(chip.dataset.ring));
  });
  document.getElementById('plannerDesignSelect').addEventListener('change', e => {
    const wasOrientation = STEP_KEYS[plannerState.currentStep] === 'orientation';
    applyPlannerDesign(e.target.value);
    if (wasOrientation && isStagesDesign()) document.getElementById('plannerOrientDetails').open = true;
    goToStep(plannerState.currentStep);
  });
  document.querySelectorAll('.planner-step-item').forEach(item => {
    item.addEventListener('click', () => goToStep(parseInt(item.dataset.stepIndex, 10)));
  });
  document.getElementById('plannerOrientationSection').addEventListener('click', e => {
    const btn = e.target.closest('[data-goto-step]');
    if (!btn) return;
    // Four-stage design: close Start Here and bring the stage road into view.
    if (isStagesDesign()) {
      document.getElementById('plannerOrientDetails').open = false;
      goToStep(parseInt(btn.dataset.gotoStep, 10));
      document.querySelector('.planner-stepper-row').scrollIntoView({ block: 'start', behavior: 'smooth' });
      return;
    }
    goToStep(parseInt(btn.dataset.gotoStep, 10));
  });

  // Phase 3 checklist: tick items off (saved; the PDF and email follow).
  document.getElementById('plannerPhase3Checklist').addEventListener('change', e => {
    const box = e.target.closest('.planner-check-input');
    if (!box) return;
    const i = parseInt(box.dataset.checkIndex, 10);
    plannerState.phase3Checks[i] = box.checked;
    generatePlan(); // redraws the checklist, the PDF and the email summary (and saves)
    document.querySelector(`#plannerPhase3Checklist .planner-check-input[data-check-index="${i}"]`)?.focus();
  });

  document.querySelectorAll('.planner-phase-comment-input').forEach(el => {
    el.addEventListener('input', () => {
      plannerState.phaseComments[parseInt(el.dataset.phaseIndex, 10)] = el.value;
      persistPlannerState();
    });
  });

  // ── Treatment Plan: reorder top factors (drag-and-drop, or Move up /
  // Move down buttons). Delegated on the container, which survives
  // generatePlan() re-rendering the table. ──
  const reorderEl = document.getElementById('plannerOutputInterventions');
  const reorderAnnounce = document.getElementById('plannerReorderAnnounce');
  function afterMove(factorId, focusDir) {
    persistPlannerState();
    generatePlan(); // re-renders the table, the printed plan and the email summary
    const movedFactor = selectedTopContributors().find(f => f.id === factorId);
    const order = movedFactor ? topFactorGroup(movedFactor.valence) : [];
    const pos = order.findIndex(f => f.id === factorId);
    if (movedFactor && reorderAnnounce) reorderAnnounce.textContent = `Moved "${movedFactor.text}" to position ${pos + 1} of ${order.length} ${movedFactor.valence} factors.`;
    // Keep keyboard focus on the moved factor's button (or the other one at an end).
    if (focusDir) {
      const btn = reorderEl.querySelector(`.intervention-order-btn[data-factor-id="${factorId}"][data-move="${focusDir}"]`);
      const other = reorderEl.querySelector(`.intervention-order-btn[data-factor-id="${factorId}"][data-move="${focusDir === 'up' ? 'down' : 'up'}"]`);
      (btn && !btn.disabled ? btn : other)?.focus();
    }
  }
  reorderEl.addEventListener('click', e => {
    const btn = e.target.closest('.intervention-order-btn');
    if (!btn || btn.disabled) return;
    const id = parseInt(btn.dataset.factorId, 10);
    const f = selectedTopContributors().find(x => x.id === id);
    if (!f) return;
    const from = topFactorGroup(f.valence).findIndex(x => x.id === id);
    if (moveTopFactor(id, from + (btn.dataset.move === 'up' ? -1 : 1))) afterMove(id, btn.dataset.move);
  });
  let draggingId = null, draggingValence = null;
  reorderEl.addEventListener('dragstart', e => {
    const row = e.target.closest('.intervention-review-row');
    if (!row) return;
    draggingId = parseInt(row.dataset.factorId, 10);
    draggingValence = row.dataset.valence;
    row.classList.add('is-dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(draggingId));
  });
  reorderEl.addEventListener('dragover', e => {
    const row = e.target.closest('.intervention-review-row');
    // rows only move within their own list (protective or risk)
    if (draggingId === null || !row || row.dataset.valence !== draggingValence) return;
    e.preventDefault();
    const after = e.clientY > row.getBoundingClientRect().top + row.offsetHeight / 2;
    reorderEl.querySelectorAll('.intervention-review-row').forEach(r => r.classList.remove('drop-before', 'drop-after'));
    if (parseInt(row.dataset.factorId, 10) !== draggingId) row.classList.add(after ? 'drop-after' : 'drop-before');
  });
  reorderEl.addEventListener('drop', e => {
    const row = e.target.closest('.intervention-review-row');
    if (draggingId === null || !row || row.dataset.valence !== draggingValence) return;
    e.preventDefault();
    const ids = topFactorGroup(draggingValence).map(f => f.id);
    const targetId = parseInt(row.dataset.factorId, 10);
    const after = row.classList.contains('drop-after');
    let to = ids.indexOf(targetId) + (after ? 1 : 0);
    if (ids.indexOf(draggingId) < to) to -= 1; // removing the dragged row shifts later positions up by one
    const id = draggingId;
    draggingId = null;
    if (moveTopFactor(id, to)) afterMove(id, null);
    else reorderEl.querySelectorAll('.intervention-review-row').forEach(r => r.classList.remove('drop-before', 'drop-after', 'is-dragging'));
  });
  reorderEl.addEventListener('dragend', () => {
    draggingId = null;
    reorderEl.querySelectorAll('.intervention-review-row').forEach(r => r.classList.remove('drop-before', 'drop-after', 'is-dragging'));
  });

  // Restore any previously entered factors (and the step/output the clinician
  // was on) before landing on the current step.
  applyPlannerDesign(initialPlannerDesign());
  // Four-stage design: Start Here opens by itself until something has been mapped.
  const anyFactors = RING_ORDER.some(r => plannerState.factors[r].risk.length || plannerState.factors[r].protective.length);
  document.getElementById('plannerOrientDetails').open = isStagesDesign() && (!anyFactors || STEP_KEYS[plannerState.currentStep] === 'orientation');

  plannerState.initialRender = true;
  goToStep(plannerState.currentStep); // already generates the plan if this lands on Review
  plannerState.initialRender = false;
  updateGenerateState();
}

function topContributorFactor(valence, id) {
  for (const ring of RING_ORDER) {
    const f = plannerState.factors[ring][valence].find(x => x.id === id);
    if (f) return { ...f, ring, ringLabel: plannerState.ringLabelByKey[ring] };
  }
  return null;
}

// All currently-selected top-3 factors (up to 6: 3 risk + 3 protective), each
// tagged with its valence — the Select Intervention step and the generated
// "My Interventions" output both key off this same list.
function selectedTopContributors() {
  // Protective factors first, then risk (VALENCE_ORDER); within each group,
  // the clinician's own order from the Treatment Plan (planOrder), with
  // factors not placed there yet keeping their slot order.
  const rank = id => {
    const i = plannerState.planOrder.indexOf(id);
    return i === -1 ? Infinity : i;
  };
  const list = [];
  TOP_VALENCES.forEach(valence => {
    const group = [];
    plannerState.topContributors[valence].forEach(id => {
      if (id === null) return;
      const f = topContributorFactor(valence, id);
      if (f) group.push({ ...f, valence });
    });
    group
      .map((f, i) => ({ f, i }))
      .sort((x, y) => (rank(x.f.id) - rank(y.f.id)) || (x.i - y.i))
      .forEach(x => list.push(x.f));
  });
  return list;
}

// The top factors of one kind (protective or risk), in plan order.
function topFactorGroup(valence) {
  return selectedTopContributors().filter(f => f.valence === valence);
}

// Move one top factor to a new position within its own group (protective
// and risk are reordered separately). Its interventions are keyed by factor
// id, so they move with it.
function moveTopFactor(factorId, toIndex) {
  const all = selectedTopContributors();
  const factor = all.find(f => f.id === factorId);
  if (!factor) return false;
  const ids = all.filter(f => f.valence === factor.valence).map(f => f.id);
  const from = ids.indexOf(factorId);
  toIndex = Math.max(0, Math.min(ids.length - 1, toIndex));
  if (toIndex === from) return false;
  ids.splice(from, 1);
  ids.splice(toIndex, 0, factorId);
  const groups = {};
  TOP_VALENCES.forEach(v => { groups[v] = v === factor.valence ? ids : all.filter(f => f.valence === v).map(f => f.id); });
  plannerState.planOrder = TOP_VALENCES.flatMap(v => groups[v]);
  // Step 7's slots follow the same order (selected factors first, empty slots after).
  const slots = plannerState.topContributors[factor.valence];
  const empties = slots.length - ids.length;
  plannerState.topContributors[factor.valence] = ids.concat(Array(Math.max(0, empties)).fill(null));
  return true;
}

// All factors the clinician has entered (not just the top 3) — every
// ring, both risk and protective — so Review's "Factors" section is the
// complete picture, separate from the curated "Interventions" section below.
function allFactorsList(valence) {
  const list = [];
  RING_ORDER.forEach(ring => {
    plannerState.factors[ring][valence].forEach(f => {
      list.push({ ...f, ring, ringLabel: plannerState.ringLabelByKey[ring] });
    });
  });
  return list;
}

function allFactorsHtml() {
  const listFor = valence => {
    const items = allFactorsList(valence);
    if (!items.length) return `<p class="planner-resource-empty">No ${valence === 'risk' ? 'risk' : 'protective'} factors entered.</p>`;
    return `<ul class="planner-top-list planner-all-list">${items.map(it => `<li>${escapeXml(it.text)} <em>(${escapeXml(it.ringLabel)})</em></li>`).join('')}</ul>`;
  };
  return `
    <h3>Factors</h3>
    <div class="planner-top-contributors">
      <div><h4 class="planner-col-heading-risk">All Risk Factors</h4>${listFor('risk')}</div>
      <div><h4 class="planner-col-heading-protective">All Protective Factors</h4>${listFor('protective')}</div>
    </div>`;
}

function topContributorsPrintHtml() {
  const listFor = valence => {
    const items = plannerState.topContributors[valence].map(id => id !== null ? topContributorFactor(valence, id) : null).filter(Boolean);
    return items.length ? items.map(it => `${escapeXml(it.text)} (${escapeXml(it.ringLabel)})`).join('; ') : 'None selected';
  };
  return `<h3>Top Risk Factors</h3><ul><li>${listFor('risk')}</li></ul><h3>Top Protective Factors</h3><ul><li>${listFor('protective')}</li></ul>`;
}

// Each top factor shown with its ecological placement (which
// ring it was entered under), and whatever intervention(s) were picked for
// it — the curated counterpart to the full list in "Factors" above.
// Labels for the two groups of top factors (CMS: planner.factorGroups).
function factorGroupLabels(valence) {
  const g = (plannerState.data.planner.factorGroups || {})[valence] || {};
  return {
    heading: g.heading || (valence === 'protective' ? 'Protective factors to amplify' : 'Risk factors to reduce'),
    hint: g.hint || ''
  };
}

// The Treatment Plan's interventions, as two separate tables — protective
// factors (to amplify) first, then risk factors (to reduce). Each table can
// be reordered on its own by dragging a row or with Move up / Move down.
function interventionsHtml() {
  const all = selectedTopContributors();
  if (!all.length) {
    return `<h3>Interventions</h3><p class="planner-resource-empty">No top risk factors selected yet. Go back to the Top Factors step to add some.</p>${protectiveTableHtml()}`;
  }
  const tableFor = valence => {
    const factors = all.filter(f => f.valence === valence);
    const lbl = factorGroupLabels(valence);
    if (!factors.length) {
      return `<div class="intervention-group intervention-group-${valence}">
        <h4 class="intervention-group-heading">${escapeXml(lbl.heading)}</h4>
        <p class="planner-resource-empty">No ${valence} factors selected yet.</p></div>`;
    }
    const rows = factors.map((f, i) => {
      const list = plannerState.interventionsByFactor[f.id] || [];
      const name = escapeXml(f.text);
      // The plan shows each factor's priority number; the order is set on
      // Top factors (no reordering once the plan is generated).
      const orderCell = `
        <td class="intervention-review-order" data-label="Order">
          <span class="intervention-order-num">${i + 1}</span>
        </td>`;
      const practices = list.length
        ? `<ul class="intervention-review-chips">${list.map(n => `<li>${escapeXml(n)}</li>`).join('')}</ul>`
        : '<span class="intervention-review-none">No intervention selected yet</span>';
      return `
      <tr class="intervention-review-row intervention-review-row-${f.valence}" data-factor-id="${f.id}" data-valence="${f.valence}">
        ${orderCell}
        <td class="intervention-review-factor" data-label="Factor">
          <span class="intervention-review-factor-top">
            <strong class="intervention-review-factor-text">${name}</strong>
          </span>
          <span class="intervention-review-meta">
            <span class="intervention-review-ring">${escapeXml(f.ringLabel)}</span>
          </span>
        </td>
        <td class="intervention-review-practice-cell" data-label="Intervention(s)">${practices}</td>
      </tr>`;
    });
    return `
      <div class="intervention-group intervention-group-${valence}">
        <h4 class="intervention-group-heading">${icon(valence === 'protective' ? 'ic-shield' : 'ic-alert', 'icon-sm')}${escapeXml(lbl.heading)}</h4>
        <table class="intervention-review-table">
          <thead><tr><th scope="col"><span class="sr-only">Order</span></th><th scope="col">${valence === 'protective' ? 'Protective factor' : 'Risk factor'}</th><th scope="col">Intervention(s)</th></tr></thead>
          <tbody>${rows.join('')}</tbody>
        </table>
      </div>`;
  };
  return `
    <h3>Interventions</h3>
    ${TOP_VALENCES.map(tableFor).join('')}
    ${protectiveTableHtml()}`;
}

// Treatment Plan, under Interventions: the top protective factors as a second
// table (like "Risk factors to reduce"), each with how you'll use it: the
// actions picked for it on Interventions (amplify, safety plan, hope box).
function protectiveTableHtml() {
  const t = protectiveReminderText();
  const { items } = planProtectiveFactors();
  const lbl = factorGroupLabels('protective');
  const rows = items.map(f => {
    const acts = chosenProtectiveActions(f.id);
    const how = acts.length
      ? `<ul class="intervention-review-chips pt-chips">${acts.map(a => `<li>${icon(a.icon, 'icon-xs')}${escapeXml(a.short)}</li>`).join('')}</ul>`
      : `<span class="intervention-review-none">${escapeXml(t.noActionText)}</span>`;
    return `
      <tr class="pt-row">
        <td class="pt-icon-cell" aria-hidden="true">${icon(STEP_ICONS[f.ring] || 'ic-sun', 'icon-sm')}</td>
        <td class="intervention-review-factor" data-label="${escapeXml(t.factorColLabel)}">
          <span class="intervention-review-factor-top"><strong class="intervention-review-factor-text">${escapeXml(f.text)}</strong></span>
          <span class="intervention-review-meta"><span class="intervention-review-ring">${escapeXml(f.ringLabel)}</span></span>
        </td>
        <td class="intervention-review-practice-cell" data-label="${escapeXml(t.howColLabel)}">${how}</td>
      </tr>`;
  }).join('');
  return `
    <div class="intervention-group intervention-group-protective pt-group">
      <h4 class="intervention-group-heading">${icon('ic-sun', 'icon-sm')}${escapeXml(lbl.heading)}</h4>
      ${items.length ? `
      <table class="intervention-review-table pt-table">
        <thead><tr><th scope="col"><span class="sr-only">Level</span></th><th scope="col">${escapeXml(t.factorColLabel)}</th><th scope="col">${escapeXml(t.howColLabel)}</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>` : `<p class="planner-resource-empty">${escapeXml(t.emptyText)}</p>`}
      ${protectiveActionsHtml()}
    </div>`;
}

function myInterventionsPrintHtml() {
  const all = selectedTopContributors();
  if (!all.length) return `<h3>My Interventions</h3><p>No top factors selected.</p>`;
  const tableFor = valence => {
    const factors = all.filter(f => f.valence === valence);
    if (!factors.length) return '';
    const rows = factors.map(f => {
      const list = plannerState.interventionsByFactor[f.id] || [];
      const practices = list.map(name => `<li>${escapeXml(name)}</li>`).join('');
      return `<tr>
      <td>${escapeXml(f.text)}<br><span class="print-int-meta">${escapeXml(f.ringLabel)}</span></td>
      <td>${list.length ? `<ul>${practices}</ul>` : '<em>No intervention selected yet</em>'}</td>
    </tr>`;
    });
    return `<h4 class="print-int-group">${escapeXml(factorGroupLabels(valence).heading)}</h4>
    <table class="print-int-table">
      <thead><tr><th>${valence === 'protective' ? 'Protective factor' : 'Risk factor'}</th><th>Intervention(s)</th></tr></thead>
      <tbody>${rows.join('')}</tbody>
    </table>`;
  };
  return `<h3>My Interventions</h3>${TOP_VALENCES.map(tableFor).join('')}${protectivePrintTableHtml()}`;
}
// The PDF's version of the protective table.
function protectivePrintTableHtml() {
  const t = protectiveReminderText();
  const { items } = planProtectiveFactors();
  if (!items.length) return '';
  return `<h4 class="print-int-group">${escapeXml(factorGroupLabels('protective').heading)}</h4>
    <table class="print-int-table">
      <thead><tr><th>${escapeXml(t.factorColLabel)}</th><th>${escapeXml(t.howColLabel)}</th></tr></thead>
      <tbody>${items.map(f => { const acts = chosenProtectiveActions(f.id).map(a => a.short); return `<tr>
        <td>${escapeXml(f.text)}<br><span class="print-int-meta">${escapeXml(f.ringLabel)}</span></td>
        <td>${acts.length ? escapeXml(acts.join(', ')) : `<em>${escapeXml(t.noActionText)}</em>`}</td></tr>`; }).join('')}</tbody>
    </table>`;
}

// ── Top protective factors ──
// Picked on Top factors (next to the top risk factors). The therapist is
// encouraged to amplify these strengths, add them to the safety plan and add
// them to the hope box. Shown on Top factors, Interventions and the Treatment
// Plan (and in the PDF and email). If none are picked yet, every mapped
// protective factor shows instead, so none drop out of the plan.
// (CMS: planner.protectiveReminder.)
function protectiveReminderText() {
  const r = (plannerState.data && plannerState.data.planner.protectiveReminder) || {};
  return {
    heading: r.heading || 'Top protective factors',
    allHeading: r.allHeading || 'Your protective factors',
    introText: r.introText || 'These are the strengths that protect your client most.',
    allIntroText: r.allIntroText || 'These are the protective factors you mapped.',
    text: r.text || 'Ways to use them:',
    amplifyText: r.amplifyText || 'Amplify these strengths',
    amplifyHint: r.amplifyHint || 'Build on them in every session.',
    safetyPlanLinkText: r.safetyPlanLinkText || 'Add them to the safety plan',
    hopeKitLinkText: r.hopeKitLinkText || 'Add them to the hope box',
    hopeKitPractice: r.hopeKitPractice || 'Hope Box',
    pickFirstText: r.pickFirstText || 'Pick your top protective factors on the Top factors step, then choose how to use each one here.',
    openSafetyPlanText: r.openSafetyPlanText || 'Open Make A Safety Plan',
    openHopeBoxText: r.openHopeBoxText || 'Hope Box in the Treatment Library',
    amplifyShort: r.amplifyShort || 'Amplify',
    safetyPlanShort: r.safetyPlanShort || 'Safety plan',
    hopeBoxShort: r.hopeBoxShort || 'Hope box',
    factorColLabel: r.factorColLabel || 'Protective factor',
    howColLabel: r.howColLabel || "How you'll use it",
    noActionText: r.noActionText || 'Nothing picked yet. Choose on Interventions.',
    emptyText: r.emptyText || 'No protective factors mapped yet. Add some while mapping the factors to see them here.'
  };
}
// The chosen top protective factors, in their slot order.
function topProtectiveFactors() {
  return plannerState.topContributors.protective
    .map(id => (id !== null ? topContributorFactor('protective', id) : null)).filter(Boolean);
}
// The list the plan shows: the top ones, or every mapped one if none picked.
function planProtectiveFactors() {
  const top = topProtectiveFactors();
  return top.length ? { isTop: true, items: top } : { isTop: false, items: allFactorsList('protective') };
}
// The three things to do with each top protective factor.
function protectiveActionDefs() {
  const t = protectiveReminderText();
  return [
    { key: 'amplify', icon: 'ic-sun', label: t.amplifyText, hint: t.amplifyHint, short: t.amplifyShort },
    { key: 'safetyPlan', icon: 'ic-shield', label: t.safetyPlanLinkText, short: t.safetyPlanShort },
    { key: 'hopeBox', icon: 'ic-heart', label: t.hopeKitLinkText, short: t.hopeBoxShort }
  ];
}
// The actions chosen for one protective factor (on Interventions), in order.
function chosenProtectiveActions(factorId) {
  const chosen = plannerState.protectiveActionsByFactor[factorId] || [];
  return protectiveActionDefs().filter(a => chosen.includes(a.key));
}
// The three things to do with them, as one green line: amplify, the safety
// plan (linked) and the hope box (linked).
function protectiveActionsHtml() {
  const t = protectiveReminderText();
  const lower = x => x.charAt(0).toLowerCase() + x.slice(1);
  return `
    <p class="protective-oneliner">
      ${icon('ic-sun', 'icon-sm')}
      <span>${escapeXml(t.amplifyText)}, <a href="safety-plan.html" target="_blank" rel="noopener">${escapeXml(lower(t.safetyPlanLinkText))}<span class="sr-only"> (opens in a new tab)</span></a>, and <a href="${treatmentLibraryHref(t.hopeKitPractice)}" target="_blank" rel="noopener">${escapeXml(lower(t.hopeKitLinkText))}<span class="sr-only"> (opens in a new tab)</span></a>.</span>
    </p>`;
}
// ── Treatment goal (reducing suicidal ideation) — shown on every step, under each
// Review phase heading, and in the printed plan + email summary. ──
function plannerGoal() {
  return (plannerState.data && plannerState.data.planner.goal) || null;
}
function goalTagHtml(g) {
  return `<span class="planner-goal-tag"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>${escapeXml(g.label)}</span>`;
}
function stepGoalHtml(stepKey) {
  const g = plannerGoal();
  const text = g && g.steps && g.steps[stepKey];
  return text ? `${goalTagHtml(g)}<span>${escapeXml(text)}</span>` : '';
}
// Each phase repeats the same goal statement, then says how that phase
// moves toward it ("In this phase") and gives a yes/no check question.
function phaseGoal(i) {
  const g = plannerGoal();
  const ph = g && g.phases && g.phases[i];
  if (!ph) return null;
  return typeof ph === 'string' ? { focus: ph, check: '' } : ph;
}
function phaseGoalHtml(i) {
  const g = plannerGoal();
  const ph = phaseGoal(i);
  if (!ph) return '';
  return `
    <span class="planner-phase-goal-head">${goalTagHtml(g)}<strong>${escapeXml(g.statement)}</strong></span>
    ${ph.focus ? `<span class="planner-phase-goal-row"><em>${escapeXml(g.focusLabel || 'In this phase')}:</em> ${escapeXml(ph.focus)}</span>` : ''}
    ${ph.check ? `<span class="planner-phase-goal-row planner-phase-goal-check"><em>${escapeXml(g.checkLabel || 'Check')}:</em> ${escapeXml(ph.check)}</span>` : ''}`;
}
function phaseGoalPrintHtml(i) {
  const g = plannerGoal();
  const ph = phaseGoal(i);
  if (!ph) return '';
  return `<div class="print-phase-goal">
    <p><strong>${escapeXml(g.label)}: ${escapeXml(g.statement)}</strong></p>
    ${ph.focus ? `<p><em>${escapeXml(g.focusLabel || 'In this phase')}:</em> ${escapeXml(ph.focus)}</p>` : ''}
    ${ph.check ? `<p><em>${escapeXml(g.checkLabel || 'Check')}:</em> ${escapeXml(ph.check)}</p>` : ''}
  </div>`;
}

// ── Phase 3 checklist (Consolidate & Next Steps) ──
function phase3ChecklistItems() {
  const c = plannerState.data.planner.phase3Checklist;
  return c && Array.isArray(c.items) ? c.items : [];
}

// An item's links: the "links" list, or the older single linkText/linkHref.
function checklistLinks(it) {
  if (Array.isArray(it.links)) return it.links.filter(l => l && l.text && l.href);
  return it.linkText && it.linkHref ? [{ text: it.linkText, href: it.linkHref }] : [];
}

// The Phase 3 items fill in on the Treatment Plan automatically, as a real
// checklist: tick each one off as it's done (saved with the plan; the PDF and
// email show which are done).
function phase3Done(i) { return !!plannerState.phase3Checks[i]; }
function phase3ProgressText(items) {
  const c = plannerState.data.planner.phase3Checklist || {};
  const done = items.filter((_, i) => phase3Done(i)).length;
  return (c.progressLabel || '{done} of {total} done').replace('{done}', done).replace('{total}', items.length);
}
function phase3ChecklistHtml() {
  const c = plannerState.data.planner.phase3Checklist;
  const items = phase3ChecklistItems();
  if (!items.length) return '';
  const doneCount = items.filter((_, i) => phase3Done(i)).length;
  const rows = items.map((it, i) => {
    const link = checklistLinks(it)
      .map(l => `<a class="planner-checklist-link" href="${escapeXml(l.href)}" target="_blank" rel="noopener">${escapeXml(l.text)} →</a>`)
      .join('');
    return `
      <li class="planner-checklist-item${phase3Done(i) ? ' is-done' : ''}">
        <label class="planner-checklist-row">
          <input type="checkbox" class="planner-check-input" data-check-index="${i}"${phase3Done(i) ? ' checked' : ''} />
          <span class="planner-check-box" aria-hidden="true">${icon('ic-check-circle', 'icon-sm')}</span>
          ${it.icon ? `<span class="planner-checklist-icon" aria-hidden="true">${icon(it.icon, 'icon-sm')}</span>` : ''}
          <span class="planner-checklist-text">
            <strong>${escapeXml(it.text)}</strong>
            ${it.detail ? `<span class="planner-checklist-detail">${escapeXml(it.detail)}</span>` : ''}
          </span>
        </label>${link ? `<div class="planner-checklist-link-row">${link}</div>` : ''}
      </li>`;
  }).join('');
  return `
    <div class="planner-checklist-head">
      <h3>${escapeXml(c.heading)}</h3>
      <span class="planner-checklist-progress${doneCount === items.length ? ' is-complete' : ''}" aria-live="polite">
        <span class="planner-checklist-bar" aria-hidden="true"><span style="width:${Math.round(doneCount / items.length * 100)}%"></span></span>
        ${escapeXml(phase3ProgressText(items))}
      </span>
    </div>
    ${c.intro ? `<p class="planner-checklist-intro">${escapeXml(c.intro)}</p>` : ''}
    <ul class="planner-checklist-list">${rows}</ul>`;
}

function phase3ChecklistPrintHtml() {
  const c = plannerState.data.planner.phase3Checklist;
  const items = phase3ChecklistItems();
  if (!items.length) return '';
  return `<h3>${escapeXml(c.heading)} <span class="print-check-progress">(${escapeXml(phase3ProgressText(items))})</span></h3>${c.intro ? `<p>${escapeXml(c.intro)}</p>` : ''}<ul class="print-checklist">${items.map((it, i) => `
    <li>
      <span class="print-check-title"><span class="print-check-box">${phase3Done(i) ? '☑' : '☐'}</span> ${escapeXml(it.text)}</span>
      ${it.detail ? `<span class="print-check-detail">${escapeXml(it.detail)}</span>` : ''}
      ${checklistLinks(it).length ? `<span class="print-check-link">${checklistLinks(it).map(l => `${escapeXml(l.text)} →`).join('&nbsp;&nbsp;·&nbsp;&nbsp;')}</span>` : ''}
    </li>`).join('')}</ul>`;
}

// Opt-in "Email My Plan" — a plain-text mailto summary (factors and
// interventions), not the formatted PDF. No backend exists on this static
// site to send mail directly, so this opens the clinician's own email
// client, pre-filled, and lets them review/send it themselves — the same
// pattern every other "contact us" link on the site already uses.
function buildEmailPlanSummary(data) {
  const lines = ['Therapist Toolkit — Plan Summary'];
  const goal = plannerGoal();
  if (goal) lines.push(`${goal.label}: ${goal.statement}`);
  lines.push('');
  RING_ORDER.forEach(ring => {
    const risk = plannerState.factors[ring].risk;
    const protective = plannerState.factors[ring].protective;
    if (!risk.length && !protective.length) return;
    lines.push(`${plannerState.ringLabelByKey[ring]}:`);
    risk.forEach(f => lines.push(`  Risk: ${f.text}`));
    protective.forEach(f => lines.push(`  Protective: ${f.text}`));
  });

  const factors = selectedTopContributors();
  TOP_VALENCES.forEach(valence => {
    const group = factors.filter(f => f.valence === valence);
    if (!group.length) return;
    lines.push('', `${factorGroupLabels(valence).heading}:`);
    group.forEach(f => {
      const list = plannerState.interventionsByFactor[f.id] || [];
      lines.push(`  ${f.text}: ${list.length ? list.join(', ') : 'no intervention selected yet'}`);
    });
  });

  const { isTop, items: protective } = planProtectiveFactors();
  if (protective.length) {
    const t = protectiveReminderText();
    lines.push('', `${isTop ? t.heading : t.allHeading}:`);
    protective.forEach(f => { const acts = chosenProtectiveActions(f.id).map(a => a.short); lines.push(`  ${f.text}${acts.length ? `: ${acts.join(', ')}` : ''}`); });
    lines.push(`  ${t.text} ${t.amplifyText}; ${t.safetyPlanLinkText.toLowerCase()}; ${t.hopeKitLinkText.toLowerCase()}.`);
  }

  const checklist = phase3ChecklistItems();
  if (checklist.length) {
    lines.push('', `${data.planner.phase3Checklist.heading}:`);
    checklist.forEach((it, i) => lines.push(`  [${phase3Done(i) ? 'x' : ' '}] ${it.text}`));
  }
  const notes = (plannerState.phaseComments[0] || '').trim();
  if (notes) lines.push('', `${data.planner.phaseCommentLabel || 'Notes'}:`, notes);
  return lines.join('\n');
}

function buildEmailPlanHref(data) {
  const subject = encodeURIComponent('Therapist Toolkit — Plan Summary');
  const body = encodeURIComponent(buildEmailPlanSummary(data));
  return `mailto:${data.planner.emailPlan.address}?subject=${subject}&body=${body}`;
}

function generatePlan() {
  const data = plannerState.data;
  const phases = data.toolkit.tabs.roadmap.phases;
  const ringLabelByKey = plannerState.ringLabelByKey;

  const notes = [];

  RING_ORDER.forEach(ring => {
    VALENCE_ORDER.forEach(valence => {
      const factors = plannerState.factors[ring][valence];
      if (!factors.length) return;
      const rec = RING_RECOMMENDATIONS[ring][valence];
      notes.push({ ringLabel: ringLabelByKey[ring], valence, text: rec.planNote });
    });
  });
  // Notes follow the ecological levels in mapping order (community → client).

  // Links out to the other standalone pages — these open in a new tab so
  // the clinician doesn't lose their in-progress plan.
  const moreHtml = `
    <h3>${data.planner.outputHeadings.more}</h3>
    <div class="planner-more-links">
      <a class="btn btn-primary" href="resource-library.html" target="_blank" rel="noopener">Treatment Library</a>
      <a class="btn btn-outline" href="find-referral.html" target="_blank" rel="noopener">Community Resources</a>
      <a class="btn btn-outline" href="schools.html" target="_blank" rel="noopener">Navigating Schools</a>
      <a class="btn btn-outline" href="self-care.html" target="_blank" rel="noopener">Therapist Self-Care</a>
      <a class="btn btn-outline" href="consultation.html" target="_blank" rel="noopener">Consultation</a>
      <a class="btn btn-outline" href="safety-plan.html" target="_blank" rel="noopener">Make a Safety Plan For Your Client</a>
    </div>`;

  // The plan in order: every factor mapped, the top risk factors with their
  // interventions, the protective-factor reminder, then the Phase 3 items.
  document.getElementById('plannerOutputTopPlan').innerHTML = allFactorsHtml();
  document.getElementById('plannerOutputInterventions').innerHTML = interventionsHtml();
  // The top protective factors now sit in the Interventions section above.
  document.getElementById('plannerOutputProtective').innerHTML = '';
  document.getElementById('plannerOutputMore').innerHTML = moreHtml;
  const checklistEl = document.getElementById('plannerPhase3Checklist');
  checklistEl.innerHTML = phase3ChecklistHtml();
  checklistEl.hidden = !phase3ChecklistItems().length;
  const notesEl = document.getElementById('plannerPhase1CommentInput');
  if (notesEl && document.activeElement !== notesEl) notesEl.value = plannerState.phaseComments[0] || '';
  plannerState.lastNotes = notes;
  buildPrintSheet(data, ringLabelByKey, phases, notes);

  // generatePlan() can also run on page load to restore a previously-generated
  // plan — only actually reveal it if that restore lands back on Review;
  // goToStep() owns hiding it everywhere else.
  const onReviewNow = STEP_KEYS[plannerState.currentStep] === 'review';
  const output = document.getElementById('plannerOutput');
  output.hidden = !onReviewNow;

  document.getElementById('plannerDownloadBtn').hidden = false;
  document.getElementById('plannerDownloadHint').hidden = !onReviewNow;
  const emailBtn = document.getElementById('plannerEmailBtn');
  emailBtn.href = buildEmailPlanHref(data);
  emailBtn.hidden = false;
  document.getElementById('plannerEmailHint').hidden = !onReviewNow;

  plannerState.hasGenerated = true;
  persistPlannerState();
}

// Builds the SAME unified SVG map used on screen (rings, labels, pills, and
// connector lines all in one viewBox) rather than a separate stripped-down
// print version, so the PDF always matches what the clinician sees live.
function buildPrintDiagramHtml() {
  const p = plannerState.data.planner;
  const titlesHtml = `
    <div class="planner-ecomap-titles">
      <span class="planner-ecomap-title planner-ecomap-title-risk">${escapeXml(p.ecoMapTopRiskLabel || 'Top Risk Factors')}</span>
      <span class="planner-ecomap-title planner-ecomap-title-protective">${escapeXml(p.ecoMapTopProtectiveLabel || 'Top Protective Factors')}</span>
    </div>`;
  // Like the on-screen Treatment Plan: the top risk factors only.
  return `<div class="planner-ecomap-wrap print-diagram-wrap">${titlesHtml}${buildEcoMapSvg({ currentRing: null, locked: true, idPrefix: 'print', onlyTopFactors: true })}</div>`;
}

// Date + time (with time zone) stamped at the top of every generated PDF,
// so the client, therapist, and school can all tell when it was made.
function printTimestamp() {
  const stamp = new Date().toLocaleString(undefined, {
    year: 'numeric', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short'
  });
  return `<p class="print-timestamp">Generated ${stamp}</p>`;
}

function buildPrintSheet(data, ringLabelByKey, phases, notes) {

  const fmtFactors = list => list.map(f => f.text).join(', ');
  const factorsHtml = RING_ORDER.map(ring => {
    const risk = plannerState.factors[ring].risk;
    const protective = plannerState.factors[ring].protective;
    if (!risk.length && !protective.length) return '';
    return `
      <div class="print-factor-row">
        <strong>${ringLabelByKey[ring]}</strong>
        ${risk.length ? `<p>Risk: ${fmtFactors(risk)}</p>` : ''}
        ${protective.length ? `<p>Protective: ${fmtFactors(protective)}</p>` : ''}
      </div>`;
  }).join('');

  // Whatever the clinician typed into the Notes box on screen.
  const comment = (plannerState.phaseComments[0] || '').trim();
  const notesBoxHtml = comment ? `<h2>${escapeXml(data.planner.phaseCommentLabel || 'Notes')}</h2><p class="print-phase-comment">${escapeXml(comment)}</p>` : '';

  const notesHtml = notes.map(n => `
    <li><strong>${n.ringLabel} · ${n.valence === 'risk' ? 'Risk' : 'Protective'}:</strong> ${n.text}</li>`).join('');

  // Same order as the on-screen Treatment Plan.
  document.getElementById('plannerPrintSheet').innerHTML = `
    ${printTimestamp()}
    <h1>Client Ecological Formulation &amp; Treatment Plan</h1>
    <p class="print-date">Therapist Toolkit Treatment Planning Tool</p>
    ${plannerGoal() ? `<p class="print-goal">Treatment ${escapeXml(plannerGoal().label.toLowerCase())}: ${escapeXml(plannerGoal().statement)}.</p>` : ''}
    <p class="print-disclaimer">${data.planner.disclaimer}</p>

    <h2>Ecological Map</h2>
    ${buildPrintDiagramHtml()}

    <h2>Factors Entered</h2>
    ${factorsHtml || '<p>None entered.</p>'}
    ${topContributorsPrintHtml()}

    <h2>Interventions</h2>
    ${myInterventionsPrintHtml()}


    ${phase3ChecklistPrintHtml() ? `<h2>End of Treatment</h2>${phase3ChecklistPrintHtml()}` : ''}

    ${notesBoxHtml}

    <h2>Clinical Guidance Notes</h2>
    <ul>${notesHtml || '<li>None.</li>'}</ul>`;
}

function renderFooter(data) {
  document.getElementById('footerLeft').innerHTML =
    `<strong>${data.footer.orgName}</strong><span>${data.footer.subLine}</span>`;
  document.getElementById('footerRight').innerHTML = `<p>${data.footer.fundingText}</p>`;
}

// ── Scroll fade-in animations ────────────────
function initFadeObserver() {
  const fadeEls = document.querySelectorAll('[data-fade]');
  const fadeObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        fadeObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  fadeEls.forEach(el => fadeObserver.observe(el));
}

// ── Scroll progress bar ──────────────────────
const scrollProgress = document.getElementById('scrollProgress');
window.addEventListener('scroll', () => {
  const total = document.documentElement.scrollHeight - window.innerHeight;
  scrollProgress.style.width = (window.scrollY / total * 100) + '%';
}, { passive: true });

// ── Sticky step bar: a soft shadow once it's pinned under the header ──
window.addEventListener('scroll', () => {
  const bar = document.querySelector('.planner-stepper-row');
  if (!bar) return;
  const pinned = bar.getBoundingClientRect().top <= document.getElementById('mainNav').offsetHeight + 1 && window.scrollY > 0;
  bar.classList.toggle('is-stuck', pinned && getComputedStyle(bar).position === 'sticky');
}, { passive: true });

// ── Nav scrolled state ───────────────────────
const mainNav = document.getElementById('mainNav');
window.addEventListener('scroll', () => {
  mainNav.classList.toggle('scrolled', window.scrollY > 40);
}, { passive: true });

// ── Mobile nav ───────────────────────────────
const hamburgerBtn = document.getElementById('hamburgerBtn');
const navMobile    = document.getElementById('navMobile');
const useEl = hamburgerBtn.querySelector('use');

hamburgerBtn.addEventListener('click', () => {
  const isOpen = navMobile.classList.toggle('open');
  useEl.setAttribute('href', isOpen ? '#i-x' : '#i-menu');
});

navMobile.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => {
    navMobile.classList.remove('open');
    useEl.setAttribute('href', '#i-menu');
  });
});

// A print triggered via the OS/keyboard (not the Download button) skips the
// generatePlan() call that button normally does first — regenerate here too
// so that path always reflects the latest edits and uses print dimensions.
window.addEventListener('beforeprint', () => {
  if (plannerState.data && STEP_KEYS[plannerState.currentStep] === 'review') generatePlan();
});

// The Treatment Roadmap used to be a section of this page (#roadmap); it now has its own tab.
if (window.location.hash === '#roadmap') window.location.replace('roadmap.html');

// ── Load content, render, then wire up interactions ──
fetch('content/resources.json', { cache: 'no-cache' }) // always check for the latest library
  .then(res => res.json())
  .then(data => {
    (data.items || []).forEach(item => {
      if (item.type === PRACTICE_TYPE) practiceLibrary[item.title.toLowerCase()] = item;
    });
    // Descriptions can arrive after Review has already rendered.
    if (plannerState.data && STEP_KEYS[plannerState.currentStep] === 'review') generatePlan();
  })
  .catch(() => {}); // previews fall back to "Description coming soon."

loadSiteContent()
  .then(data => {
    renderPlanner(data);
    renderFooter(data);
    loadPersistedPlannerState();
    const stepParam = new URLSearchParams(window.location.search).get('step');
    if (stepParam && STEP_KEYS.includes(stepParam)) {
      plannerState.currentStep = STEP_KEYS.indexOf(stepParam);
      plannerState.openedFromLink = true;
    }
    initPlanner();
    if (plannerState.openedFromLink) document.getElementById('plannerDisclaimer').scrollIntoView({ block: 'start' });
    initFadeObserver();
  });
