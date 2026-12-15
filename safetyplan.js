/* =============================================
   MAKE A SAFETY PLAN
   Step-by-step Stanley-Brown style safety plan builder
   ============================================= */

// Date + time (with time zone) stamped at the top of every generated PDF,
// so the client, therapist, and school can all tell when it was made.
function printTimestamp() {
  const stamp = new Date().toLocaleString(undefined, {
    year: 'numeric', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short'
  });
  return `<p class="print-timestamp">Generated ${stamp}</p>`;
}

function escapeText(str) {
  return String(str == null ? '' : str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function icon(id, extraClass) {
  return `<svg class="icon${extraClass ? ' ' + extraClass : ''}"><use href="#${id}"/></svg>`;
}

const SP_STEP_KEYS = ['warningSigns', 'internalCoping', 'distraction', 'askForHelp', 'professionals', 'environment'];
const STEP_KEYS = [...SP_STEP_KEYS, 'review'];

const spState = { data: null, items: {}, currentStep: 0 };
SP_STEP_KEYS.forEach(k => { spState.items[k] = []; });

const SP_STORAGE_KEY = 'therapistToolkitSafetyPlanState';

function persistSpState() {
  try {
    localStorage.setItem(SP_STORAGE_KEY, JSON.stringify({
      items: spState.items,
      currentStep: spState.currentStep
    }));
  } catch (e) { /* localStorage unavailable — fail silently */ }
}

function loadPersistedSpState() {
  try {
    const raw = localStorage.getItem(SP_STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (!saved || !saved.items) return;
    SP_STEP_KEYS.forEach(k => {
      if (Array.isArray(saved.items[k])) spState.items[k] = saved.items[k];
    });
    spState.currentStep = saved.currentStep || 0;
  } catch (e) { /* ignore corrupt or inaccessible storage */ }
}

function render(data) {
  spState.data = data;
  const p = data.safetyPlanPage;

  document.getElementById('spLabel').textContent = p.sectionLabel;
  document.getElementById('spHeading').textContent = p.heading;
  document.getElementById('spIntro').textContent = p.intro;
  document.getElementById('spCrisisBanner').innerHTML = `${icon('i-phone', 'icon-sm')}<span>${p.crisisBanner}</span>`;
  document.getElementById('spDisclaimer').innerHTML = `${icon('ic-shield', 'icon-xs')}<span>${p.disclaimer}</span>`;
  document.getElementById('spReviewHeading').textContent = p.reviewHeading;
  document.getElementById('spReviewIntro').textContent = p.reviewIntro;
  document.getElementById('spBackBtn').textContent = p.backButtonLabel;
  document.getElementById('spDownloadBtn').textContent = p.downloadButtonLabel;
  document.getElementById('spDownloadHint').textContent = p.downloadHint;
  document.getElementById('spResetBtn').textContent = p.resetButtonLabel;
  document.getElementById('spRestartLink').textContent = p.resetButtonLabel;
  document.getElementById('spEmptyState').textContent = p.emptyStateText;

  document.getElementById('spSteps').innerHTML = p.steps.map(step => `
    <div class="sp-step" data-step="${step.key}">
      <h3 class="sp-step-heading">${icon(SP_STEP_ICONS[step.key] || 'ic-clipboard', 'icon-sm')}<span>${step.heading}</span></h3>
      <p class="sp-step-intro">${step.intro}</p>
      <div class="planner-input-group">
        <input type="text" class="planner-input" data-step="${step.key}" placeholder="${step.placeholder}" />
        <button type="button" class="planner-add-btn" data-step="${step.key}" aria-label="${step.addButtonLabel}">${icon('i-plus', 'icon-xs')}</button>
      </div>
      <div class="planner-chips sp-chips" data-step="${step.key}"></div>
    </div>`).join('');

  const stepLabels = p.steps.map(s => s.stepLabel).concat(['Review']);
  const stepKeys = p.steps.map(s => s.key).concat(['review']);
  // One tile per step: number + icon, label, and how many items it has so far.
  document.getElementById('spStepper').innerHTML = stepLabels.map((label, i) => `
    <button type="button" class="sp-track-item" data-step-index="${i}" data-key="${stepKeys[i]}" aria-label="Step ${i + 1}: ${label}">
      <span class="sp-track-icon">${icon(SP_STEP_ICONS[stepKeys[i]] || 'ic-clipboard')}<b>${i + 1}</b></span>
      <span class="sp-track-label">${label}</span>
      <span class="sp-track-count"></span>
    </button>`).join('');

  document.getElementById('footerLeft').innerHTML =
    `<strong>${data.footer.orgName}</strong><span>${data.footer.subLine}</span>`;
  document.getElementById('footerRight').innerHTML = `<p>${data.footer.fundingText}</p>`;
}

// What each safety plan step is about, at a glance.
const SP_STEP_ICONS = { warningSigns: 'ic-alert', internalCoping: 'ic-sun', distraction: 'ic-coffee', askForHelp: 'ic-users',
  professionals: 'ic-briefcase', environment: 'ic-lock', review: 'ic-clipboard' };

function initSafetyPlan() {
  const section = document.getElementById('safetyPlan');
  if (!section) return;
  const p = spState.data.safetyPlanPage;

  function renderChips(key) {
    const container = section.querySelector(`.sp-chips[data-step="${key}"]`);
    if (!container) return;
    container.innerHTML = spState.items[key].map((text, i) => `
      <span class="planner-chip planner-chip-neutral">
        <span class="planner-chip-text">${text}</span>
        <button type="button" class="planner-chip-remove" data-step="${key}" data-index="${i}" aria-label="Remove">${icon('i-x', 'icon-xs')}</button>
      </span>`).join('');
  }

  function updateActionState() {
    const any = SP_STEP_KEYS.some(k => spState.items[k].length);
    renderStepperState(); // keep each tile's "N added" count current
    document.getElementById('spDownloadBtn').disabled = !any;
    document.getElementById('spEmptyState').style.display = any ? 'none' : 'block';
  }

  // A step tile is "filled" once it has at least one item; the current step is
  // highlighted. Every step can be opened at any time.
  function renderStepperState() {
    document.querySelectorAll('.sp-track-item').forEach(item => {
      const i = parseInt(item.dataset.stepIndex, 10);
      const key = item.dataset.key;
      const n = spState.items[key] ? spState.items[key].length : 0;
      item.classList.toggle('is-current', i === spState.currentStep);
      item.classList.toggle('is-filled', n > 0);
      item.setAttribute('aria-current', i === spState.currentStep ? 'step' : 'false');
      item.querySelector('.sp-track-count').textContent = key === 'review' ? '' : n ? `${n} added` : '';
    });
    const filled = SP_STEP_KEYS.filter(k => spState.items[k].length).length;
    document.getElementById('spProgressText').textContent = `Step ${spState.currentStep + 1} of ${STEP_KEYS.length} · ${filled} of ${SP_STEP_KEYS.length} sections filled in`;
    document.getElementById('spProgressBar').style.width = `${(spState.currentStep / (STEP_KEYS.length - 1)) * 100}%`;
  }

  function buildPrintSheet() {
    const sections = p.steps.map(step => {
      const items = spState.items[step.key];
      const list = items.length
        ? `<ul>${items.map(t => `<li>${t}</li>`).join('')}</ul>`
        : `<p class="print-empty">Nothing entered for this step.</p>`;
      return `<h2>${step.heading}</h2>${list}`;
    }).join('');

    document.getElementById('spPrintSheet').innerHTML = `
      ${printTimestamp()}
      <h1>${spState.data.footer.orgName} — Safety Plan</h1>
      <p class="print-disclaimer">${p.crisisBanner}</p>
      ${sections}
    `;
  }

  // ── From the Treatment Planning Tool ──
  // Every protective factor mapped in the planner (read from this browser's
  // saved planner progress), each with a button to add it to the current step.
  // The planner's top protective factors come first.
  const PLANNER_STORAGE_KEY = 'therapistToolkitPlannerState';
  function plannerSafetyFactors() {
    const planner = spState.data.planner || {};
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(PLANNER_STORAGE_KEY) || 'null'); } catch (e) { /* ignore */ }
    if (!saved || !saved.factors) return [];
    const list = [];
    (planner.rings || []).forEach(r => {
      const factors = (saved.factors[r.key] && saved.factors[r.key].protective) || [];
      const marked = id => ((saved.protectiveActionsByFactor || {})[id] || []).includes('safetyPlan');
      factors.forEach(f => { if (f && f.text) list.push({ id: f.id, text: f.text, ringLabel: r.label, marked: marked(f.id) }); });
    });
    const top = ((saved.topContributors && saved.topContributors.protective) || []).filter(id => id !== null);
    // marked "Add to the safety plan" in the planner first, then the other top ones
    const rank = f => { const i = top.indexOf(f.id); return (f.marked ? 0 : 1000) + (i === -1 ? 500 : i); };
    return list.map((f, i) => ({ f, i })).sort((a, b) => (rank(a.f) - rank(b.f)) || (a.i - b.i)).map(x => x.f);
  }

  function renderFromPlanner() {
    const el = document.getElementById('spFromPlanner');
    const key = STEP_KEYS[spState.currentStep];
    const factors = key === 'review' ? [] : plannerSafetyFactors();
    if (!factors.length) { el.hidden = true; el.innerHTML = ''; return; }
    const cfg = p.fromPlanner || {};
    const stepLabel = (p.steps.find(s => s.key === key) || {}).stepLabel || '';
    el.innerHTML = `
      <div class="sp-from-planner-head">
        ${icon('ic-shield', 'icon-sm')}
        <div>
          <strong>${escapeText(cfg.heading || 'From your Treatment Planning Tool')}</strong>
          ${cfg.intro ? `<p>${escapeText(cfg.intro)}</p>` : ''}
        </div>
      </div>
      <ul class="sp-from-planner-list">${factors.map(f => {
        const added = spState.items[key].some(t => t.toLowerCase() === f.text.toLowerCase());
        return `<li>
          <span class="sp-from-planner-text">${escapeText(f.text)}<em>${escapeText(f.ringLabel)}</em>${f.marked ? `<span class="sp-from-planner-marked">${icon('ic-star', 'icon-xs')}${escapeText(cfg.markedLabel || 'Marked for the safety plan')}</span>` : ''}</span>
          <button type="button" class="sp-from-planner-btn" data-factor-text="${escapeText(f.text)}"${added ? ' disabled' : ''}>
            ${added ? `${icon('ic-check-circle', 'icon-xs')}${escapeText(cfg.addedLabel || 'Added')}` : `${icon('i-plus', 'icon-xs')}${escapeText((cfg.addLabel || 'Add to') + ' ' + stepLabel)}`}
          </button>
        </li>`;
      }).join('')}</ul>`;
    el.hidden = false;
  }
  document.getElementById('spFromPlanner').addEventListener('click', e => {
    const btn = e.target.closest('.sp-from-planner-btn');
    if (!btn || btn.disabled) return;
    addItem(STEP_KEYS[spState.currentStep], btn.dataset.factorText);
  });
  // The planner open in another tab: pick up its changes right away.
  window.addEventListener('storage', e => { if (e.key === PLANNER_STORAGE_KEY) renderFromPlanner(); });

  function addItem(key, text) {
    text = text.trim();
    if (!text) return;
    spState.items[key].push(text);
    renderChips(key);
    updateActionState();
    buildPrintSheet();
    persistSpState();
    renderFromPlanner();
  }

  function removeItem(key, index) {
    spState.items[key].splice(index, 1);
    renderChips(key);
    updateActionState();
    buildPrintSheet();
    persistSpState();
    renderFromPlanner();
  }

  function goToStep(index) {
    if (index < 0 || index > STEP_KEYS.length - 1) return;
    spState.currentStep = index;

    const onReview = STEP_KEYS[index] === 'review';
    const currentKey = onReview ? null : STEP_KEYS[index];

    document.querySelectorAll('.sp-step').forEach(stepEl => {
      stepEl.classList.toggle('step-hidden', !onReview && stepEl.dataset.step !== currentKey);
    });

    document.getElementById('spStepHeader').hidden = onReview;
    document.getElementById('spStepNav').hidden = onReview;
    document.getElementById('spReviewHeader').hidden = !onReview;
    document.getElementById('spActions').hidden = !onReview;

    if (!onReview) {
      const stepData = p.steps.find(s => s.key === currentKey);
      document.getElementById('spStepTitle').textContent = `Step ${index + 1} of ${STEP_KEYS.length}: ${stepData.stepLabel}`;
      document.getElementById('spStepHint').textContent = p.stepHint;
      document.getElementById('spBackBtn').hidden = index === 0;
      document.getElementById('spNextBtn').textContent = index === p.steps.length - 1 ? p.reviewButtonLabel : p.nextButtonLabel;
    }

    renderStepperState();
    persistSpState();
    renderFromPlanner();
  }

  section.querySelectorAll('.planner-add-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = section.querySelector(`.planner-input[data-step="${btn.dataset.step}"]`);
      addItem(btn.dataset.step, input.value);
      input.value = '';
      input.focus();
    });
  });

  section.querySelectorAll('.planner-input').forEach(input => {
    input.addEventListener('keydown', e => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      addItem(input.dataset.step, input.value);
      input.value = '';
    });
  });

  section.addEventListener('click', e => {
    const removeBtn = e.target.closest('.planner-chip-remove');
    if (!removeBtn) return;
    removeItem(removeBtn.dataset.step, parseInt(removeBtn.dataset.index, 10));
  });

  function resetSafetyPlan() {
    SP_STEP_KEYS.forEach(k => {
      spState.items[k] = [];
      renderChips(k);
    });
    spState.currentStep = 0;
    goToStep(0);
    updateActionState();
    try { localStorage.removeItem(SP_STORAGE_KEY); } catch (e) { /* ignore */ }
  }

  document.getElementById('spDownloadBtn').addEventListener('click', () => { buildPrintSheet(); window.print(); });
  // A print started from the keyboard/browser menu skips the button — rebuild
  // here too so the sheet (and its timestamp) is always current.
  window.addEventListener('beforeprint', buildPrintSheet);
  document.getElementById('spResetBtn').addEventListener('click', resetSafetyPlan);
  document.getElementById('spRestartLink').addEventListener('click', resetSafetyPlan);

  document.getElementById('spBackBtn').addEventListener('click', () => goToStep(spState.currentStep - 1));
  document.getElementById('spNextBtn').addEventListener('click', () => goToStep(spState.currentStep + 1));
  document.querySelectorAll('.sp-track-item').forEach(item => {
    item.addEventListener('click', () => goToStep(parseInt(item.dataset.stepIndex, 10)));
  });

  // Restore any previously entered items before landing on the saved step.
  SP_STEP_KEYS.forEach(k => renderChips(k));
  updateActionState();
  buildPrintSheet();
  goToStep(spState.currentStep);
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

// ── Load content, render, then wire up interactions ──
loadPersistedSpState();
loadSiteContent()
  .then(data => {
    render(data);
    initSafetyPlan();
    initFadeObserver();
  });
