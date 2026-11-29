(() => {
  const root = document.documentElement;
  root.classList.add('js');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Nav state + scroll progress */
  const nav = document.getElementById('nav');
  const bar = document.querySelector('.progress span');
  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle('is-scrolled', y > 12);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Smooth scroll (Lenis) */
  let lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new window.Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    const target = id === '#top' ? document.body : document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(id === '#top' ? 0 : target, { offset: -84 });
    else window.scrollTo({ top: id === '#top' ? 0 : target.getBoundingClientRect().top + window.scrollY - 84, behavior: reduce ? 'auto' : 'smooth' });
    history.replaceState(null, '', id);
  });

  /* Scroll-linked parallax on the hero */
  const portraitWrap = document.querySelector('.hero__visual .portrait');
  const heroCopy = document.querySelector('.hero__copy');
  if (!reduce && portraitWrap) {
    let ticking = false;
    const parallax = () => {
      const y = Math.min(window.scrollY, window.innerHeight);
      portraitWrap.style.transform = `translate3d(0, ${y * -0.12}px, 0)`;
      if (heroCopy) heroCopy.style.transform = `translate3d(0, ${y * 0.06}px, 0)`;
      ticking = false;
    };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(parallax); } }, { passive: true });
  }

  /* Mobile menu */
  const toggle = document.querySelector('.nav__toggle');
  const menu = document.getElementById('mobile-menu');
  const setMenu = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.hidden = !open;
    nav.classList.toggle('is-scrolled', open || window.scrollY > 12);
  };
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  /* Split headings into words for a masked rise-in */
  document.querySelectorAll('[data-split]').forEach((el) => {
    const label = el.textContent.replace(/\s+/g, ' ').trim();
    const words = label.split(' ');
    const accent = +(el.dataset.accent || 0);
    el.setAttribute('aria-label', label);
    el.textContent = '';
    words.forEach((w, i) => {
      const outer = document.createElement('span');
      outer.className = i >= words.length - accent ? 'w accent' : 'w';
      outer.setAttribute('aria-hidden', 'true');
      const inner = document.createElement('span');
      inner.className = 'wi';
      inner.textContent = w;
      inner.style.setProperty('--i', i);
      outer.appendChild(inner);
      el.appendChild(outer);
      if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
    });
  });

  /* Email is assembled here so spam bots scraping the HTML can't harvest it */
  const mailUser = 'shrestha.anupam010';
  const mailDomain = 'gmail.com';
  const email = `${mailUser}@${mailDomain}`;
  document.querySelectorAll('[data-mail]').forEach((a) => {
    a.href = `mailto:${email}?subject=${encodeURIComponent('Opportunity for Anupam Shrestha')}`;
  });
  document.querySelectorAll('[data-mail-text]').forEach((s) => { s.textContent = email; });

  /* Index the comparison rows for a staggered entrance */
  document.querySelectorAll('.compare__row:not(.compare__row--head)').forEach((r, i) => r.style.setProperty('--r', i));

  /* Reveal on scroll, staggered within each group */
  const reveals = document.querySelectorAll('.reveal, [data-split]');
  reveals.forEach((el) => {
    const siblings = [...el.parentElement.children].filter((c) => c.classList.contains('reveal'));
    const i = siblings.indexOf(el);
    if (i > 0) el.style.setProperty('--d', `${Math.min(i, 6) * 0.08}s`);
  });
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-in'));
  }

  /* Count-up stats */
  const counters = document.querySelectorAll('.count');
  const runCount = (el) => {
    const to = +el.dataset.to;
    if (reduce) { el.textContent = to; return; }
    const t0 = performance.now(), dur = 1400;
    const step = (t) => {
      const p = Math.min((t - t0) / dur, 1);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    el.textContent = '0';
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window) {
    const co = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { runCount(en.target); co.unobserve(en.target); } });
    }, { threshold: 0.6 });
    counters.forEach((c) => co.observe(c));
  }

  /* Active nav link */
  const links = [...document.querySelectorAll('.nav__links a')];
  const sections = links.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  const setActive = () => {
    const line = window.innerHeight * 0.45;
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    let current = null;
    sections.forEach((s) => { if (s.getBoundingClientRect().top <= line) current = s; });
    if (atBottom) current = sections[sections.length - 1];
    links.forEach((a) => a.classList.toggle('is-active', !!current && a.getAttribute('href') === `#${current.id}`));
  };
  window.addEventListener('scroll', setActive, { passive: true });
  setActive();

  /* Copy email */
  const toast = document.querySelector('.toast');
  let toastTimer;
  const showToast = (msg) => {
    toast.textContent = msg;
    toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-on'), 2200);
  };
  document.querySelectorAll('.copy').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(email);
        showToast('Email copied to clipboard');
      } catch {
        window.location.href = `mailto:${email}`;
      }
    });
  });

  /* Subtle portrait parallax (pointer devices only) */
  const portrait = document.querySelector('.portrait__frame');
  if (portrait && !reduce && window.matchMedia('(pointer: fine)').matches) {
    const hero = document.querySelector('.hero');
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      portrait.style.transform = `translate3d(${x * 10}px, ${y * 10}px, 0)`;
    });
    hero.addEventListener('pointerleave', () => { portrait.style.transform = ''; });
  }

  const finePointer = window.matchMedia('(pointer: fine)').matches;

  /* Cursor spotlight on cards */
  if (finePointer) {
    document.querySelectorAll('.spot').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
      });
    });
  }

  /* Magnetic buttons */
  if (finePointer && !reduce) {
    document.querySelectorAll('.magnetic').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - (r.left + r.width / 2);
        const y = e.clientY - (r.top + r.height / 2);
        btn.style.transform = `translate3d(${x * 0.22}px, ${y * 0.3}px, 0)`;
      });
      btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
    });
  }

  /* Workflow rows: the row nearest the middle of the screen lights up on its own */
  const steps = [...document.querySelectorAll('.process__steps li')];
  const list = document.querySelector('.process__steps');
  let hoveringList = false;
  if (list) {
    list.addEventListener('pointerenter', () => { hoveringList = true; steps.forEach((s) => s.classList.remove('is-active')); });
    list.addEventListener('pointerleave', () => { hoveringList = false; updateSteps(); });
  }
  function updateSteps() {
    if (!steps.length || hoveringList) return;
    const mid = window.innerHeight * 0.55;
    let best = null, bestD = Infinity;
    steps.forEach((s) => {
      const r = s.getBoundingClientRect();
      const d = Math.abs(r.top + r.height / 2 - mid);
      if (d < bestD) { bestD = d; best = s; }
    });
    const listRect = list.getBoundingClientRect();
    const inView = listRect.top < window.innerHeight * 0.8 && listRect.bottom > window.innerHeight * 0.2;
    steps.forEach((s) => s.classList.toggle('is-active', inView && s === best));
  }

  /* Contact card grows into place as it scrolls in */
  const card = document.querySelector('.contact__card');
  const updateCard = () => {
    if (!card || reduce) return;
    const r = card.getBoundingClientRect();
    const p = Math.min(Math.max((window.innerHeight - r.top) / (window.innerHeight * 0.7), 0), 1);
    const e = 1 - Math.pow(1 - p, 3);
    card.style.transform = `scale(${0.88 + 0.12 * e})`;
    card.style.opacity = String(0.35 + 0.65 * e);
  };

  let scrollTick = false;
  const onScrollFx = () => {
    if (scrollTick) return;
    scrollTick = true;
    requestAnimationFrame(() => { updateSteps(); updateCard(); scrollTick = false; });
  };
  window.addEventListener('scroll', onScrollFx, { passive: true });
  window.addEventListener('resize', onScrollFx);
  onScrollFx();

  /* Tools strip: drifts on its own, speeds up and follows your scroll direction */
  const track = document.querySelector('.marquee__track');
  if (track && !reduce) {
    document.querySelector('.marquee').classList.add('marquee--js');
    let x = 0, dir = -1, boost = 0, lastY = window.scrollY;
    window.addEventListener('scroll', () => {
      const dy = window.scrollY - lastY;
      lastY = window.scrollY;
      if (dy !== 0) dir = dy > 0 ? -1 : 1;
      boost = Math.min(boost + Math.abs(dy) * 0.12, 18);
    }, { passive: true });
    const loop = () => {
      const half = track.scrollWidth / 2;
      x += dir * (0.6 + boost);
      boost *= 0.92;
      if (x <= -half) x += half;
      if (x > 0) x -= half;
      track.style.transform = `translate3d(${x}px, 0, 0)`;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  /* Custom arrow pointer: exact tip, tilts with movement, ghost trail (mouse/trackpad only) */
  if (finePointer && !reduce) {
    const NS = 'http://www.w3.org/2000/svg';
    const ARROW = 'M3 2 L3 20.5 L8.4 15.6 L11.9 23.2 L15.3 21.7 L11.8 14.2 L19.2 14 Z';
    const makeArrow = (cls, withGrad) => {
      const wrap = document.createElement('div');
      wrap.className = cls;
      wrap.setAttribute('aria-hidden', 'true');
      const svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      if (withGrad) {
        const defs = document.createElementNS(NS, 'defs');
        const g = document.createElementNS(NS, 'linearGradient');
        g.setAttribute('id', 'cursorGrad');
        g.setAttribute('x1', '0'); g.setAttribute('y1', '0'); g.setAttribute('x2', '1'); g.setAttribute('y2', '1');
        [['0', '#4A7BFF'], ['1', '#1F45CF']].forEach(([o, c]) => {
          const st = document.createElementNS(NS, 'stop');
          st.setAttribute('offset', o); st.setAttribute('stop-color', c); g.appendChild(st);
        });
        defs.appendChild(g); svg.appendChild(defs);
      }
      const fill = document.createElementNS(NS, 'path');
      fill.setAttribute('d', ARROW); fill.setAttribute('class', 'c-fill');
      const edge = document.createElementNS(NS, 'path');
      edge.setAttribute('d', ARROW); edge.setAttribute('class', 'c-edge'); edge.setAttribute('fill', 'none');
      svg.append(fill, edge);
      wrap.appendChild(svg);
      return wrap;
    };

    const ghosts = [0.22, 0.13, 0.07].map((o) => {
      const el = makeArrow('cursor-ghost', false);
      el.style.setProperty('--ghost-o', o);
      document.body.appendChild(el);
      return { el, x: -100, y: -100, a: 0 };
    });
    const arrow = makeArrow('cursor-arrow', true);
    document.body.appendChild(arrow);
    root.classList.add('has-cursor');

    const LINK = 'a, button, [role="tab"], .copy, label, summary';
    const LIGHT = '.contact__card, .role, .edu__side, .btn--primary, .pillar:hover, .hire .btn, .process__steps li.is-active .mono';
    let mx = -100, my = -100, px = -100, py = -100;
    let tilt = 0, scale = 1, targetScale = 1, overLink = false, down = false;

    window.addEventListener('pointermove', (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      mx = e.clientX; my = e.clientY;
      root.classList.add('cursor-visible');
      const t = e.target instanceof Element ? e.target : null;
      overLink = !!(t && t.closest(LINK));
      root.classList.toggle('cursor-link', overLink);
      root.classList.toggle('cursor-light', !!(t && t.closest(LIGHT) && !t.closest('.btn--white')));
    }, { passive: true });
    const hide = () => root.classList.remove('cursor-visible');
    document.documentElement.addEventListener('mouseleave', hide);
    window.addEventListener('blur', hide);
    window.addEventListener('pointerdown', () => { down = true; root.classList.add('cursor-down'); });
    window.addEventListener('pointerup', () => { down = false; root.classList.remove('cursor-down'); });

    const loop = () => {
      // Tilt follows horizontal speed, then springs back to upright
      const vx = mx - px, vy = my - py;
      px = mx; py = my;
      const targetTilt = Math.max(-28, Math.min(28, vx * 1.6 - Math.abs(vy) * 0.15));
      tilt += (targetTilt - tilt) * 0.18;
      // Grow with a small bounce over links, press in on click
      targetScale = down ? 0.82 : overLink ? 1.28 : 1;
      scale += (targetScale - scale) * 0.22;
      arrow.style.transform = `translate3d(${mx}px, ${my}px, 0) rotate(${tilt.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      // Ghost trail glides behind at decreasing speeds
      let lx = mx, ly = my, la = tilt;
      ghosts.forEach((g, i) => {
        const k = 0.32 - i * 0.07;
        g.x += (lx - g.x) * k; g.y += (ly - g.y) * k; g.a += (la - g.a) * k;
        g.el.style.transform = `translate3d(${g.x.toFixed(1)}px, ${g.y.toFixed(1)}px, 0) rotate(${g.a.toFixed(2)}deg) scale(${(0.92 - i * 0.08).toFixed(2)})`;
        lx = g.x; ly = g.y; la = g.a;
      });
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  const yr = document.getElementById('year');
  if (yr) yr.textContent = new Date().getFullYear();
})();
