// Manav Singh Chauhan, portfolio page

const $ = (id) => document.getElementById(id);

// Menu on small screens
const menuBtn = $('menuBtn');
const siteNav = $('siteNav');
function setMenu(open) {
  siteNav.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.textContent = open ? 'Close' : 'Menu';
}
menuBtn.addEventListener('click', () => setMenu(!siteNav.classList.contains('open')));
siteNav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && siteNav.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
});

// Mark the section being read in the menu
const navLinks = [...siteNav.querySelectorAll('a')];
const sections = navLinks.map((a) => document.querySelector(a.getAttribute('href')));
function markSection() {
  const line = window.innerHeight * 0.35;
  let current = -1;
  sections.forEach((s, i) => { if (s.getBoundingClientRect().top <= line) current = i; });
  const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
  if (atEnd) current = sections.length - 1;
  navLinks.forEach((a, i) => {
    if (i === current) a.setAttribute('aria-current', 'true');
    else a.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', markSection, { passive: true });
window.addEventListener('resize', markSection);
markSection();

// Copy email
let toastTimer;
function showToast(text) {
  const toast = $('toast');
  toast.textContent = text;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}
$('copyEmail').addEventListener('click', async (e) => {
  const email = e.currentTarget.dataset.email;
  try {
    await navigator.clipboard.writeText(email);
    showToast('Email copied');
  } catch {
    showToast(`Could not copy. The email is ${email}`);
  }
});

// Picture viewer: opens a picture large, with the others from the same group
const viewer = $('photoViewer');
const pictures = [...document.querySelectorAll('[data-gallery]')];
let group = [];
let at = 0;
function showPicture(i) {
  at = (i + group.length) % group.length;
  const item = group[at];
  const img = item.querySelector('img');
  const caption = img ? img.alt : item.dataset.caption;
  $('viewerImg').src = img ? img.getAttribute('src') : item.getAttribute('href');
  $('viewerImg').alt = caption;
  $('viewerCap').textContent = caption;
  $('viewerNav').hidden = group.length < 2;
  $('viewerCount').textContent = `${at + 1} of ${group.length}`;
}
pictures.forEach((item) => {
  item.addEventListener('click', (e) => {
    e.preventDefault();
    group = pictures.filter((p) => p.dataset.gallery === item.dataset.gallery);
    showPicture(group.indexOf(item));
    viewer.showModal();
  });
});
$('viewerPrev').addEventListener('click', () => showPicture(at - 1));
$('viewerNext').addEventListener('click', () => showPicture(at + 1));
viewer.addEventListener('keydown', (e) => {
  if (group.length < 2) return;
  if (e.key === 'ArrowLeft') showPicture(at - 1);
  if (e.key === 'ArrowRight') showPicture(at + 1);
});

// Clicking outside the picture closes it
viewer.addEventListener('click', (e) => { if (e.target === viewer) viewer.close(); });

// Apni Bus: the ticket stays on the phone where there is no signal (sample data)
const NO_SIGNAL_KM = [12, 16];
const ROUTE_KM = 24;
const stopBtns = [...document.querySelectorAll('.stop button')];
let wasOffline = false;
function goToStop(btn) {
  const km = Number(btn.dataset.km);
  const offline = km >= NO_SIGNAL_KM[0] && km <= NO_SIGNAL_KM[1];
  stopBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
  $('route').style.setProperty('--at', km / ROUTE_KM);
  $('ticket').classList.toggle('offline', offline);
  let text = 'Network is on and the ticket is saved at the depot.';
  if (offline) text = 'No network. The ticket is saved on the phone and will be sent later.';
  else if (wasOffline) text = 'Network is back, and the saved ticket has been sent to the depot.';
  $('ticketState').textContent = `Bus at ${btn.dataset.stop}. ${text}`;
  wasOffline = offline;
}

// "Run the full trip" moves the bus from stop to stop; choosing a stop ends it
const STOP_MS = 2200;
const runBtn = $('runTripBtn');
let tripTimer = null;
function endTrip() {
  clearTimeout(tripTimer);
  tripTimer = null;
  runBtn.textContent = 'Run the full trip';
}
function runFrom(i) {
  goToStop(stopBtns[i]);
  if (i === stopBtns.length - 1) endTrip();
  else tripTimer = setTimeout(() => runFrom(i + 1), STOP_MS);
}
runBtn.addEventListener('click', () => {
  if (tripTimer) { endTrip(); return; }
  runBtn.textContent = 'Stop the trip';
  runFrom(0);
});
stopBtns.forEach((btn) => btn.addEventListener('click', () => { endTrip(); goToStop(btn); }));

// ShopSathi: ranking three sample listings with TOPSIS
// Made-up listings, not real prices from any store.
const LISTINGS = {
  earbuds: [
    { store: 'Store A', price: 1399, usual: 1449, mrp: 2499, rating: 4.1, reviews: 260 },
    { store: 'Store B', price: 1649, usual: 1699, mrp: 2999, rating: 4.6, reviews: 2400 },
    { store: 'Store C', price: 1549, usual: 1799, mrp: 2999, rating: 4.3, reviews: 640 }
  ],
  // Store C has 4.9 stars from only 12 reviews, so it gets less trust than 4.4 from 640.
  lamp: [
    { store: 'Store A', price: 799, usual: 849, mrp: 1499, rating: 4.4, reviews: 640 },
    { store: 'Store B', price: 749, usual: 780, mrp: 1199, rating: 4.2, reviews: 95 },
    { store: 'Store C', price: 899, usual: 799, mrp: 2499, rating: 4.9, reviews: 12 }
  ],
  // Store C is cheapest, but its MRP is far above what the product usually cost.
  kurta: [
    { store: 'Store A', price: 849, usual: 899, mrp: 1799, rating: 4.4, reviews: 520 },
    { store: 'Store B', price: 799, usual: 860, mrp: 1699, rating: 4.3, reviews: 310 },
    { store: 'Store C', price: 679, usual: 699, mrp: 1999, rating: 3.9, reviews: 145 }
  ]
};
const INFLATED_MRP = 2.2;
const START = { wPrice: 45, wTrust: 35, wDeal: 20 };
const rupee = (n) => `₹${n.toLocaleString('en-IN')}`;

// Trust: lower end of the likely rating, so a few reviews count for less (Wilson score).
function trustScore(rating, n) {
  const p = Math.max(0, Math.min(1, (rating - 1) / 4));
  const z = 1.96;
  const centre = p + (z * z) / (2 * n);
  const margin = z * Math.sqrt((p * (1 - p) + (z * z) / (4 * n)) / n);
  return (centre - margin) / (1 + (z * z) / n);
}

function checkPrice(item) {
  if (item.price > item.usual) return { bad: true, text: `Costs more than usual (${rupee(item.usual)})` };
  if (item.mrp / item.usual >= INFLATED_MRP) return { bad: true, text: `MRP ${rupee(item.mrp)} is inflated, usual price is ${rupee(item.usual)}` };
  return { bad: false, text: `Real discount, usual price is ${rupee(item.usual)}` };
}

function rank(items, weights) {
  const total = weights.reduce((a, b) => a + b, 0);
  const w = weights.map((x) => x / total);
  const rows = items.map((item) => [
    item.price,
    trustScore(item.rating, item.reviews),
    Math.max(0.01, (item.usual - item.price) / item.usual + 0.15)
  ]);
  const size = [0, 1, 2].map((c) => Math.hypot(...rows.map((r) => r[c])) || 1);
  const scaled = rows.map((r) => r.map((v, c) => (v / size[c]) * w[c]));
  const col = (c) => scaled.map((r) => r[c]);
  // For price lower is better; for the other two higher is better.
  const best = [Math.min(...col(0)), Math.max(...col(1)), Math.max(...col(2))];
  const worst = [Math.max(...col(0)), Math.min(...col(1)), Math.min(...col(2))];
  const gap = (r, to) => Math.hypot(...r.map((v, c) => v - to[c]));
  return items
    .map((item, i) => {
      const toBest = gap(scaled[i], best);
      const toWorst = gap(scaled[i], worst);
      return { ...item, scaled: scaled[i], score: toBest + toWorst === 0 ? 0.5 : toWorst / (toBest + toWorst) };
    })
    .sort((a, b) => b.score - a.score);
}

// Say what the first store does best compared with the second, after the weights
function explain(first, second) {
  const lead = [
    second.scaled[0] - first.scaled[0],
    first.scaled[1] - second.scaled[1],
    first.scaled[2] - second.scaled[2]
  ];
  const reasons = [
    `a lower price, ${rupee(second.price - first.price)} less`,
    `ratings you can trust more, ${first.rating} stars from ${first.reviews.toLocaleString('en-IN')} reviews`,
    `a bigger real discount, ${rupee(first.usual - first.price)} below its usual price`
  ];
  return `Why ${first.store} is first: its biggest advantage over ${second.store} is ${reasons[lead.indexOf(Math.max(...lead))]}.`;
}

const sliders = Object.keys(START).map($);
const presetBtns = [...document.querySelectorAll('[data-preset]')];
let product = 'earbuds';

function make(tag, className, text) {
  const el = document.createElement(tag);
  el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function drawLab(announce) {
  const weights = sliders.map((s) => Number(s.value));
  const total = weights.reduce((a, b) => a + b, 0);
  sliders.forEach((s, i) => {
    const percent = `${Math.round((weights[i] / total) * 100)}%`;
    $(`${s.id}Val`).textContent = percent;
    s.setAttribute('aria-valuetext', percent);
  });
  const ranked = rank(LISTINGS[product], weights);
  $('labResults').replaceChildren(...ranked.map((item) => {
    const li = make('li', 'result');
    const check = checkPrice(item);
    const bar = make('span', 'result-bar');
    bar.style.setProperty('--score', item.score.toFixed(3));
    li.append(
      make('strong', 'result-store', item.store),
      make('span', 'result-price', rupee(item.price)),
      make('span', 'result-score', `Score ${Math.round(item.score * 100)}`),
      bar,
      make('span', 'result-rating', `${item.rating} stars from ${item.reviews.toLocaleString('en-IN')} reviews`),
      make('span', check.bad ? 'result-check bad' : 'result-check', check.text)
    );
    return li;
  }));
  $('labWhy').textContent = explain(ranked[0], ranked[1]);
  const message = `Best buy: ${ranked[0].store}`;
  if (announce && $('labStatus').textContent !== message) $('labStatus').textContent = message;
}

presetBtns.forEach((btn) => btn.addEventListener('click', () => {
  product = btn.dataset.preset;
  presetBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
  drawLab(true);
}));
sliders.forEach((s) => s.addEventListener('input', () => drawLab(true)));
$('resetWeightsBtn').addEventListener('click', () => {
  sliders.forEach((s) => { s.value = START[s.id]; });
  drawLab(true);
});
drawLab(false);
