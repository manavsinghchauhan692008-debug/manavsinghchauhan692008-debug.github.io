// =========================================================
// Manav Singh Chauhan — Portfolio Interactions
// =========================================================

document.addEventListener('DOMContentLoaded', () => {
  const html = document.documentElement;
  const toast = document.getElementById('toast');
  let toastTimer = null;

  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg.startsWith('✓') ? msg : `✓ ${msg}`;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
  }

  async function copyText(text, successMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
    } catch {
      showToast(text);
    }
  }

  // 1. Dark / Light Theme Toggle
  const themeToggle = document.getElementById('themeToggle');
  const themeIcon = document.getElementById('themeIcon');

  function applyTheme(theme) {
    const safeTheme = theme === 'light' ? 'light' : 'dark';
    html.setAttribute('data-theme', safeTheme);
    if (themeIcon) themeIcon.textContent = safeTheme === 'dark' ? '☀️' : '🌙';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', safeTheme === 'dark' ? '#020204' : '#fafafa');
    try {
      localStorage.setItem('msc_portfolio_theme', safeTheme);
    } catch {}
  }

  let savedTheme = 'dark';
  try {
    savedTheme = localStorage.getItem('msc_portfolio_theme') || 'dark';
  } catch {}
  applyTheme(savedTheme);
  themeToggle?.addEventListener('click', () => {
    applyTheme(html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  });

  // 2. Mobile Menu Toggle
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const navLinks = document.getElementById('navLinks');

  function setMenuOpen(isOpen) {
    if (!navLinks || !mobileMenuBtn) return;
    navLinks.classList.toggle('open', isOpen);
    mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
  }

  mobileMenuBtn?.addEventListener('click', () => {
    setMenuOpen(!navLinks?.classList.contains('open'));
  });
  navLinks?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setMenuOpen(false));
  });

  // 3. Scroll Progress, Back-to-Top, Navbar Elevation & Active Section Scroll-Spy
  const navbar = document.getElementById('navbar');
  const scrollProgress = document.getElementById('scrollProgress');
  const backToTop = document.getElementById('backToTop');
  const navAnchors = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  const railDots = Array.from(document.querySelectorAll('.section-rail a[href^="#"]'));
  const spyTargets = Array.from(document.querySelectorAll('.hero, section[id]'));

  function updateScrollUI() {
    const scrollTop = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollProgress && maxScroll > 0) {
      scrollProgress.style.width = `${Math.min(100, (scrollTop / maxScroll) * 100)}%`;
    }
    navbar?.classList.toggle('scrolled', scrollTop > 12);
    backToTop?.classList.toggle('show', scrollTop > 420);
  }

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();
  backToTop?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  if ('IntersectionObserver' in window && spyTargets.length) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.classList.contains('hero') ? '#top' : `#${entry.target.id}`;
          navAnchors.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === id));
          railDots.forEach((d) => d.classList.toggle('active', d.getAttribute('href') === id));
        });
      },
      { rootMargin: '-30% 0px -55% 0px' }
    );
    spyTargets.forEach((sec) => spyObserver.observe(sec));
  }

  // 4. Copy Email Buttons
  document.querySelectorAll('.copy-email-btn, .copy-meta-row').forEach((btn) => {
    btn.addEventListener('click', () => {
      const email = btn.getAttribute('data-email') || 'manavsinghchauhan692008@gmail.com';
      copyText(email, `Copied: ${email}`);
    });
  });

  // 5. Scroll Reveal + Subtle Stat Count-Up
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reveals = document.querySelectorAll('.reveal');

  function animateCounters() {
    if (prefersReducedMotion) return;
    document.querySelectorAll('.stat-num[data-count]').forEach((el) => {
      const target = Number(el.getAttribute('data-count'));
      if (!target || el.dataset.animated) return;
      el.dataset.animated = '1';
      const duration = 650;
      const start = performance.now();
      function step(now) {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - (1 - progress) ** 3;
        el.textContent = String(Math.round(target * eased));
        if (progress < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('visible');
          if (entry.target.querySelector('.hero-stats')) animateCounters();
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.1 }
    );
    reveals.forEach((el) => observer.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('visible'));
  }

  // 6. Photo Lightbox (Caption + Prev/Next + Keyboard)
  const triggers = Array.from(document.querySelectorAll('.lightbox-trigger'));
  let activeGallery = [];
  let currentImgIdx = 0;

  const lightbox = document.createElement('div');
  lightbox.className = 'lightbox';
  lightbox.setAttribute('aria-hidden', 'true');
  lightbox.setAttribute('role', 'dialog');
  lightbox.setAttribute('aria-modal', 'true');

  const lbClose = document.createElement('button');
  lbClose.type = 'button';
  lbClose.className = 'lightbox-close';
  lbClose.setAttribute('aria-label', 'Close photo preview');
  lbClose.textContent = '✕';

  const lbPrev = document.createElement('button');
  lbPrev.type = 'button';
  lbPrev.className = 'lightbox-nav lightbox-prev';
  lbPrev.setAttribute('aria-label', 'Previous photo');
  lbPrev.textContent = '‹';

  const lbNext = document.createElement('button');
  lbNext.type = 'button';
  lbNext.className = 'lightbox-nav lightbox-next';
  lbNext.setAttribute('aria-label', 'Next photo');
  lbNext.textContent = '›';

  const lbFigure = document.createElement('figure');
  lbFigure.className = 'lightbox-figure';
  const lbImg = document.createElement('img');
  lbImg.alt = '';
  const lbCap = document.createElement('figcaption');
  lbCap.className = 'lightbox-caption';
  const lbCounter = document.createElement('span');
  lbCounter.className = 'lightbox-counter mono';

  lbFigure.append(lbImg, lbCap, lbCounter);
  lightbox.append(lbClose, lbPrev, lbFigure, lbNext);
  document.body.appendChild(lightbox);

  function renderLightbox(index) {
    if (!activeGallery.length) return;
    currentImgIdx = (index + activeGallery.length) % activeGallery.length;
    const item = activeGallery[currentImgIdx];
    const caption = item.getAttribute('alt') || item.getAttribute('data-caption') || '';
    lbImg.src = item.getAttribute('src') || item.getAttribute('href') || '';
    lbImg.alt = caption;
    lbCap.textContent = caption;
    const multi = activeGallery.length > 1;
    lbPrev.style.display = multi ? '' : 'none';
    lbNext.style.display = multi ? '' : 'none';
    lbCounter.style.display = multi ? '' : 'none';
    lbCounter.textContent = multi ? `${currentImgIdx + 1} / ${activeGallery.length}` : '';
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
  }

  triggers.forEach((img) => {
    img.addEventListener('click', (e) => {
      if (img.tagName === 'A') e.preventDefault();
      const group = img.getAttribute('data-gallery') || 'default';
      activeGallery = triggers.filter((t) => (t.getAttribute('data-gallery') || 'default') === group);
      renderLightbox(activeGallery.indexOf(img));
      lightbox.classList.add('open');
      lightbox.setAttribute('aria-hidden', 'false');
    });
  });

  lbPrev.addEventListener('click', (e) => {
    e.stopPropagation();
    renderLightbox(currentImgIdx - 1);
  });
  lbNext.addEventListener('click', (e) => {
    e.stopPropagation();
    renderLightbox(currentImgIdx + 1);
  });
  lbClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  // 7. In-Page Video Player Modal
  const openVideoBtn = document.getElementById('openVideoBtn');
  const videoModal = document.getElementById('videoModal');
  const closeVideoBtn = document.getElementById('closeVideoBtn');
  const highlightsVideo = document.getElementById('highlightsVideo');

  function closeVideoModal() {
    if (!videoModal) return;
    highlightsVideo?.pause();
    videoModal.classList.remove('open');
    videoModal.setAttribute('aria-hidden', 'true');
  }

  openVideoBtn?.addEventListener('click', () => {
    if (!videoModal) return;
    videoModal.classList.add('open');
    videoModal.setAttribute('aria-hidden', 'false');
    highlightsVideo?.play().catch(() => {});
  });
  closeVideoBtn?.addEventListener('click', closeVideoModal);
  videoModal?.addEventListener('click', (e) => {
    if (e.target === videoModal) closeVideoModal();
  });

  // 8. Keyboard: Lightbox & Video Modal
  document.addEventListener('keydown', (e) => {
    if (lightbox.classList.contains('open')) {
      if (e.key === 'Escape') closeLightbox();
      if (activeGallery.length > 1 && e.key === 'ArrowLeft') renderLightbox(currentImgIdx - 1);
      if (activeGallery.length > 1 && e.key === 'ArrowRight') renderLightbox(currentImgIdx + 1);
    }
    if (e.key === 'Escape' && videoModal?.classList.contains('open')) {
      closeVideoModal();
    }
  });

  // 9. Subtle Cursor Spotlight on Interactive Surface Cards
  if (!prefersReducedMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document
      .querySelectorAll('.featured-project, .skill-card, .workshop-card, .social-card, .mini-card, .contact-card')
      .forEach((card) => {
        card.addEventListener(
          'pointermove',
          (e) => {
            const rect = card.getBoundingClientRect();
            card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
            card.style.setProperty('--my', `${e.clientY - rect.top}px`);
          },
          { passive: true }
        );
      });
  }

  // 10. Project Preview Tabs (Screenshot <-> Interactive Demo)
  document.querySelectorAll('[data-mode-group]').forEach((group) => {
    const tabs = Array.from(group.querySelectorAll('.mode-btn'));
    const panels = Array.from(group.querySelectorAll('.mode-panel'));

    function activate(tab, moveFocus) {
      const mode = tab.getAttribute('data-mode');
      tabs.forEach((t) => {
        const on = t === tab;
        t.classList.toggle('active', on);
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
      });
      panels.forEach((p) => p.classList.toggle('active', p.getAttribute('data-panel') === mode));
      if (moveFocus) tab.focus();
      group.dispatchEvent(new CustomEvent('modechange', { detail: mode }));
    }

    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => activate(tab, false));
      tab.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        const step = e.key === 'ArrowRight' ? 1 : -1;
        activate(tabs[(i + step + tabs.length) % tabs.length], true);
      });
    });
  });

  // 11. Apni Bus: Offline Ticket & Dead-Zone Simulator (sample data)
  const apniSim = document.getElementById('apniBusSim');
  if (apniSim) {
    const pinkBtn = document.getElementById('togglePinkSeatBtn');
    const deadZoneBtn = document.getElementById('toggleDeadZoneBtn');
    const ticketBand = document.getElementById('ticketBand');
    const ticketQr = document.getElementById('ticketQr');
    const ticketClock = document.getElementById('ticketClock');
    const ticketSeat = document.getElementById('ticketSeat');
    const ticketPin = document.getElementById('ticketPin');
    const ticketSync = document.getElementById('ticketSync');
    const ticketHash = document.getElementById('ticketHash');
    const routeStops = Array.from(apniSim.querySelectorAll('.route-stop'));
    const DEFAULT_STOP = 'Haridwar ISBT';
    const DEAD_ZONE_STOP = 'Motichur Forest';
    const REJOIN_STOP = 'Raiwala';
    let isPink = true;
    let isDeadZone = false;
    let justSynced = false;
    let currentStop = DEFAULT_STOP;
    let clockTimer = null;

    function goTo(stop, deadZone) {
      // Leaving a dead zone flushes the queued outbox to the depot.
      justSynced = isDeadZone && !deadZone;
      currentStop = stop;
      isDeadZone = deadZone;
      renderSim();
    }

    function updateTicketClock() {
      if (!ticketClock) return;
      try {
        ticketClock.textContent = `${new Date().toLocaleTimeString('en-IN', { hour12: false, timeZone: 'Asia/Kolkata' })} IST`;
      } catch {
        ticketClock.textContent = new Date().toLocaleTimeString();
      }
    }

    function renderSim() {
      if (pinkBtn) {
        pinkBtn.classList.toggle('active', isPink);
        pinkBtn.setAttribute('aria-pressed', String(isPink));
        pinkBtn.textContent = isPink ? 'Seat: Pink 4W (Women)' : 'Seat: Open 14A';
      }
      ticketBand?.classList.toggle('pink-band', isPink);
      ticketQr?.classList.toggle('pink-qr', isPink && !isDeadZone);
      ticketQr?.classList.toggle('warn-qr', isDeadZone);
      if (ticketSeat) ticketSeat.textContent = isPink ? '4W (Pink Reserve)' : '14A (Open Window)';
      if (ticketPin) ticketPin.textContent = isPink ? '4829' : '7315';

      routeStops.forEach((btn) => {
        const on = btn.getAttribute('data-stop') === currentStop;
        btn.classList.toggle('active', on);
        btn.setAttribute('aria-pressed', String(on));
      });

      if (deadZoneBtn) {
        deadZoneBtn.classList.toggle('warn-active', isDeadZone);
        deadZoneBtn.setAttribute('aria-pressed', String(isDeadZone));
        deadZoneBtn.textContent = isDeadZone ? 'Restore Network' : 'Simulate Motichur Dead-Zone';
      }
      if (ticketSync) {
        ticketSync.className = isDeadZone ? 'sync-warn' : 'sync-ok';
        if (isDeadZone) {
          ticketSync.textContent = `◐ No signal (${currentStop}) • 3 GPS points queued offline`;
        } else if (justSynced) {
          ticketSync.textContent = `● Back online (${currentStop}) • 3 queued points synced to depot`;
        } else {
          ticketSync.textContent = `● Online (${currentStop}) • Synced to depot`;
        }
      }
      if (ticketHash) {
        ticketHash.textContent = isDeadZone ? 'Saved on phone, waiting to sync' : 'Saved at depot';
      }
    }

    pinkBtn?.addEventListener('click', () => {
      isPink = !isPink;
      renderSim();
    });
    deadZoneBtn?.addEventListener('click', () => {
      if (isDeadZone) goTo(REJOIN_STOP, false);
      else goTo(DEAD_ZONE_STOP, true);
    });
    routeStops.forEach((btn) => {
      btn.addEventListener('click', () => {
        goTo(btn.getAttribute('data-stop') || DEFAULT_STOP, btn.getAttribute('data-deadzone') === 'true');
      });
    });

    // Run the live clock only while the simulator tab is open.
    apniSim.closest('[data-mode-group]')?.addEventListener('modechange', (e) => {
      clearInterval(clockTimer);
      clockTimer = null;
      if (e.detail === 'demo') {
        updateTicketClock();
        clockTimer = setInterval(updateTicketClock, 1000);
      }
    });
    renderSim();
  }

  // 12. ShopSathi: Mini TOPSIS Ranking & 60-Day Price Check (sample data)
  const labContainer = document.getElementById('shopsathiLab');
  if (labContainer) {
    // Illustrative listings only — not real prices from any marketplace.
    const SAMPLE_LISTINGS = {
      // Each store wins on a different criterion, so every slider visibly changes the ranking.
      earbuds: [
        { store: 'Store A', price: 1399, median60: 1449, mrpListed: 2499, rating: 4.1, reviews: 260 },
        { store: 'Store B', price: 1649, median60: 1699, mrpListed: 2999, rating: 4.6, reviews: 2400 },
        { store: 'Store C', price: 1549, median60: 1799, mrpListed: 2999, rating: 4.3, reviews: 640 }
      ],
      // Store C: 4.9★ from only 12 reviews scores lower trust than 4.4★ from 640 (Wilson score).
      lamp: [
        { store: 'Store A', price: 799, median60: 849, mrpListed: 1499, rating: 4.4, reviews: 640 },
        { store: 'Store B', price: 749, median60: 780, mrpListed: 1199, rating: 4.2, reviews: 95 },
        { store: 'Store C', price: 899, median60: 799, mrpListed: 2499, rating: 4.9, reviews: 12 }
      ],
      // Store C: cheapest, but its listed MRP is inflated vs the 60-day median.
      kurta: [
        { store: 'Store A', price: 849, median60: 899, mrpListed: 1799, rating: 4.4, reviews: 520 },
        { store: 'Store B', price: 799, median60: 860, mrpListed: 1699, rating: 4.3, reviews: 310 },
        { store: 'Store C', price: 679, median60: 699, mrpListed: 1999, rating: 3.9, reviews: 145 }
      ]
    };
    const STORE_COLORS = { 'Store A': '#6366f1', 'Store B': '#10b981', 'Store C': '#f59e0b' };
    const INFLATED_MRP_RATIO = 2.2;
    const DEFAULT_WEIGHTS = { price: 45, trust: 35, deal: 20 };
    const rupee = (n) => `₹${n.toLocaleString('en-IN')}`;

    // Lower bound of the Wilson score interval (95%), with stars mapped to 0..1.
    function wilsonLowerBound(rating, n) {
      const p = Math.max(0, Math.min(1, (rating - 1) / 4));
      const z = 1.96;
      const denom = 1 + (z * z) / n;
      const center = p + (z * z) / (2 * n);
      const margin = z * Math.sqrt((p * (1 - p) + (z * z) / (4 * n)) / n);
      return (center - margin) / denom;
    }

    function priceCheck(item) {
      if (item.price > item.median60) {
        return { flagged: true, text: `⚠ Price is above its 60-day median (${rupee(item.median60)})` };
      }
      if (item.mrpListed / item.median60 >= INFLATED_MRP_RATIO) {
        return { flagged: true, text: `⚠ Inflated MRP: ${rupee(item.mrpListed)} vs 60-day median ${rupee(item.median60)}` };
      }
      return { flagged: false, text: `✓ Discount checks out (60-day median ${rupee(item.median60)})` };
    }

    function runTopsis(items, weights) {
      const wSum = weights.price + weights.trust + weights.deal;
      const w = [weights.price / wSum, weights.trust / wSum, weights.deal / wSum];
      const rows = items.map((item) => ({
        ...item,
        trust: wilsonLowerBound(item.rating, item.reviews),
        realDeal: Math.max(0.01, (item.median60 - item.price) / item.median60 + 0.15),
        check: priceCheck(item)
      }));
      // Criteria: price (cost, lower is better), trust (benefit), real discount (benefit).
      const cols = [rows.map((r) => r.price), rows.map((r) => r.trust), rows.map((r) => r.realDeal)];
      const norms = cols.map((col) => Math.sqrt(col.reduce((acc, v) => acc + v * v, 0)) || 1);
      const weighted = rows.map((r) => [
        (r.price / norms[0]) * w[0],
        (r.trust / norms[1]) * w[1],
        (r.realDeal / norms[2]) * w[2]
      ]);
      const colVals = (c) => weighted.map((row) => row[c]);
      const best = [Math.min(...colVals(0)), Math.max(...colVals(1)), Math.max(...colVals(2))];
      const worst = [Math.max(...colVals(0)), Math.min(...colVals(1)), Math.min(...colVals(2))];
      return rows
        .map((r, i) => {
          const dPlus = Math.sqrt(weighted[i].reduce((s, v, c) => s + (v - best[c]) ** 2, 0));
          const dMinus = Math.sqrt(weighted[i].reduce((s, v, c) => s + (v - worst[c]) ** 2, 0));
          return { ...r, score: dPlus + dMinus === 0 ? 0.5 : dMinus / (dPlus + dMinus) };
        })
        .sort((a, b) => b.score - a.score);
    }

    let activePreset = 'earbuds';
    let labReady = false;
    const wPrice = document.getElementById('wPrice');
    const wTrust = document.getElementById('wTrust');
    const wDeal = document.getElementById('wDeal');
    const wPriceVal = document.getElementById('wPriceVal');
    const wTrustVal = document.getElementById('wTrustVal');
    const wDealVal = document.getElementById('wDealVal');
    const labResults = document.getElementById('labResults');
    const labStatus = document.getElementById('labStatus');
    const presetBtns = Array.from(labContainer.querySelectorAll('.preset-btn'));

    function el(tag, className, text) {
      const node = document.createElement(tag);
      if (className) node.className = className;
      if (text !== undefined) node.textContent = text;
      return node;
    }

    function renderLab() {
      const weights = {
        price: Number(wPrice?.value) || DEFAULT_WEIGHTS.price,
        trust: Number(wTrust?.value) || DEFAULT_WEIGHTS.trust,
        deal: Number(wDeal?.value) || DEFAULT_WEIGHTS.deal
      };
      const total = weights.price + weights.trust + weights.deal;
      if (wPriceVal) wPriceVal.textContent = `${Math.round((weights.price / total) * 100)}%`;
      if (wTrustVal) wTrustVal.textContent = `${Math.round((weights.trust / total) * 100)}%`;
      if (wDealVal) wDealVal.textContent = `${Math.round((weights.deal / total) * 100)}%`;
      if (!labResults) return;

      const ranked = runTopsis(SAMPLE_LISTINGS[activePreset], weights);
      labResults.replaceChildren(
        ...ranked.map((item, idx) => {
          const card = el('div', `lab-item${idx === 0 ? ' top-pick' : ''}`);

          const top = el('div', 'lab-item-top');
          const store = el('div', 'lab-store');
          const dot = el('span', 'store-dot');
          dot.style.backgroundColor = STORE_COLORS[item.store] || '#6366f1';
          store.append(el('span', 'rank-tag mono', idx === 0 ? '#1 Pick' : `#${idx + 1}`), dot, el('span', '', item.store));
          top.append(store, el('span', 'topsis-score mono', `Score ${item.score.toFixed(2)}`));

          const meta = el('div', 'lab-item-meta mono');
          meta.append(
            el('span', 'lab-price', rupee(item.price)),
            el('span', '', `${item.rating}★ · ${item.reviews.toLocaleString('en-IN')} reviews · trust ${Math.round(item.trust * 100)}%`),
            el('span', item.check.flagged ? 'lab-mrp-fake' : 'lab-mrp-real', item.check.text)
          );

          const bar = el('div', 'score-bar');
          const fill = el('div', 'score-fill');
          fill.style.width = `${Math.max(12, Math.round(item.score * 100))}%`;
          bar.appendChild(fill);

          card.append(top, meta, bar);
          return card;
        })
      );

      // Announce only the top pick, so screen readers aren't flooded while sliding.
      const announcement = `Top pick: ${ranked[0].store}`;
      if (labReady && labStatus && labStatus.textContent !== announcement) labStatus.textContent = announcement;
    }

    function setWeights({ price, trust, deal }) {
      if (wPrice) wPrice.value = String(price);
      if (wTrust) wTrust.value = String(trust);
      if (wDeal) wDeal.value = String(deal);
      renderLab();
    }

    presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activePreset = btn.dataset.preset in SAMPLE_LISTINGS ? btn.dataset.preset : 'earbuds';
        presetBtns.forEach((b) => {
          const on = b === btn;
          b.classList.toggle('active', on);
          b.setAttribute('aria-pressed', String(on));
        });
        renderLab();
      });
    });
    [wPrice, wTrust, wDeal].forEach((input) => input?.addEventListener('input', renderLab));
    document.getElementById('resetWeightsBtn')?.addEventListener('click', () => setWeights(DEFAULT_WEIGHTS));
    renderLab();
    labReady = true;
  }
});

// 13. Filterable Skills Matrix
(() => {
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));
  const skillCards = Array.from(document.querySelectorAll('#skillsGrid .skill-card'));
  const skillSearch = document.getElementById('skillSearch');
  const skillsEmpty = document.getElementById('skillsEmpty');
  const skillsCount = document.getElementById('skillsCount');
  if (!skillCards.length) return;

  let activeCategory = 'all';

  function applySkillFilters() {
    const query = (skillSearch?.value || '').trim().toLowerCase();
    let visibleCount = 0;

    skillCards.forEach((card) => {
      const catMatch = activeCategory === 'all' || card.getAttribute('data-category') === activeCategory;
      const textMatch = !query || card.textContent.toLowerCase().includes(query);
      const show = catMatch && textMatch;
      card.classList.toggle('hidden', !show);
      if (show) visibleCount++;
    });

    if (skillsCount) skillsCount.textContent = `${visibleCount} / ${skillCards.length}`;
    if (skillsEmpty) skillsEmpty.hidden = visibleCount > 0;
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.getAttribute('data-filter') || 'all';
      filterBtns.forEach((b) => {
        const on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      applySkillFilters();
    });
  });

  skillSearch?.addEventListener('input', applySkillFilters);
  applySkillFilters();
})();

// 14. Print: freeze counters at their final values
window.addEventListener('beforeprint', () => {
  document.querySelectorAll('.stat-num[data-count]').forEach((el) => {
    el.textContent = el.getAttribute('data-count');
    el.dataset.animated = '1';
  });
});
