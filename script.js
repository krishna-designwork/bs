/* ============================================================
   BRANDLY STUDIO  /  script.js
   ============================================================ */

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE_POINTER = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ----------------------------------------------------
   1. Page intro animation
   ---------------------------------------------------- */
function runIntro() {
  const overlay = document.getElementById('introOverlay');
  if (!overlay) return;
  if (REDUCED) {
    overlay.style.display = 'none';
    revealHero();
    return;
  }
  const letters = overlay.querySelectorAll('.intro-letter');
  gsap.to(letters, {
    y: 0,
    duration: 0.7,
    ease: 'expo.out',
    stagger: 0.035,
    delay: 0.1,
  });
  gsap.to(letters, {
    y: '-110%',
    duration: 0.55,
    ease: 'expo.in',
    stagger: 0.02,
    delay: 1.7,
  });
  gsap.to(overlay, {
    autoAlpha: 0,
    duration: 0.45,
    delay: 2.1,
    onComplete: () => {
      overlay.style.display = 'none';
      revealHero();
    },
  });
}

function revealHero() {
  const words = document.querySelectorAll('.hero-title .word');
  gsap.to(words, {
    y: 0,
    duration: 1.1,
    ease: 'expo.out',
    stagger: 0.06,
  });
  document.querySelectorAll('.hero .reveal-up').forEach((el, i) => {
    setTimeout(() => el.classList.add('in'), 250 + i * 90);
  });
  startCounters('.hero-stats');
}

/* ----------------------------------------------------
   2. Lenis smooth scroll
   ---------------------------------------------------- */
let lenis;
function initLenis() {
  if (REDUCED) return;
  lenis = new Lenis({
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
  });
  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);

  if (typeof gsap !== 'undefined' && gsap.ticker) {
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: -76, duration: 1.2 });
    });
  });
}

/* ----------------------------------------------------
   3. Custom cursor
   ---------------------------------------------------- */
function initCursor() {
  if (!FINE_POINTER || REDUCED) return;
  const cursor = document.getElementById('cursor');
  if (!cursor) return;
  document.body.classList.add('lenis-active');

  const dot = cursor.querySelector('.cursor-dot');
  const ring = cursor.querySelector('.cursor-ring');

  const pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  const dotPos = { x: pos.x, y: pos.y };
  const ringPos = { x: pos.x, y: pos.y };

  window.addEventListener('mousemove', (e) => {
    pos.x = e.clientX;
    pos.y = e.clientY;
  });

  window.addEventListener('mouseleave', () => cursor.classList.add('is-hidden'));
  window.addEventListener('mouseenter', () => cursor.classList.remove('is-hidden'));

  function tick() {
    dotPos.x += (pos.x - dotPos.x) * 0.6;
    dotPos.y += (pos.y - dotPos.y) * 0.6;
    ringPos.x += (pos.x - ringPos.x) * 0.18;
    ringPos.y += (pos.y - ringPos.y) * 0.18;
    dot.style.transform = `translate(${dotPos.x}px, ${dotPos.y}px) translate(-50%, -50%)`;
    ring.style.transform = `translate(${ringPos.x}px, ${ringPos.y}px) translate(-50%, -50%)`;
    requestAnimationFrame(tick);
  }
  tick();

  const pointers = document.querySelectorAll('a, button, [data-cursor="pointer"]');
  pointers.forEach((el) => {
    el.addEventListener('mouseenter', () => cursor.classList.add('is-pointer'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('is-pointer'));
  });
}

/* ----------------------------------------------------
   4. Cursor-reactive dot grid background
   ---------------------------------------------------- */
function initBgCanvas() {
  if (REDUCED) return;
  const canvas = document.getElementById('bgCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let W = 0, H = 0;
  let dots = [];
  const SPACING = 38;
  const RADIUS = 1;
  const REACH = 130;

  const mouse = { x: -9999, y: -9999, active: false };

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildDots();
  }

  function buildDots() {
    dots = [];
    const cols = Math.ceil(W / SPACING) + 1;
    const rows = Math.ceil(H / SPACING) + 1;
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        dots.push({
          x: i * SPACING,
          y: j * SPACING,
          ox: i * SPACING,
          oy: j * SPACING,
        });
      }
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (let i = 0; i < dots.length; i++) {
      const d = dots[i];
      const dx = mouse.x - d.ox;
      const dy = mouse.y - d.oy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      let alpha = 0.07;
      let r = RADIUS;
      if (mouse.active && dist < REACH) {
        const t = 1 - dist / REACH;
        alpha = 0.07 + t * 0.55;
        r = RADIUS + t * 1.6;
        const push = t * 8;
        d.x = d.ox - (dx / dist) * push;
        d.y = d.oy - (dy / dist) * push;
      } else {
        d.x += (d.ox - d.x) * 0.12;
        d.y += (d.oy - d.y) * 0.12;
      }
      ctx.fillStyle = `rgba(196, 255, 97, ${alpha})`;
      ctx.beginPath();
      ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(draw);
  }

  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.active = true;
  });
  window.addEventListener('mouseleave', () => { mouse.active = false; });

  window.addEventListener('resize', resize);
  resize();
  draw();
}

/* ----------------------------------------------------
   5. Nav scroll state + scroll progress
   ---------------------------------------------------- */
function initNavAndProgress() {
  const nav = document.getElementById('nav');
  const bar = document.getElementById('scrollProgress');
  function onScroll() {
    const y = window.scrollY;
    if (y > 12) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = Math.max(0, Math.min(1, y / max));
    if (bar) bar.style.width = pct * 100 + '%';
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

/* ----------------------------------------------------
   6. Reveal on scroll
   ---------------------------------------------------- */
function initReveals() {
  const els = document.querySelectorAll('.reveal-up:not(.in)');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
  els.forEach((el) => {
    if (!el.closest('.hero')) io.observe(el);
  });
}

/* ----------------------------------------------------
   7. Animated number counters
   ---------------------------------------------------- */
function startCounters(scope) {
  const root = scope ? document.querySelector(scope) : document;
  if (!root) return;
  const targets = root.querySelectorAll('[data-count]:not(.counted)');
  targets.forEach((el) => animateCount(el));
}

function animateCount(el) {
  if (el.classList.contains('counted')) return;
  el.classList.add('counted');
  const raw = el.getAttribute('data-count');
  const target = parseFloat(raw);
  const prefix = el.getAttribute('data-prefix') || '';
  const suffix = el.getAttribute('data-suffix') || '';
  const format = el.getAttribute('data-format');
  const decimals = (raw.includes('.')) ? (raw.split('.')[1].length) : 0;
  const dur = 1.6;
  const start = performance.now();
  function tick(now) {
    const t = Math.min(1, (now - start) / (dur * 1000));
    const eased = 1 - Math.pow(1 - t, 3);
    const v = target * eased;
    let txt;
    if (format === 'k' && v >= 1000) {
      txt = (v / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
    } else if (decimals > 0) {
      txt = v.toFixed(decimals);
    } else {
      txt = Math.round(v).toLocaleString('en-US');
    }
    el.textContent = prefix + txt + suffix;
    if (t < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

function initCounterTriggers() {
  const targets = document.querySelectorAll('[data-count]');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        animateCount(e.target);
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.4 });
  targets.forEach((el) => io.observe(el));
}

/* ----------------------------------------------------
   8. Magnetic buttons
   ---------------------------------------------------- */
function initMagnetic() {
  if (!FINE_POINTER || REDUCED) return;
  const els = document.querySelectorAll('[data-magnetic]');
  els.forEach((el) => {
    const strength = 0.3;
    const rect = () => el.getBoundingClientRect();
    el.addEventListener('mousemove', (e) => {
      const r = rect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      el.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
    });
    el.addEventListener('mouseleave', () => {
      el.style.transition = 'transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)';
      el.style.transform = '';
      setTimeout(() => { el.style.transition = ''; }, 500);
    });
    el.addEventListener('mouseenter', () => { el.style.transition = ''; });
  });
}

/* ----------------------------------------------------
   9. 3D tilt cards
   ---------------------------------------------------- */
function initTilt() {
  if (!FINE_POINTER || REDUCED) return;
  const els = document.querySelectorAll('[data-tilt]');
  els.forEach((el) => {
    const max = 6;
    let rect = el.getBoundingClientRect();
    el.addEventListener('mouseenter', () => {
      rect = el.getBoundingClientRect();
      el.style.transition = 'transform 0.15s ease';
    });
    el.addEventListener('mousemove', (e) => {
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      const rx = (0.5 - y) * max * 2;
      const ry = (x - 0.5) * max * 2;
      el.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(0)`;
      el.style.setProperty('--mx', (x * 100) + '%');
      el.style.setProperty('--my', (y * 100) + '%');
    });
    el.addEventListener('mouseleave', () => {
      el.style.transition = 'transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)';
      el.style.transform = '';
    });
  });
}

/* ----------------------------------------------------
  10. Marquee speed reacts to scroll velocity
   ---------------------------------------------------- */
function initMarqueeVelocity() {
  if (REDUCED) return;
  const track = document.querySelector('.marquee-track');
  if (!track) return;
  let lastY = window.scrollY;
  let v = 0;
  let baseDuration = 42;
  function onScroll() {
    const y = window.scrollY;
    v = (y - lastY);
    lastY = y;
    const speedFactor = Math.min(3, 1 + Math.abs(v) / 30);
    track.style.animationDuration = (baseDuration / speedFactor).toFixed(2) + 's';
    if (v < -1) track.style.animationDirection = 'reverse';
    else track.style.animationDirection = 'normal';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  setInterval(() => {
    track.style.animationDuration = baseDuration + 's';
    track.style.animationDirection = 'normal';
  }, 200);
}

/* ----------------------------------------------------
  11. Process scroll-pinned section
   ---------------------------------------------------- */
const PROCESS_VISUALS = {
  1: () => `
    <span class="pv-line"><span class="pv-com"># Phase 1, infrastructure</span></span>
    <span class="pv-line"><span class="pv-key">domains</span><span class="pv-pun">:</span> <span class="pv-num">10</span></span>
    <span class="pv-line"><span class="pv-key">inboxes</span><span class="pv-pun">:</span> <span class="pv-num">30</span></span>
    <span class="pv-line"><span class="pv-key">spf</span><span class="pv-pun">,</span> <span class="pv-key">dkim</span><span class="pv-pun">,</span> <span class="pv-key">dmarc</span><span class="pv-pun">:</span> <span class="pv-str">"verified"</span></span>
    <span class="pv-line"><span class="pv-key">warmup</span><span class="pv-pun">:</span> <span class="pv-str">"in progress"</span></span>
    <span class="pv-line"><span class="pv-com"># your main domain stays untouched</span></span>
    <div class="pv-bar"><span>Setup</span><div class="pv-bar-track"><div class="pv-bar-fill" style="width:25%"></div></div><span>25%</span></div>
  `,
  2: () => `
    <span class="pv-line"><span class="pv-com"># Phase 2, ICP and research</span></span>
    <span class="pv-line"><span class="pv-key">tam_size</span><span class="pv-pun">:</span> <span class="pv-num">12,400</span> <span class="pv-com">// matched accounts</span></span>
    <span class="pv-line"><span class="pv-key">icp</span><span class="pv-pun">:</span> <span class="pv-str">"PE firms, $50M-$500M AUM"</span></span>
    <span class="pv-line"><span class="pv-key">personas</span><span class="pv-pun">:</span> <span class="pv-pun">[</span><span class="pv-str">"Founder"</span><span class="pv-pun">,</span> <span class="pv-str">"Head of Origination"</span><span class="pv-pun">]</span></span>
    <span class="pv-line"><span class="pv-key">pains</span><span class="pv-pun">:</span> <span class="pv-pun">[</span><span class="pv-str">"deal flow"</span><span class="pv-pun">,</span> <span class="pv-str">"sourcing cost"</span><span class="pv-pun">]</span></span>
    <span class="pv-line"><span class="pv-com"># validated against 8 customer interviews</span></span>
    <div class="pv-bar"><span>Setup</span><div class="pv-bar-track"><div class="pv-bar-fill" style="width:50%"></div></div><span>50%</span></div>
  `,
  3: () => `
    <span class="pv-line"><span class="pv-com"># Phase 3, leads, copy, offers</span></span>
    <span class="pv-line"><span class="pv-key">leads_enriched</span><span class="pv-pun">:</span> <span class="pv-num">5,000</span></span>
    <span class="pv-line"><span class="pv-key">offer</span><span class="pv-pun">:</span> <span class="pv-str">"5 qualified meetings in 60 days"</span></span>
    <span class="pv-line"><span class="pv-key">sequences</span><span class="pv-pun">:</span> <span class="pv-num">5</span> <span class="pv-key">touches</span></span>
    <span class="pv-line"><span class="pv-key">variants</span><span class="pv-pun">:</span> <span class="pv-num">3</span> <span class="pv-com">// A/B/C testing</span></span>
    <span class="pv-line"><span class="pv-key">tone</span><span class="pv-pun">:</span> <span class="pv-str">"conversational, no pitch slap"</span></span>
    <div class="pv-bar"><span>Setup</span><div class="pv-bar-track"><div class="pv-bar-fill" style="width:75%"></div></div><span>75%</span></div>
  `,
  4: () => `
    <span class="pv-line"><span class="pv-com"># Phase 4, launch and book</span></span>
    <span class="pv-line"><span class="pv-key">sent_today</span><span class="pv-pun">:</span> <span class="pv-num">1,247</span></span>
    <span class="pv-line"><span class="pv-key">open_rate</span><span class="pv-pun">:</span> <span class="pv-num">62.8%</span></span>
    <span class="pv-line"><span class="pv-key">reply_rate</span><span class="pv-pun">:</span> <span class="pv-num">5.05%</span></span>
    <span class="pv-line"><span class="pv-key">meetings_booked</span><span class="pv-pun">:</span> <span class="pv-str">"+3 this week"</span></span>
    <span class="pv-line"><span class="pv-com"># calls landing on your calendar</span></span>
    <div class="pv-bar"><span>Live</span><div class="pv-bar-track"><div class="pv-bar-fill" style="width:100%"></div></div><span>100%</span></div>
  `,
};

function setProcessStep(n) {
  document.querySelectorAll('.proc-step').forEach((s) => {
    s.classList.toggle('active', String(s.dataset.step) === String(n));
  });
  const body = document.getElementById('pvBody');
  if (body && PROCESS_VISUALS[n]) {
    body.innerHTML = PROCESS_VISUALS[n]();
  }
  const fill = document.getElementById('processRailFill');
  if (fill) {
    fill.style.height = ((n - 1) / 3) * 100 + '%';
  }
}

function initProcess() {
  setProcessStep(1);
  document.querySelectorAll('.proc-step').forEach((s) => {
    s.addEventListener('click', () => setProcessStep(parseInt(s.dataset.step, 10)));
    s.addEventListener('mouseenter', () => setProcessStep(parseInt(s.dataset.step, 10)));
  });

  if (typeof ScrollTrigger === 'undefined' || REDUCED) return;
  const steps = document.querySelectorAll('.proc-step');
  steps.forEach((step) => {
    ScrollTrigger.create({
      trigger: step,
      start: 'top 60%',
      end: 'bottom 50%',
      onEnter: () => setProcessStep(parseInt(step.dataset.step, 10)),
      onEnterBack: () => setProcessStep(parseInt(step.dataset.step, 10)),
    });
  });
}

/* ----------------------------------------------------
  12. Case studies
   ---------------------------------------------------- */
const CASES = {
  ggn: {
    name: 'Global Growth Networks  /  Daniel Fitzgerald',
    headline: '$108K in closed deals and 3 new clients in 60 days.',
    body: 'Daniel runs Global Growth Networks, a US digital agency. We built his cold email system from zero. Tight ICP, conversational copy, 3-touch email plus LinkedIn. Within 60 days of launch, the system produced $108K in revenue from closed deals and 3 signed clients.',
    stats: [
      { num: '$108K', label: 'Closed in 60 days' },
      { num: '3', label: 'New clients signed' },
      { num: '60', label: 'Days end-to-end' },
      { num: '5%+', label: 'Reply rate' },
    ],
  },
  liberty: {
    name: 'Liberty Bay Capital  /  AJ',
    headline: '116 qualified leads in 90 days for a US PE firm.',
    body: 'AJ runs origination at Liberty Bay Capital. We built a multi-thread LinkedIn plus email engine targeting founders in their fit window. 116 qualified conversations later, the deal flow problem became a deal triage problem.',
    stats: [
      { num: '116', label: 'Qualified leads' },
      { num: '90', label: 'Days' },
      { num: '40K+', label: 'Emails per month' },
      { num: '76%', label: 'Peak open rate' },
    ],
  },
  bolton: {
    name: 'The Bolton Agency',
    headline: '16 qualified leads in the first 7 days.',
    body: 'A controlled launch with tight ICP and a sharper offer than what they had been running. First week of the campaign produced 16 qualified conversations. Faster signal than anything they had tested before.',
    stats: [
      { num: '16', label: 'Qualified leads' },
      { num: '7', label: 'Days from launch' },
      { num: '2', label: 'Channels (email + LI)' },
      { num: '1', label: 'Campaign live' },
    ],
  },
  diamond: {
    name: 'Diamond+ Agency',
    headline: '48 qualified leads in 70 days.',
    body: 'Niche-specific ICP, multi-angle copy, weekly tuning of subject lines and offer angles. The campaign produced 48 qualified appointments inside 70 days at a CAC well below their previous SDR setup.',
    stats: [
      { num: '48', label: 'Qualified leads' },
      { num: '70', label: 'Days' },
      { num: '3', label: 'Offer angles tested' },
      { num: '2x', label: 'Vs prior SDR setup' },
    ],
  },
};

function renderCase(key) {
  const c = CASES[key];
  if (!c) return;
  const el = document.getElementById('caseCard');
  el.innerHTML = `
    <div>
      <div class="cc-name">${c.name}</div>
      <h3 class="cc-headline">${c.headline}</h3>
      <p class="cc-body">${c.body}</p>
    </div>
    <div class="cc-stats">
      ${c.stats.map(s => `
        <div class="cc-stat">
          <div class="cc-stat-num">${s.num}</div>
          <div class="cc-stat-label">${s.label}</div>
        </div>
      `).join('')}
    </div>
  `;
  if (typeof gsap !== 'undefined' && !REDUCED) {
    gsap.from(el.querySelectorAll('.cc-stat'), {
      y: 14,
      opacity: 0,
      duration: 0.5,
      ease: 'power2.out',
      stagger: 0.06,
    });
    gsap.from(el.querySelectorAll('.cc-name, .cc-headline, .cc-body'), {
      y: 14,
      opacity: 0,
      duration: 0.5,
      ease: 'power2.out',
      stagger: 0.06,
    });
  }
}

function initCases() {
  document.querySelectorAll('.case-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.case-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      renderCase(tab.dataset.case);
    });
  });
  renderCase('ggn');
}

/* ----------------------------------------------------
  13. FAQ accordion
   ---------------------------------------------------- */
function initFaq() {
  document.querySelectorAll('.faq-item').forEach((item) => {
    const q = item.querySelector('.faq-q');
    const a = item.querySelector('.faq-a');
    q.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach((other) => {
        other.classList.remove('open');
        other.querySelector('.faq-a').style.maxHeight = null;
      });
      if (!isOpen) {
        item.classList.add('open');
        a.style.maxHeight = a.scrollHeight + 'px';
      }
    });
  });
}

/* ----------------------------------------------------
  14. Calendly load detection
   ---------------------------------------------------- */
function initCalendly() {
  const loading = document.getElementById('calendlyLoading');
  if (!loading) return;
  let attempts = 0;
  const check = setInterval(() => {
    attempts++;
    const iframe = document.querySelector('.calendly-inline-widget iframe');
    if (iframe) {
      loading.style.display = 'none';
      clearInterval(check);
    }
    if (attempts > 40) clearInterval(check);
  }, 250);
}

/* ----------------------------------------------------
  15. Boot
   ---------------------------------------------------- */
function boot() {
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
  }

  initLenis();
  initCursor();
  initBgCanvas();
  initNavAndProgress();
  initReveals();
  initMagnetic();
  initTilt();
  initProcess();
  initCases();
  initFaq();
  initCalendly();
  initCounterTriggers();

  runIntro();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
