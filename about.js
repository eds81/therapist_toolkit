/* =============================================
   ABOUT OUR PARTNERSHIP — research model (Discover, Design, Build, Test),
   why the toolkit exists, toolkit FAQ, team
   ============================================= */

function icon(id, extraClass) {
  return `<svg class="icon${extraClass ? ' ' + extraClass : ''}"><use href="#${id}"/></svg>`;
}

function linkAttrs(href) {
  // External sites and files (PDFs, images) open in a new tab so people don't lose their place.
  return /^https?:|\.(pdf|png|jpe?g|gif|webp)$/i.test(href) ? ` href="${href}" target="_blank" rel="noopener"` : ` href="${href}"`;
}

function render(data) {
  // PAGE HEADER + CLOSING CALL-TO-ACTION
  const page = data.aboutPage;
  document.getElementById('aboutPageLabel').textContent = page.sectionLabel;
  document.getElementById('aboutPageHeading').textContent = page.heading;
  document.getElementById('aboutPageIntro').textContent = page.intro;

  // Photo beside the header
  const photo = page.photo;
  const photoEl = document.getElementById('aboutPhoto');
  if (photo && photo.src) {
    photoEl.innerHTML = `<img src="${photo.src}" alt="${photo.alt || ''}" />${photo.caption ? `<figcaption>${photo.caption}</figcaption>` : ''}`;
  } else photoEl.hidden = true;

  // In the news (same link as on the home page; edited under Home → Hero)
  const news = data.hero && data.hero.news;
  const newsEl = document.getElementById('aboutNews');
  if (news && news.href) {
    newsEl.innerHTML = `${icon('ic-message', 'icon-sm')}<span>${news.text}</span> <a${linkAttrs(news.href)}>${news.linkText}</a>${news.source ? `<span class="hero-news-source">${news.source}</span>` : ''}`;
  } else newsEl.hidden = true;
  document.getElementById('exploreHeading').textContent = page.explore.heading;
  document.getElementById('exploreBody').textContent = page.explore.body;
  document.getElementById('exploreActions').innerHTML = `
    <a class="btn btn-primary" href="${page.explore.primaryHref}">${page.explore.primaryText}</a>
    <a class="btn btn-outline" href="${page.explore.secondaryHref}">${page.explore.secondaryText}</a>`;

  // RESEARCH MODEL
  document.getElementById('researchLabel').textContent = data.research.sectionLabel;
  document.getElementById('researchHeading').textContent = data.research.heading;
  document.getElementById('researchIntro').innerHTML = data.research.intro;

  const aims = data.research.aims;
  document.getElementById('aimsRow').innerHTML = aims.map((aim, i) => {
    const cardHtml = `
      <div class="aim-card ${aim.colorClass}" data-fade data-delay="${i + 1}">
        <div class="aim-top"><div class="aim-num">${aim.num}</div>${icon(['ic-search', 'ic-edit', 'ic-check-circle'][i] || 'ic-check-circle', 'aim-icon')}</div>
        <h3>${aim.title}</h3>
        <p>${aim.body}</p>
      </div>`;
    const arrowHtml = i < aims.length - 1
      ? `<div class="aim-arrow" data-fade data-delay="${i + 2}">${icon('i-arrow-right')}</div>` : '';
    return cardHtml + arrowHtml;
  }).join('');

  // Discover group outcomes PDF (same link as on the home page; edited under Home → Hero)
  const outcomes = data.hero && data.hero.discoverOutcomes;
  const outcomesEl = document.getElementById('aboutOutcomes');
  if (outcomes) {
    outcomesEl.innerHTML = `${icon('ic-file-text', 'icon-sm')}<span>${outcomes.text}</span> ` + (outcomes.pdf
      ? `<a${linkAttrs(outcomes.pdf)}>${outcomes.linkText}</a>`
      : `<span class="hero-outcomes-pending">${outcomes.linkText} <em>${outcomes.pendingNote || 'coming soon'}</em></span>`);
  } else outcomesEl.hidden = true;

  document.getElementById('quotesHeading').textContent = data.research.quotesHeading;
  document.querySelector('[data-carousel="research"] .carousel-track').innerHTML = data.research.quotes.map(q => `
    <div class="carousel-slide">
      <p class="slide-quote">"${q.text}"</p>
      <footer class="slide-footer">
        <span class="slide-cite">${q.cite}</span>
        <span class="quote-domain">${q.domain}</span>
      </footer>
    </div>`).join('');

  // WHY IT EXISTS
  document.getElementById('whyLabel').textContent = data.why.sectionLabel;
  document.getElementById('whyHeading').textContent = data.why.heading;
  document.getElementById('whyGrid').innerHTML = data.why.cards.map((card, i) => `
    <div class="why-card" data-fade data-delay="${i + 1}">
      <div class="why-icon ${card.colorClass}">${icon(card.icon)}</div>
      <p><strong>${card.lead}</strong> ${card.body} <em>${card.citation}</em>.</p>
    </div>`).join('');
  document.getElementById('whyPullQuote').innerHTML =
    `"${data.why.pullQuote.text}"<cite>— ${data.why.pullQuote.cite}</cite>`;

  // QUESTIONS — each question shows a short, animated version first (CMS:
  // the "short" fields), with the full client copy under "Read more". Its
  // "why" question is the section just above, so it isn't repeated; the
  // original numbers ("3. How Was…") are dropped so the list doesn't skip one.
  const faq = data.toolkitFaq;
  document.getElementById('faqLabel').textContent = data.faqSection.sectionLabel;
  document.getElementById('faqHeading').textContent = data.faqSection.heading;
  const readMore = data.faqSection.readMoreLabel || 'Read more';
  const TOOL = {
    roadmap: { icon: 'ic-map', href: 'roadmap.html' },
    planner: { icon: 'ic-target', href: 'planning-tool.html' },
    library: { icon: 'ic-book-open', href: 'resource-library.html' },
    schools: { icon: 'ic-school', href: 'schools.html' },
    selfcare: { icon: 'ic-heart', href: 'self-care.html' },
    consultation: { icon: 'ic-message', href: 'consultation.html' }
  };
  const USE_TOOLS = ['planner', 'library', 'schools', 'selfcare'];
  const faqItem = (heading, body, full, open, ic) => `
    <details class="faq-item"${open ? ' open' : ''}>
      <summary><span class="faq-q">${ic ? icon(ic, 'icon-sm') : ''}<span>${heading.replace(/^\s*\d+\.\s*/, '')}</span></span></summary>
      <div class="faq-item-body">
        <div class="faq-anim">${body}</div>
        ${full ? `<details class="faq-more"><summary>${readMore}</summary><div class="faq-more-body">${full}</div></details>` : ''}
      </div>
    </details>`;

  // 1. Goal: an arrow lands in the target; three points pop in.
  const goalBody = `
    <div class="fa-goal">
      <svg class="fa-target" viewBox="0 0 120 120" aria-hidden="true">
        <circle class="fa-ring fa-ring-1" cx="60" cy="60" r="50"/>
        <circle class="fa-ring fa-ring-2" cx="60" cy="60" r="35"/>
        <circle class="fa-ring fa-ring-3" cx="60" cy="60" r="20"/>
        <circle class="fa-bull" cx="60" cy="60" r="7"/>
        <g class="fa-arrow"><line x1="60" y1="60" x2="104" y2="16"/><path d="M104 16 l-12 2 l10 10 Z"/><path d="M98 22 l8 -2 M100 26 l8 -2"/></g>
      </svg>
      <div>
        <p class="fa-lead">${faq.goal.short || ''}</p>
        <ul class="fa-points">${(faq.goal.points || []).map((pt, i) => `<li style="--i:${i}">${icon(['ic-layers', 'ic-map', 'ic-heart'][i] || 'ic-check-circle', 'icon-sm')}<span>${pt}</span></li>`).join('')}</ul>
      </div>
    </div>`;
  const goalFull = faq.goal.paragraphs.map(p => `<p>${p}</p>`).join('');

  // 2. How: Discover → Design → Build → Test with a travelling dot, then each
  // concern as a speech bubble → its tool.
  const stages = faq.how.stages || [];
  const howBody = `
    <p class="fa-lead">${faq.how.shortIntro || ''}</p>
    <div class="fa-stages" style="--n:${stages.length}">
      <span class="fa-stages-line" aria-hidden="true"><span class="fa-stages-dot"></span></span>
      ${stages.map((s, i) => `<span class="fa-stage" style="--i:${i}"><b>${icon(['ic-search', 'ic-edit', 'ic-tool', 'ic-check-circle'][i] || 'ic-star', 'icon-sm')}</b>${s}</span>`).join('')}
    </div>
    <div class="fa-pairs">${faq.how.pairs.map((pair, i) => {
      const t = TOOL[pair.tool] || TOOL.roadmap;
      return `
      <div class="fa-pair" style="--i:${i}">
        <p class="fa-bubble">“${pair.concern}”</p>
        <span class="fa-pair-arrow" aria-hidden="true">${icon('i-arrow-right', 'icon-sm')}</span>
        <a class="fa-fix" href="${t.href}"><span class="fa-fix-icon">${icon(t.icon, 'icon-sm')}</span><span>${pair.short || pair.solution}</span></a>
      </div>`;
    }).join('')}</div>`;
  const howFull = `<p>${faq.how.intro}</p>` + faq.how.pairs.map(pair => `
      <div class="faq-pair">
        <p class="faq-concern"><strong>Therapist concern:</strong> ${pair.concern}</p>
        <p class="faq-solution"><strong>Toolkit solution:</strong> ${pair.solution}</p>
      </div>`).join('');

  // 3. Includes: the same tool cards as the home page's "Eight tools, one
  // goal" (tool-cards.js), so the two stay consistent.
  const tour = data.tour;
  const includesBody = typeof tourCardHtml === 'function' && tour && tour.tools
    ? `<div class="tour-grid faq-tour-grid">${tour.tools.map((t, i) => tourCardHtml(t, tour, i, { compact: true })).join('')}</div>`
    : '';
  const includesFull = faq.includes.items.map(it => `
      <div class="faq-includes-item">
        <span class="faq-letter">${it.letter}.</span>
        <p><strong>${it.title}:</strong> ${it.body}</p>
      </div>`).join('');

  // 4. How to use it: four cards, the tips as sticky notes, and a waving
  // therapist with the closing line.
  const u = faq.useIt;
  const waver = typeof orientTherapist === 'function'
    ? `<svg class="fa-waver" viewBox="40 40 90 180" aria-hidden="true">${orientTherapist(80, 212, [20, -34], '0 0 0; -28 0 0; 0 0 0')}</svg>` : '';
  const useBody = `
    <p class="fa-lead">${u.shortIntro || u.intro}</p>
    <div class="tour-grid faq-use-grid">${u.guidance.map((g, i) => {
      // The home page's tool cards: the tool's preview, and this idea slides up on hover.
      const key = USE_TOOLS[i] || 'roadmap';
      const card = { key, href: (TOOL[key] || TOOL.roadmap).href, title: g.shortTitle || g.title };
      return typeof tourCardHtml === 'function' ? tourCardHtml(card, tour, i, { reveal: g.short || g.body }) : '';
    }).join('')}</div>
    <ul class="fa-notes">${(u.tipsShort || u.tips).map((tip, i) => `<li style="--i:${i}">${i === 3 ? `<a href="consultation.html">${tip}</a>` : tip}</li>`).join('')}</ul>
    <div class="fa-closing">
      ${waver}
      <p>${u.closing.short || u.closing.pre} <a href="${u.closing.linkHref}">${u.closing.linkText}</a></p>
    </div>`;
  const useFull = `<p>${u.intro}</p>` +
    u.guidance.map(g => `<p><strong>${g.title}</strong> ${g.body}</p>`).join('') +
    `<ul class="how-to-use-tips">${u.tips.map(t => `<li>${t}</li>`).join('')}</ul>` +
    `<p>${u.closing.pre} <a href="${u.closing.linkHref}">${u.closing.linkText}</a> ${u.closing.post}</p>`;

  document.getElementById('faqAccordion').innerHTML = [
    faqItem(faq.goal.heading, goalBody, goalFull, true, 'ic-target'),
    faqItem(faq.how.heading, howBody, howFull, false, 'ic-users'),
    faqItem(faq.includes.heading, includesBody, includesFull, false, 'ic-layers'),
    faqItem(faq.useIt.heading, useBody, useFull, false, 'ic-compass'),
  ].join('');

  // TEAM
  document.getElementById('teamLabel').textContent = data.team.sectionLabel;
  document.getElementById('teamHeading').textContent = data.team.heading;
  document.getElementById('teamIntro').textContent = data.team.intro;
  document.getElementById('teamCards').innerHTML = data.team.members.map((m, i) => `
    <div class="team-card" data-fade data-delay="${i + 1}">
      ${m.logo
        ? `<div class="team-logo-img"><img src="${m.logo}" alt="${m.title} logo" /></div>`
        : `<div class="team-logo ${m.logoClass}">${m.logoLine1}${m.logoLine2 ? `<br/><span>${m.logoLine2}</span>` : ''}</div>`}
      <h3>${m.title}</h3>
      <p>${m.body}</p>
      <div class="funding-tag">${m.fundingTag}</div>
    </div>`).join('');

  // FOOTER
  document.getElementById('footerLeft').innerHTML =
    `<strong>${data.footer.orgName}</strong><span>${data.footer.subLine}</span>`;
  document.getElementById('footerRight').innerHTML = `<p>${data.footer.fundingText}</p>`;
}

// ── Old deep links ───────────────────────────
// Sections that moved off this page: the Treatment Roadmap now has its own tab
// (the ecosystem lives in the Treatment Planning Tool), and the schools tab has its own page.
function redirectOldLinks() {
  const hash = window.location.hash.replace('#', '');
  if (hash === 'tab-schools') { window.location.replace('schools.html'); return true; }
  if (['tab-roadmap', 'toolkit', 'howToUse', 'about'].includes(hash)) { window.location.replace('roadmap.html'); return true; }
  return false;
}

// ── Quote carousel ───────────────────────────
function initCarousel() {
  document.querySelectorAll('.carousel').forEach(initCarouselInstance);
}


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
if (!redirectOldLinks()) {
  loadSiteContent()
    .then(data => {
      render(data);
      initCarousel();
      initFadeObserver();
    });
}
