/* =============================================
   SELF-CARE AND SUPPORT PAGE
   ============================================= */

function icon(id, extraClass) {
  return `<svg class="icon${extraClass ? ' ' + extraClass : ''}"><use href="#${id}"/></svg>`;
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function render(data) {
  const sc = data.selfCarePage;

  document.getElementById('scLabel').textContent = sc.sectionLabel;
  document.getElementById('scHeading').textContent = sc.heading;
  document.getElementById('scIntro').textContent = sc.intro;

  // "Talk to Someone" moved to its own Consultation tab (consultation.html).
  const tabOrder = ['overview', 'why', 'wins'];
  document.getElementById('scTabsNav').innerHTML = tabOrder.map((key, i) => `
    <button class="tab-btn${i === 0 ? ' active' : ''}" data-panel="panel-${key}">${sc.tabs[key]}</button>`).join('');

  document.getElementById('scConcern').innerHTML =
    `<span class="tab-concern-label">Therapist concern</span><p>${sc.concern}</p>`;
  document.getElementById('scQuote').innerHTML = `"${sc.quote.text}"<cite>— ${sc.quote.cite}</cite>`;

  // A card with an href (e.g. Schedule a Consultation → Consultation) is a link.
  document.getElementById('scItems').innerHTML = sc.items.map((it, i) => {
    const tag = it.href ? 'a' : 'div';
    return `
    <${tag} class="sc-item sc-item-${i + 1}${it.href ? ' sc-item-link' : ''}"${it.href ? ` href="${it.href}"` : ''}>
      ${typeof SELFCARE_TILE_SCENES !== 'undefined' && SELFCARE_TILE_SCENES[i] ? `<div class="sc-preview" aria-hidden="true">${SELFCARE_TILE_SCENES[i]}</div>` : ''}
      <div class="sc-item-body">
        <h4><span class="sc-icon-wrap">${icon(it.icon)}</span>${it.title}</h4>
        <p>${it.body}</p>
      </div>
    </${tag}>`;
  }).join('');

  document.getElementById('scWhyIntro').textContent = sc.why.intro;
  document.getElementById('scWhyGrid').innerHTML = sc.why.cards.map((card, i) => `
    <div class="why-card" data-fade data-delay="${i + 1}">
      <div class="why-icon ${card.colorClass}">${icon(card.icon)}</div>
      <p><strong>${card.lead}</strong> ${card.body}${card.citation ? ` <em>${card.citation}</em>.` : ''}</p>
    </div>`).join('');

  document.getElementById('scTestimonialsHeading').textContent = sc.testimonialsHeading;
  document.getElementById('scTestimonialTrack').innerHTML = sc.testimonials.map(t => `
    <div class="carousel-slide">
      <p class="slide-quote">"${t.text}"</p>
      <footer class="slide-footer">
        <span class="slide-cite">${t.cite}</span>
        <span class="quote-domain">${t.theme}</span>
      </footer>
    </div>`).join('');

  document.getElementById('scWowIntro').textContent = sc.wallOfWins.intro;
  // Animated scene (scenes.js) atop the Wall of Wins.
  if (typeof SELFCARE_SCENES !== 'undefined') document.getElementById('scWowIllus').innerHTML = SELFCARE_SCENES.wins;
  document.getElementById('scWowNoteText').textContent = sc.wallOfWins.prototypeNote;
  document.getElementById('wowNameInput').placeholder = sc.wallOfWins.nameFieldPlaceholder;
  document.getElementById('wowTextInput').placeholder = sc.wallOfWins.formPlaceholder;
  document.getElementById('wowSubmitBtn').textContent = sc.wallOfWins.submitLabel;

  document.getElementById('scGateHeading').textContent = sc.gate.heading;
  document.getElementById('scGateIntro').textContent = sc.gate.intro;
  document.getElementById('scGateLabel').textContent = sc.gate.label;
  document.getElementById('scGateSubmit').textContent = sc.gate.buttonLabel;
  document.getElementById('scGateError').textContent = sc.gate.errorText;

  document.getElementById('scMindfulnessHeading').textContent = sc.mindfulness.heading;
  document.getElementById('scMindfulnessIntro').textContent = sc.mindfulness.intro;
  document.getElementById('mindfulPre').innerHTML = mindfulCardHtml(sc.mindfulness.pre, 'pre');
  document.getElementById('mindfulPost').innerHTML = mindfulCardHtml(sc.mindfulness.post, 'post');

  document.getElementById('footerLeft').innerHTML =
    `<strong>${data.footer.orgName}</strong><span>${data.footer.subLine}</span>`;
  document.getElementById('footerRight').innerHTML = `<p>${data.footer.fundingText}</p>`;
}

// ── Pre/Post-Session Mindfulness — same interaction pattern (expand to
// reveal a paced breathing cycle + short prompts), different accent/copy ──
function mindfulCardHtml(config, variant) {
  return `
    <div class="mindful-card-head">
      <div class="mindful-icon">${icon(config.icon)}</div>
      <div>
        <h5>${config.title}</h5>
        <p class="mindful-subtitle">${config.subtitle}</p>
      </div>
    </div>
    <p class="mindful-intro">${config.intro}</p>
    <button type="button" class="btn btn-outline mindful-start-btn" data-mindful-start="${variant}">${config.startLabel}</button>
    <div class="mindful-practice" data-mindful-practice="${variant}" hidden>
      <div class="mindful-practice-grid">
        <div class="mindful-breath" data-mindful-breath="${variant}">
          <div class="mindful-breath-circle">
            <span class="mindful-breath-label" data-mindful-breathlabel="${variant}" aria-live="polite">Breathe in</span>
          </div>
        </div>
        <ol class="mindful-prompts">${config.prompts.map((p, i) => `<li><span class="mindful-step">${i + 1}</span><span>${p}</span></li>`).join('')}</ol>
      </div>
      <button type="button" class="btn btn-primary mindful-stop-btn" data-mindful-stop="${variant}">${config.stopLabel}</button>
    </div>`;
}

function initMindfulness() {
  const BREATH_PHASES = [
    { label: 'Breathe in', ms: 4000 },
    { label: 'Hold', ms: 2000 },
    { label: 'Breathe out', ms: 4000 }
  ];
  const timers = {};

  function startPractice(variant) {
    const practice = document.querySelector(`[data-mindful-practice="${variant}"]`);
    const circle = document.querySelector(`[data-mindful-breath="${variant}"] .mindful-breath-circle`);
    const label = document.querySelector(`[data-mindful-breathlabel="${variant}"]`);
    if (!practice) return;
    practice.hidden = false;
    // While practising, the Begin button steps aside (I'm ready brings it back).
    document.querySelector(`[data-mindful-start="${variant}"]`).hidden = true;
    clearTimeout(timers[variant]);
    circle.classList.add('is-breathing');
    let phaseIndex = 0;
    (function cyclePhase() {
      const phase = BREATH_PHASES[phaseIndex % BREATH_PHASES.length];
      label.textContent = phase.label;
      timers[variant] = setTimeout(() => { phaseIndex++; cyclePhase(); }, phase.ms);
    })();
    practice.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function stopPractice(variant) {
    const practice = document.querySelector(`[data-mindful-practice="${variant}"]`);
    const circle = document.querySelector(`[data-mindful-breath="${variant}"] .mindful-breath-circle`);
    clearTimeout(timers[variant]);
    if (practice) practice.hidden = true;
    if (circle) circle.classList.remove('is-breathing');
    const start = document.querySelector(`[data-mindful-start="${variant}"]`);
    start.hidden = false;
    start.focus();
  }

  document.querySelectorAll('[data-mindful-start]').forEach(btn => {
    btn.addEventListener('click', () => startPractice(btn.dataset.mindfulStart));
  });
  document.querySelectorAll('[data-mindful-stop]').forEach(btn => {
    btn.addEventListener('click', () => stopPractice(btn.dataset.mindfulStop));
  });
}

// ── Access gate — simple client-side UX gate for this prototype, not
// secure authentication. Unlock state only lives for this browser tab. ──
const SC_GATE_PASSWORD = '2026';
const SC_GATE_SESSION_KEY = 'scSelfCareUnlocked';

function initSelfCareGate() {
  const backdrop = document.getElementById('scGateBackdrop');
  const mainContent = document.getElementById('scMainContent');
  const form = document.getElementById('scGateForm');
  const input = document.getElementById('scGatePassword');
  const errorEl = document.getElementById('scGateError');
  const closeBtn = document.getElementById('scGateClose');

  function unlock() {
    try { sessionStorage.setItem(SC_GATE_SESSION_KEY, '1'); } catch (e) { /* ignore */ }
    backdrop.hidden = true;
    mainContent.hidden = false;
    document.body.classList.remove('scgate-open');
  }

  let alreadyUnlocked = false;
  try { alreadyUnlocked = sessionStorage.getItem(SC_GATE_SESSION_KEY) === '1'; } catch (e) { /* ignore */ }

  if (alreadyUnlocked) {
    unlock();
  } else {
    document.body.classList.add('scgate-open');
    requestAnimationFrame(() => input.focus());
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (input.value === SC_GATE_PASSWORD) {
      errorEl.hidden = true;
      input.classList.remove('has-error');
      unlock();
    } else {
      errorEl.hidden = false;
      input.classList.add('has-error');
      input.setAttribute('aria-invalid', 'true');
      input.select();
      input.focus();
    }
  });

  // "X" out of the password screen entirely rather than dismiss it in
  // place — there's no unlocked content to fall back to, so leave the page.
  closeBtn.addEventListener('click', () => {
    window.location.href = 'index.html';
  });
}

// "Talk to Someone" and the peer therapists moved to the Consultation tab —
// send old links to them there (on load, and if only the #hash changes).
function redirectMovedSections() {
  if (window.location.hash === '#consult') window.location.replace('consultation.html');
  else if (window.location.hash === '#peers') window.location.replace('consultation.html#peers');
}
redirectMovedSections();
window.addEventListener('hashchange', redirectMovedSections);

// Gate doesn't depend on fetched content, so it runs immediately — the
// page is locked from the very first paint, not just after data loads.
initSelfCareGate();

// ── Carousel ──────────────────────────────────
function initCarouselInstance(carouselEl) {
  const track   = carouselEl.querySelector('.carousel-track');
  const slides  = carouselEl.querySelectorAll('.carousel-slide');
  const dotsEl  = carouselEl.querySelector('.carousel-dots');
  const prevBtn = carouselEl.querySelector('.carousel-prev');
  const nextBtn = carouselEl.querySelector('.carousel-next');

  if (!track || !slides.length) return;

  let current = 0;
  let timer;
  const total = slides.length;

  dotsEl.innerHTML = '';
  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', 'Quote ' + (i + 1));
    dot.addEventListener('click', () => goTo(i));
    dotsEl.appendChild(dot);
  });

  function goTo(index) {
    current = (index + total) % total;
    track.style.transform = `translateX(-${current * 100}%)`;
    dotsEl.querySelectorAll('.dot').forEach((d, i) => d.classList.toggle('active', i === current));
    resetTimer();
  }

  prevBtn.addEventListener('click', () => goTo(current - 1));
  nextBtn.addEventListener('click', () => goTo(current + 1));

  carouselEl.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft')  goTo(current - 1);
    if (e.key === 'ArrowRight') goTo(current + 1);
  });

  function resetTimer() {
    clearInterval(timer);
    timer = setInterval(() => goTo(current + 1), 6000);
  }

  carouselEl.addEventListener('mouseenter', () => clearInterval(timer));
  carouselEl.addEventListener('mouseleave', resetTimer);

  resetTimer();
}

function initCarousel() {
  document.querySelectorAll('.carousel').forEach(initCarouselInstance);
}

// ── Wall of Wins (visual prototype only — nothing persists) ─
let wowPosts = [];

function renderWowGrid() {
  document.getElementById('wowGrid').innerHTML = wowPosts.map(p => `
    <div class="wow-card${p.isNew ? ' wow-card-new' : ''}">
      <p>${escapeHtml(p.text)}</p>
      <span class="wow-author">— ${escapeHtml(p.author)}</span>
    </div>`).join('');
}

function initWallOfWins(config) {
  wowPosts = config.seedPosts.map(p => ({ ...p, isNew: false }));
  renderWowGrid();

  const nameInput = document.getElementById('wowNameInput');
  const textInput = document.getElementById('wowTextInput');
  const submitBtn = document.getElementById('wowSubmitBtn');

  function submit() {
    const text = textInput.value.trim();
    if (!text) return;
    const author = nameInput.value.trim() || config.defaultAuthor;
    wowPosts.unshift({ author, text, isNew: true });
    renderWowGrid();
    textInput.value = '';
    nameInput.value = '';
    textInput.focus();
  }

  submitBtn.addEventListener('click', submit);
  textInput.addEventListener('keydown', e => { if (e.key === 'Enter') submit(); });
}

// ── Tab switching ─────────────────────────────
function initTabs() {
  document.querySelectorAll('#scTabsNav .tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.classList.contains('active')) return;
      document.querySelectorAll('#scTabsNav .tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      document.querySelectorAll('.tab-panel').forEach(p => {
        p.classList.remove('active', 'tab-entering');
        p.style.display = 'none';
      });

      const next = document.getElementById(btn.dataset.panel);
      next.style.display = 'block';
      next.getBoundingClientRect();
      next.classList.add('active');
      requestAnimationFrame(() => {
        requestAnimationFrame(() => next.classList.add('tab-entering'));
      });
    });
  });

  const firstPanel = document.querySelector('.tab-panel.active');
  if (firstPanel) firstPanel.classList.add('tab-entering');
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
loadSiteContent()
  .then(data => {
    render(data);
    initTabs();
    initCarousel();
    initWallOfWins(data.selfCarePage.wallOfWins);
    initMindfulness();
    initFadeObserver();
  });
