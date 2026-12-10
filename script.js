// =========================================================
// Manav Singh Chauhan — Semester 1 Portfolio Interactions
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

  // 2. Mobile Menu Toggle + Print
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
  document.getElementById('printBtn')?.addEventListener('click', () => window.print());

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

  // 4. Hero Terminal Command Tabs + Copy
  const termTabs = document.querySelectorAll('.term-tab');
  const termViews = document.querySelectorAll('.term-view');
  const copyTerminalBtn = document.getElementById('copyTerminalBtn');

  termTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.getAttribute('data-term');
      termTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', String(active));
      });
      termViews.forEach((view) => {
        view.classList.toggle('active', view.id === `term-${target}`);
      });
    });
  });

  copyTerminalBtn?.addEventListener('click', () => {
    const activeCode = document.querySelector('.term-view.active .code-block')?.textContent || '';
    copyText(activeCode.trim(), 'Terminal JSON copied!');
  });

  document.getElementById('replayTerminalBtn')?.addEventListener('click', () => {
    const activeView = document.querySelector('.term-view.active');
    if (!activeView) return;
    activeView.classList.remove('active');
    void activeView.offsetWidth;
    activeView.classList.add('active');
  });

  // 4b. Project Segmented Mode Switcher (Architecture vs Live Demo)
  function setProjectMode(groupName, mode) {
    const group = document.querySelector(`[data-mode-group="${groupName}"]`);
    if (!group) return;
    group.querySelectorAll('.mode-btn').forEach((btn) => {
      const active = btn.getAttribute('data-mode') === mode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    group.querySelectorAll('.mode-panel').forEach((panel) => {
      panel.classList.toggle('active', panel.getAttribute('data-panel') === mode);
    });
  }

  document.querySelectorAll('[data-mode-group]').forEach((group) => {
    const groupName = group.getAttribute('data-mode-group');
    group.querySelectorAll('.mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        setProjectMode(groupName, btn.getAttribute('data-mode'));
      });
    });
  });

  // 5. Apni Bus 4-Interface Switcher + Synced Data Flow Strip
  const switcher = document.querySelector('[data-switcher="apni-bus"]');
  if (switcher) {
    const tabs = Array.from(switcher.querySelectorAll('.tab-btn'));
    const panels = switcher.querySelectorAll('.tab-panel');
    const flowNodes = switcher.querySelectorAll('.flow-node');

    function activateInterface(target) {
      tabs.forEach((t) => {
        const isMatch = t.getAttribute('data-tab') === target;
        t.classList.toggle('active', isMatch);
        t.setAttribute('aria-selected', String(isMatch));
      });
      flowNodes.forEach((n) => {
        n.classList.toggle('active', n.getAttribute('data-flow') === target);
      });
      panels.forEach((p) => {
        p.classList.toggle('active', p.id === `panel-${target}`);
      });
    }

    tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => activateInterface(tab.getAttribute('data-tab')));
      tab.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        const nextIdx = e.key === 'ArrowRight' ? (idx + 1) % tabs.length : (idx - 1 + tabs.length) % tabs.length;
        tabs[nextIdx].focus();
        activateInterface(tabs[nextIdx].getAttribute('data-tab'));
      });
    });

    flowNodes.forEach((node) => {
      node.addEventListener('click', () => activateInterface(node.getAttribute('data-flow')));
    });
  }

  // 6. ShopSathi Live Mini TOPSIS & 60-Day Fake-Sale Detector
  const SHOPSATHI_PRESETS = {
    earbuds: [
      { store: 'ONDC Direct', title: 'boAt / SoundCore TWS', price: 1499, median60: 1599, mrpListed: 2990, rating: 4.4, reviews: 410 },
      { store: 'Amazon India', title: 'boAt / SoundCore TWS', price: 1599, median60: 1599, mrpListed: 3490, rating: 4.5, reviews: 1850 },
      { store: 'Flipkart', title: 'boAt / SoundCore TWS', price: 1699, median60: 1549, mrpListed: 4999, rating: 4.3, reviews: 920 }
    ],
    lamp: [
      { store: 'Amazon India', title: 'LED Study Desk Lamp (USB-C)', price: 799, median60: 849, mrpListed: 1499, rating: 4.5, reviews: 640 },
      { store: 'ONDC Local', title: 'LED Study Desk Lamp (USB-C)', price: 749, median60: 780, mrpListed: 1199, rating: 4.2, reviews: 95 },
      { store: 'Flipkart', title: 'LED Study Desk Lamp (USB-C)', price: 899, median60: 799, mrpListed: 2499, rating: 4.6, reviews: 18 }
    ],
    kurta: [
      { store: 'Myntra', title: 'Pure Cotton Kurta (Regular)', price: 849, median60: 899, mrpListed: 1799, rating: 4.4, reviews: 520 },
      { store: 'Ajio', title: 'Pure Cotton Kurta (Regular)', price: 799, median60: 860, mrpListed: 1699, rating: 4.3, reviews: 310 },
      { store: 'Meesho', title: 'Pure Cotton Kurta (Regular)', price: 679, median60: 699, mrpListed: 1999, rating: 3.9, reviews: 145 }
    ]
  };

  function wilsonLowerBound(rating, n) {
    const p = Math.max(0, Math.min(1, (rating - 1) / 4));
    const z = 1.96;
    const denom = 1 + (z * z) / n;
    const center = p + (z * z) / (2 * n);
    const margin = z * Math.sqrt((p * (1 - p) + (z * z) / (4 * n)) / n);
    return (center - margin) / denom;
  }

  function runTopsis(items, weights) {
    const wSum = weights.price + weights.trust + weights.deal;
    const w = [weights.price / wSum, weights.trust / wSum, weights.deal / wSum];

    const enriched = items.map((item) => {
      const trust = wilsonLowerBound(item.rating, item.reviews);
      const trueDeal = Math.max(0.01, (item.median60 - item.price) / item.median60 + 0.15);
      const fakeMrpRatio = item.mrpListed / item.median60;
      const isFakeSale = fakeMrpRatio >= 2.2 || item.price > item.median60;
      return { ...item, trust, trueDeal, isFakeSale };
    });

    const cols = [
      enriched.map((x) => x.price),
      enriched.map((x) => x.trust),
      enriched.map((x) => x.trueDeal)
    ];
    const norms = cols.map((col) => Math.sqrt(col.reduce((acc, v) => acc + v * v, 0)) || 1);

    const weighted = enriched.map((x) => [
      (x.price / norms[0]) * w[0],
      (x.trust / norms[1]) * w[1],
      (x.trueDeal / norms[2]) * w[2]
    ]);

    const idealBest = [
      Math.min(...weighted.map((r) => r[0])),
      Math.max(...weighted.map((r) => r[1])),
      Math.max(...weighted.map((r) => r[2]))
    ];
    const idealWorst = [
      Math.max(...weighted.map((r) => r[0])),
      Math.min(...weighted.map((r) => r[1])),
      Math.min(...weighted.map((r) => r[2]))
    ];

    return enriched
      .map((item, i) => {
        const dPlus = Math.sqrt(weighted[i].reduce((s, val, c) => s + (val - idealBest[c]) ** 2, 0));
        const dMinus = Math.sqrt(weighted[i].reduce((s, val, c) => s + (val - idealWorst[c]) ** 2, 0));
        const score = dPlus + dMinus === 0 ? 0.5 : dMinus / (dPlus + dMinus);
        return { ...item, score };
      })
      .sort((a, b) => b.score - a.score);
  }

  const labContainer = document.getElementById('shopsathiLab');
  if (labContainer) {
    let activePreset = 'earbuds';
    const wPrice = document.getElementById('wPrice');
    const wTrust = document.getElementById('wTrust');
    const wDeal = document.getElementById('wDeal');
    const wPriceVal = document.getElementById('wPriceVal');
    const wTrustVal = document.getElementById('wTrustVal');
    const wDealVal = document.getElementById('wDealVal');
    const labResults = document.getElementById('labResults');
    const presetBtns = labContainer.querySelectorAll('.preset-btn');

    function renderLab() {
      const weights = {
        price: Number(wPrice?.value || 45),
        trust: Number(wTrust?.value || 35),
        deal: Number(wDeal?.value || 20)
      };
      const total = weights.price + weights.trust + weights.deal;
      if (wPriceVal) wPriceVal.textContent = `${Math.round((weights.price / total) * 100)}%`;
      if (wTrustVal) wTrustVal.textContent = `${Math.round((weights.trust / total) * 100)}%`;
      if (wDealVal) wDealVal.textContent = `${Math.round((weights.deal / total) * 100)}%`;

      const ranked = runTopsis(SHOPSATHI_PRESETS[activePreset], weights);
      if (!labResults) return;

      const STORE_COLORS = {
        'ONDC Direct': '#10b981',
        'ONDC Local': '#10b981',
        'Amazon India': '#f59e0b',
        'Flipkart': '#3b82f6',
        'Myntra': '#ec4899',
        'Ajio': '#6366f1',
        'Meesho': '#a855f7'
      };

      labResults.replaceChildren();
      ranked.forEach((item, idx) => {
        const card = document.createElement('div');
        card.className = `lab-item${idx === 0 ? ' top-pick' : ''}`;

        const top = document.createElement('div');
        top.className = 'lab-item-top';

        const storeWrap = document.createElement('div');
        storeWrap.className = 'lab-store';
        const rankTag = document.createElement('span');
        rankTag.className = 'rank-tag mono';
        rankTag.textContent = idx === 0 ? '#1 Best' : `#${idx + 1}`;
        const storeDot = document.createElement('span');
        storeDot.className = 'store-dot';
        storeDot.style.backgroundColor = STORE_COLORS[item.store] || '#6366f1';
        const storeName = document.createElement('span');
        storeName.textContent = `${item.store} · ${item.title}`;
        storeWrap.append(rankTag, storeDot, storeName);

        const scoreEl = document.createElement('span');
        scoreEl.className = 'topsis-score mono';
        scoreEl.textContent = `TOPSIS ${item.score.toFixed(2)}`;
        top.append(storeWrap, scoreEl);

        const meta = document.createElement('div');
        meta.className = 'lab-item-meta mono';
        const priceEl = document.createElement('span');
        priceEl.className = 'lab-price';
        priceEl.textContent = `₹${item.price}`;

        const trustEl = document.createElement('span');
        trustEl.textContent = `${item.rating}★ (${item.reviews}) · Wilson ${(item.trust * 100).toFixed(0)}%`;

        const mrpFlag = document.createElement('span');
        mrpFlag.className = item.isFakeSale ? 'lab-mrp-fake' : 'lab-mrp-real';
        mrpFlag.textContent = item.isFakeSale
          ? `⚠ Inflated MRP ₹${item.mrpListed} vs ₹${item.median60} avg`
          : `✓ Real Deal vs ₹${item.median60} 60d avg`;
        meta.append(priceEl, trustEl, mrpFlag);

        const bar = document.createElement('div');
        bar.className = 'score-bar';
        const fill = document.createElement('div');
        fill.className = 'score-fill';
        fill.style.width = `${Math.max(12, Math.round(item.score * 100))}%`;
        bar.appendChild(fill);

        card.append(top, meta, bar);
        labResults.appendChild(card);
      });
    }

    presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activePreset = btn.getAttribute('data-preset') || 'earbuds';
        presetBtns.forEach((b) => b.classList.toggle('active', b === btn));
        renderLab();
      });
    });
    [wPrice, wTrust, wDeal].forEach((input) => input?.addEventListener('input', renderLab));
    document.getElementById('resetWeightsBtn')?.addEventListener('click', () => {
      if (wPrice) wPrice.value = '45';
      if (wTrust) wTrust.value = '35';
      if (wDeal) wDeal.value = '20';
      renderLab();
    });
    renderLab();
  }

  // 7. Tech Case Category + Search Filter
  const filterBtns = document.querySelectorAll('.filter-btn');
  const skillCards = Array.from(document.querySelectorAll('.skill-card'));
  const skillSearch = document.getElementById('skillSearch');
  const skillsEmpty = document.getElementById('skillsEmpty');
  const skillsCount = document.getElementById('skillsCount');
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
      filterBtns.forEach((b) => b.classList.toggle('active', b === btn));
      applySkillFilters();
    });
  });
  skillSearch?.addEventListener('input', applySkillFilters);

  // 8. Copy Email Buttons & Interactive Hero Stat Links
  document.querySelectorAll('.copy-email-btn, .copy-meta-row').forEach((btn) => {
    btn.addEventListener('click', () => {
      const email = btn.getAttribute('data-email') || 'manavsinghchauhan692008@gmail.com';
      copyText(email, `Copied: ${email}`);
    });
  });

  document.getElementById('statShopSathi')?.addEventListener('click', () => {
    setProjectMode('shopsathi', 'demo');
    document.getElementById('shopsathiLab')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  document.getElementById('statApniBus')?.addEventListener('click', () => {
    setProjectMode('apni-bus', 'demo');
    document.getElementById('apniBusSim')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  // 9. Scroll Reveal + Subtle Stat Count-Up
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

  // 10. Upgraded Photo Lightbox (Caption + Prev/Next + Keyboard)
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
    lbImg.src = item.getAttribute('src') || '';
    lbImg.alt = item.getAttribute('alt') || '';
    lbCap.textContent = item.getAttribute('alt') || '';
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
    img.addEventListener('click', () => {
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

  // 11. In-Page Video Player Modal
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

  // 12. Apni Bus Interactive Anti-Fraud Ticket & Dead-Zone Simulator
  const apniSim = document.getElementById('apniBusSim');
  if (apniSim) {
    const togglePinkSeatBtn = document.getElementById('togglePinkSeatBtn');
    const toggleDeadZoneBtn = document.getElementById('toggleDeadZoneBtn');
    const ticketBand = document.getElementById('ticketBand');
    const ticketQr = document.getElementById('ticketQr');
    const ticketClock = document.getElementById('ticketClock');
    const ticketSeat = document.getElementById('ticketSeat');
    const ticketPin = document.getElementById('ticketPin');
    const ticketSync = document.getElementById('ticketSync');
    const ticketHash = document.getElementById('ticketHash');

    const routeStops = apniSim.querySelectorAll('.route-stop');
    let isPink = true;
    let isDeadZone = false;
    let currentStop = 'Haridwar ISBT';

    function updateTicketClock() {
      if (!ticketClock) return;
      const now = new Date();
      ticketClock.textContent = now.toLocaleTimeString('en-IN', {
        hour12: false,
        timeZone: 'Asia/Kolkata'
      }) + ' IST';
    }
    updateTicketClock();
    setInterval(updateTicketClock, 1000);

    function renderSimState() {
      if (togglePinkSeatBtn) {
        togglePinkSeatBtn.classList.toggle('active', isPink);
        togglePinkSeatBtn.setAttribute('aria-pressed', String(isPink));
        togglePinkSeatBtn.textContent = isPink ? 'Seat: Pink 4W (Women Safety)' : 'Seat: Open 14A (Standard)';
      }
      if (ticketBand) ticketBand.classList.toggle('pink-band', isPink);
      if (ticketQr) {
        ticketQr.classList.toggle('pink-qr', isPink && !isDeadZone);
        ticketQr.classList.toggle('warn-qr', isDeadZone);
      }
      if (ticketSeat) ticketSeat.textContent = isPink ? '4W (Pink Reserve)' : '14A (Open Window)';
      if (ticketPin) ticketPin.textContent = isPink ? '4829' : '7315';

      routeStops.forEach((btn) => {
        btn.classList.toggle('active', btn.getAttribute('data-stop') === currentStop);
      });

      if (toggleDeadZoneBtn) {
        toggleDeadZoneBtn.classList.toggle('warn-active', isDeadZone);
        toggleDeadZoneBtn.setAttribute('aria-pressed', String(isDeadZone));
        toggleDeadZoneBtn.textContent = isDeadZone
          ? 'Restore Live 4G Sync'
          : 'Simulate Motichur Forest Dead-Zone';
      }
      if (ticketSync) {
        ticketSync.className = isDeadZone ? 'sync-warn' : 'sync-ok';
        ticketSync.textContent = isDeadZone
          ? `◐ ${currentStop} • SQLite Buffer (3 GPS queued)`
          : `● LIVE (${currentStop}) • OSM Synced`;
      }
      if (ticketHash) {
        ticketHash.textContent = isDeadZone ? 'SQLite Outbox #Q-03 (Chained)' : 'SHA-256 #9f4c…e12a';
      }
    }
    renderSimState();

    togglePinkSeatBtn?.addEventListener('click', () => {
      isPink = !isPink;
      renderSimState();
    });
    toggleDeadZoneBtn?.addEventListener('click', () => {
      isDeadZone = !isDeadZone;
      currentStop = isDeadZone ? 'Motichur Forest' : 'Haridwar ISBT';
      renderSimState();
    });
    routeStops.forEach((btn) => {
      btn.addEventListener('click', () => {
        currentStop = btn.getAttribute('data-stop') || 'Haridwar ISBT';
        isDeadZone = btn.getAttribute('data-deadzone') === 'true';
        renderSimState();
      });
    });
  }

  // 13. Quick Contact Message Composer
  const quickCompose = document.getElementById('quickCompose');
  if (quickCompose) {
    const topicChips = quickCompose.querySelectorAll('.topic-chip');
    const composeNote = document.getElementById('composeNote');
    const launchMailBtn = document.getElementById('launchMailBtn');
    const TOPIC_TEMPLATES = {
      internship: {
        subject: 'Software / AI Internship Inquiry — Manav Singh Chauhan',
        body: 'Hi Manav,\n\nWe reviewed your Sem 1 portfolio (Apni Bus & ShopSathi) and would love to discuss an internship opportunity.'
      },
      tbi: {
        subject: 'Amrita TBI / Pilot Discussion — Apni Bus & ShopSathi',
        body: 'Hi Manav,\n\nReaching out regarding your Amrita TBI startup builds and pilot roadmap.'
      },
      hackathon: {
        subject: 'Hackathon / Engineering Collaboration',
        body: 'Hi Manav,\n\nWould love to team up or collaborate on an upcoming AI / full-stack project.'
      }
    };
    let activeTopic = 'internship';

    topicChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        activeTopic = chip.getAttribute('data-topic') || 'internship';
        topicChips.forEach((c) => c.classList.toggle('active', c === chip));
      });
    });

    launchMailBtn?.addEventListener('click', () => {
      const tpl = TOPIC_TEMPLATES[activeTopic] || TOPIC_TEMPLATES.internship;
      const extra = (composeNote?.value || '').trim().slice(0, 500);
      const fullBody = extra ? `${tpl.body}\n\nNote: ${extra}\n\nBest,` : `${tpl.body}\n\nBest,`;
      const mailto = `mailto:manavsinghchauhan692008@gmail.com?subject=${encodeURIComponent(tpl.subject)}&body=${encodeURIComponent(fullBody)}`;
      window.location.href = mailto;
      showToast('Opening pre-filled email draft...');
    });
  }

  // 14. Command Palette (Cmd+K / Ctrl+K)
  const cmdModal = document.getElementById('cmdModal');
  const cmdPaletteBtn = document.getElementById('cmdPaletteBtn');
  const closeCmdBtn = document.getElementById('closeCmdBtn');
  const cmdSearch = document.getElementById('cmdSearch');
  const cmdList = document.getElementById('cmdList');

  const COMMANDS = [
    { label: 'Jump to Flagship Projects', hint: '#projects', run: () => location.assign('#projects') },
    {
      label: 'Try Apni Bus Anti-Fraud Ticket Sim',
      hint: 'Simulator',
      run: () => {
        setProjectMode('apni-bus', 'demo');
        document.getElementById('apniBusSim')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    },
    {
      label: 'Try ShopSathi Live TOPSIS Lab',
      hint: 'AI Engine',
      run: () => {
        setProjectMode('shopsathi', 'demo');
        document.getElementById('shopsathiLab')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    },
    { label: 'Jump to Sem 1 Tech Case', hint: '#tech-case', run: () => location.assign('#tech-case') },
    { label: 'Jump to Workshops & Certificates', hint: '#workshops', run: () => location.assign('#workshops') },
    { label: 'Jump to Academics (21 Credits)', hint: '#academics', run: () => location.assign('#academics') },
    { label: 'Jump to Event Club, Yoga & Social Service', hint: '#social-service', run: () => location.assign('#social-service') },
    { label: 'Watch 1-Min Seva Highlights Video', hint: 'Modal', run: () => document.getElementById('openVideoBtn')?.click() },
    { label: 'Toggle Dark / Light Theme', hint: 'Appearance', run: () => themeToggle?.click() },
    { label: 'Download 1-Page Formal Resume (PDF)', hint: 'PDF', run: () => window.open(document.getElementById('resumeDownloadBtn')?.getAttribute('href') || 'Manav-Singh-Chauhan-Resume.pdf', '_blank', 'noopener,noreferrer') },
    { label: 'Launch Apni Bus Live 4-Screen Demo', hint: 'Live Demo', run: () => window.open('https://manavsinghchauhan692008-debug.github.io/apni-bus-demo/', '_blank', 'noopener,noreferrer') },
    { label: 'Launch ShopSathi Live PWA Demo', hint: 'Live Demo', run: () => window.open('https://manavsinghchauhan692008-debug.github.io/shopsathi/', '_blank', 'noopener,noreferrer') },
    { label: 'Open GitHub Profile', hint: 'External', run: () => window.open('https://github.com/manavsinghchauhan692008-debug', '_blank', 'noopener,noreferrer') },
    { label: 'Copy Personal Email', hint: 'Clipboard', run: () => copyText('manavsinghchauhan692008@gmail.com', 'Copied: manavsinghchauhan692008@gmail.com') },
    { label: 'Copy Live Portfolio URL', hint: 'Share', run: () => copyText('https://manavsinghchauhan692008-debug.github.io/', 'Copied: https://manavsinghchauhan692008-debug.github.io/') },
    { label: 'Save Portfolio as PDF', hint: 'Print', run: () => window.print() }
  ];

  let cmdFiltered = COMMANDS;
  let cmdSelected = 0;

  function renderCommands() {
    if (!cmdList) return;
    const q = (cmdSearch?.value || '').trim().toLowerCase();
    cmdFiltered = COMMANDS.filter((c) => c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q));
    cmdSelected = Math.min(cmdSelected, Math.max(0, cmdFiltered.length - 1));
    cmdList.replaceChildren();

    if (!cmdFiltered.length) {
      const empty = document.createElement('div');
      empty.className = 'cmd-item';
      empty.textContent = 'No matching commands';
      cmdList.appendChild(empty);
      return;
    }

    cmdFiltered.forEach((cmd, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `cmd-item${idx === cmdSelected ? ' selected' : ''}`;
      const title = document.createElement('span');
      title.textContent = cmd.label;
      const hint = document.createElement('small');
      hint.textContent = cmd.hint;
      btn.append(title, hint);
      btn.addEventListener('click', () => {
        closeCmdModal();
        cmd.run();
      });
      cmdList.appendChild(btn);
    });
  }

  function openCmdModal() {
    if (!cmdModal) return;
    cmdModal.classList.add('open');
    cmdModal.setAttribute('aria-hidden', 'false');
    if (cmdSearch) cmdSearch.value = '';
    cmdSelected = 0;
    renderCommands();
    setTimeout(() => cmdSearch?.focus(), 20);
  }

  function closeCmdModal() {
    if (!cmdModal) return;
    cmdModal.classList.remove('open');
    cmdModal.setAttribute('aria-hidden', 'true');
  }

  cmdPaletteBtn?.addEventListener('click', openCmdModal);
  closeCmdBtn?.addEventListener('click', closeCmdModal);
  cmdModal?.addEventListener('click', (e) => {
    if (e.target === cmdModal) closeCmdModal();
  });
  cmdSearch?.addEventListener('input', () => {
    cmdSelected = 0;
    renderCommands();
  });

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (cmdModal?.classList.contains('open')) closeCmdModal();
      else openCmdModal();
      return;
    }
    if (cmdModal?.classList.contains('open')) {
      if (e.key === 'Escape') closeCmdModal();
      if (e.key === 'ArrowDown' && cmdFiltered.length) {
        e.preventDefault();
        cmdSelected = (cmdSelected + 1) % cmdFiltered.length;
        renderCommands();
      }
      if (e.key === 'ArrowUp' && cmdFiltered.length) {
        e.preventDefault();
        cmdSelected = (cmdSelected - 1 + cmdFiltered.length) % cmdFiltered.length;
        renderCommands();
      }
      if (e.key === 'Enter' && cmdFiltered[cmdSelected]) {
        e.preventDefault();
        const chosen = cmdFiltered[cmdSelected];
        closeCmdModal();
        chosen.run();
      }
      return;
    }
    if (lightbox.classList.contains('open')) {
      if (e.key === 'Escape') closeLightbox();
      if (activeGallery.length > 1 && e.key === 'ArrowLeft') renderLightbox(currentImgIdx - 1);
      if (activeGallery.length > 1 && e.key === 'ArrowRight') renderLightbox(currentImgIdx + 1);
    }
    if (e.key === 'Escape' && videoModal?.classList.contains('open')) {
      closeVideoModal();
    }
  });

  // 15. Subtle Cursor Spotlight on Interactive Surface Cards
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
});
