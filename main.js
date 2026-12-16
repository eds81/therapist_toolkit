/* =============================================
   THERAPIST TOOLKIT — HOME PAGE (hero + what's inside + footer)
   ============================================= */

function icon(id, extraClass) {
  return `<svg class="icon${extraClass ? ' ' + extraClass : ''}"><use href="#${id}"/></svg>`;
}


// An external link opens in a new tab.
function linkAttrs(href) {
  // External sites and files (PDFs, images) open in a new tab so people don't lose their place.
  return /^https?:|\.(pdf|png|jpe?g|gif|webp)$/i.test(href) ? ` href="${href}" target="_blank" rel="noopener"` : ` href="${href}"`;
}

function render(data) {
  // HERO — the partner logos (or text badges, if no logo is set), each
  // linking to that organization's website
  const badgeEl = document.getElementById('heroBadges');
  const withLogos = data.hero.badges.some(b => b && b.logo);
  badgeEl.classList.toggle('hero-logos', withLogos);
  badgeEl.innerHTML = data.hero.badges.map((b, i) => {
    const badge = typeof b === 'string' ? { text: b } : b;
    if (badge.logo) {
      const img = `<img src="${badge.logo}" alt="${badge.text}" />`;
      return badge.href ? `<a class="hero-logo"${linkAttrs(badge.href)}>${img}</a>` : `<span class="hero-logo">${img}</span>`;
    }
    const cls = `badge ${i === 0 ? 'badge-teal' : 'badge-green'}`;
    return badge.href
      ? `<a class="${cls} badge-link"${linkAttrs(badge.href)}>${badge.text}</a>`
      : `<span class="${cls}">${badge.text}</span>`;
  }).join('');
  document.getElementById('heroHeadline').innerHTML = `${data.hero.headlineLine1}<br/>${data.hero.headlineLine2}`;
  document.getElementById('heroSub').innerHTML = data.hero.sub;
  // The second button only shows when it has text (CMS: leave blank to hide).
  const cta2 = data.hero.ctaSecondary || {};
  document.getElementById('heroActions').innerHTML = `
    <a href="${data.hero.ctaPrimary.href}" class="btn btn-primary">${data.hero.ctaPrimary.text}</a>
    ${cta2.text && cta2.href ? `<a href="${cta2.href}" class="btn btn-outline">${cta2.text}</a>` : ''}`;

  // Discover group outcomes PDF — shown as "coming soon" until a PDF is uploaded
  const outcomes = data.hero.discoverOutcomes;
  const outcomesEl = document.getElementById('heroOutcomes');
  if (outcomes) {
    outcomesEl.innerHTML = `${icon('ic-file-text', 'icon-sm')}<span>${outcomes.text}</span> ` + (outcomes.pdf
      ? `<a${linkAttrs(outcomes.pdf)}>${outcomes.linkText}</a>`
      : `<span class="hero-outcomes-pending">${outcomes.linkText} <em>${outcomes.pendingNote || 'coming soon'}</em></span>`);
  } else outcomesEl.hidden = true;

  // In the news — an article about the toolkit
  const news = data.hero.news;
  const newsEl = document.getElementById('heroNews');
  if (news && news.href) {
    newsEl.innerHTML = `${icon('ic-message', 'icon-sm')}<span>${news.text}</span> <a${linkAttrs(news.href)}>${news.linkText}</a>${news.source ? `<span class="hero-news-source">${news.source}</span>` : ''}`;
  } else newsEl.hidden = true;

  // WHAT'S INSIDE
  const tour = data.tour;
  document.getElementById('tourLabel').textContent = tour.sectionLabel;
  document.getElementById('tourHeading').textContent = tour.heading;
  document.getElementById('tourIntro').textContent = tour.intro;
  // The cards come from tool-cards.js (shared with the About page).
  document.getElementById('tourGrid').innerHTML = tour.tools.map((t, i) => tourCardHtml(t, tour, i, { fade: true })).join('');

  // FOOTER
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
    initFadeObserver();
  });
