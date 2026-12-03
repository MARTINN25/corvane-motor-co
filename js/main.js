/* =========================================================
   Corvane Motor Co. — shared site script (vanilla JS)
   ========================================================= */
(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const body = document.body;

  $$('[data-year]').forEach(el => (el.textContent = new Date().getFullYear()));

  /* ---------- Loader ---------- */
  const loader = $('.loader');
  function ready() {
    if (body.classList.contains('is-ready')) return;
    body.classList.add('is-ready');
    body.classList.remove('is-locked');
    setTimeout(() => { const h = $('.hero'); if (h) h.classList.add('is-in'); }, 350);
    setTimeout(() => loader && loader.remove(), 1400);
    // honour #anchors in the URL once the page is unlocked
    if (location.hash.length > 1) {
      const target = document.getElementById(location.hash.slice(1));
      if (target) setTimeout(() => window.scrollTo({ top: target.getBoundingClientRect().top + scrollY - 70, behavior: 'instant' }), 60);
    }
    document.dispatchEvent(new CustomEvent('legend:ready'));
  }
  if (!loader || reduce) ready();
  else {
    const minTime = new Promise(r => setTimeout(r, 1500));
    const heroImg = $('.hero__bg img');
    const imgLoaded = new Promise(r => {
      if (!heroImg || heroImg.complete) return r();
      heroImg.addEventListener('load', r, { once: true });
      heroImg.addEventListener('error', r, { once: true });
    });
    Promise.all([minTime, imgLoaded]).then(ready);
    setTimeout(ready, 4500); // safety
  }

  /* ---------- Preload all images early (no late pop-in while scrolling) ---------- */
  window.addEventListener('load', () => {
    $$('img').forEach(img => { img.loading = 'eager'; if (img.decode) img.decode().catch(() => {}); });
    ['assets/img/orange-texture.webp'].forEach(src => { const i = new Image(); i.src = src; });
  });

  /* ---------- Toast ---------- */
  const toastEl = $('.toast');
  let toastT;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('is-visible'), 2800);
  }
  window.LegendToast = toast;

  /* ---------- Header: shrink, hide on scroll down, scroll spy ---------- */
  const header = $('.header');
  let lastY = scrollY;
  const spyLinks = $$('.nav [data-spy]');
  const spySections = spyLinks.map(a => document.getElementById(a.dataset.spy)).filter(Boolean);

  /* ---------- Parallax & scroll-linked effects ---------- */
  const parallax = $$('[data-parallax]');
  const rotators = $$('[data-rotate]');
  let ticking = false;

  function onScroll() {
    const y = scrollY, vh = innerHeight;
    if (header) {
      header.classList.toggle('is-scrolled', y > 20);
      const hide = y > lastY && y > 300 && !body.classList.contains('menu-open');
      header.classList.toggle('is-hidden', hide);
    }
    lastY = y;

    if (spySections.length) {
      let current = '';
      spySections.forEach(s => { if (s.getBoundingClientRect().top < vh * 0.4) current = s.id; });
      spyLinks.forEach(a => a.classList.toggle('is-active', a.dataset.spy === current));
    }

    if (!reduce) {
      parallax.forEach(el => {
        const box = (el.closest('section') || el.parentElement).getBoundingClientRect();
        if (box.bottom < -100 || box.top > vh + 100) return;
        const p = (box.top + box.height / 2 - vh / 2);
        el.style.transform = `translate3d(0, ${(-p * parseFloat(el.dataset.parallax)).toFixed(1)}px, 0)`;
      });
      rotators.forEach(el => {
        const box = el.getBoundingClientRect();
        if (box.bottom < -200 || box.top > vh + 200) return;
        el.style.transform = `rotate(${((box.top - vh) * 0.09).toFixed(2)}deg)`;
      });
    }
    ticking = false;
  }
  addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* ---------- Motion setup: split headings, stagger groups ---------- */
  function splitWords(el) {
    let n = 0;
    const walk = node => {
      [...node.childNodes].forEach(child => {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(document.createTextNode(' ')); return; }
            const m = document.createElement('span'); m.className = 'w-mask';
            const w = document.createElement('span'); w.textContent = part; w.style.setProperty('--w', n++);
            m.append(w); frag.append(m);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1 && child.tagName !== 'BR') walk(child);
      });
    };
    walk(el);
    el.classList.add('split');
  }
  $$('.h-display').forEach(h => {
    if (h.closest('.hero, .modal, .mmenu, .success, .panel') || h.querySelector('.line-mask')) return;
    splitWords(h);
  });
  $$('[data-chars]').forEach(el => {
    el.innerHTML = [...el.textContent].map((c, i) => `<span class="ch" style="--c:${i}">${c}</span>`).join('');
  });
  ['.triptych', '.stats', '.grid-g', '.store__list', '.spec', '.cta__btns', '.who__text', '.craft__head'].forEach(sel => {
    $$(sel).forEach(group => [...group.children].forEach((c, i) => c.style.setProperty('--i', i)));
  });

  /* ---------- Reveal on scroll ---------- */
  // wait until every image inside an element is decoded, so reveals never show an empty box
  const imagesReady = el => Promise.all(
    [...el.querySelectorAll('img')].concat(el.tagName === 'IMG' ? [el] : []).map(img => {
      if (img.complete && img.naturalWidth) return img.decode ? img.decode().catch(() => {}) : Promise.resolve();
      return new Promise(res => { img.addEventListener('load', res, { once: true }); img.addEventListener('error', res, { once: true }); })
        .then(() => (img.decode ? img.decode().catch(() => {}) : null));
    })
  );

  function initReveal() {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const el = e.target;
        io.unobserve(el);
        imagesReady(el).then(() => requestAnimationFrame(() => {
          el.classList.add('is-in');
          $$('[data-count]', el).concat(el.matches('[data-count]') ? [el] : []).forEach(countUp);
        }));
      });
    }, { threshold: 0.01, rootMargin: '0px 0px 8% 0px' });
    $$('.rv, .rv-img, .line-mask, .stat, .split, [data-reveal]').forEach(el => io.observe(el));
  }
  if (body.classList.contains('is-ready')) initReveal();
  else document.addEventListener('legend:ready', initReveal, { once: true });

  function countUp(el) {
    if (el.dataset.done) return;
    el.dataset.done = 1;
    const end = parseFloat(el.dataset.count);
    const dec = parseInt(el.dataset.dec || 0, 10);
    const sep = el.hasAttribute('data-sep');
    const t0 = performance.now(), dur = 1700;
    const fmt = v => {
      const s = v.toFixed(dec);
      return sep ? Number(s).toLocaleString('en-US') : s;
    };
    if (reduce) { el.textContent = fmt(end); return; }
    (function step(now) {
      const p = Math.min(1, (now - t0) / dur);
      el.textContent = fmt(end * (1 - Math.pow(1 - p, 4)));
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }

  /* ---------- Mobile menu ---------- */
  const burger = $('.burger');
  const mmenu = $('#mmenu');
  function setMenu(open) {
    body.classList.toggle('menu-open', open);
    body.classList.toggle('is-locked', open);
    if (burger) { burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); }
    if (mmenu) mmenu.setAttribute('aria-hidden', !open);
    if (open && header) header.classList.remove('is-hidden');
  }
  if (burger) burger.addEventListener('click', () => setMenu(!body.classList.contains('menu-open')));
  if (mmenu) $$('a', mmenu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('resize', () => { if (innerWidth > 1020 && body.classList.contains('menu-open')) setMenu(false); });

  /* ---------- Build teaser (home): live recolour + gentle auto-cycle ---------- */
  const buildCar = $('#buildCar');
  if (buildCar && window.LegendStage) {
    const swatches = $$('[data-build]');
    const nameEl = $('#buildName');
    const link = $('#buildLink');
    const shine = $('.car__shine', buildCar);
    const carBody = $('.car__body', buildCar);
    let idx = 0, timer = null, userTouched = false, visible = false;

    const show = (i, animate = true) => {
      idx = (i + swatches.length) % swatches.length;
      const cfg = JSON.parse(swatches[idx].dataset.build);
      window.LegendStage.apply(buildCar, cfg);
      swatches.forEach((sw, n) => { sw.classList.toggle('is-active', n === idx); sw.setAttribute('aria-checked', n === idx); });
      link.href = 'configurator.html?' + new URLSearchParams(cfg);
      const name = window.LegendStage.paint(cfg.paint).name;
      if (!animate || reduce) { nameEl.textContent = name; return; }
      nameEl.classList.add('is-out');
      setTimeout(() => { nameEl.textContent = name; nameEl.classList.remove('is-out'); nameEl.classList.add('is-pre'); void nameEl.offsetWidth; nameEl.classList.remove('is-pre'); }, 250);
      shine.classList.remove('is-run'); void shine.offsetWidth; shine.classList.add('is-run');
      carBody.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-6px)' }, { transform: 'translateY(0)' }], { duration: 800, easing: 'cubic-bezier(.22,1,.36,1)' });
    };
    const schedule = () => {
      clearInterval(timer);
      if (!userTouched && visible && !reduce) timer = setInterval(() => show(idx + 1), 3200);
    };
    swatches.forEach((sw, i) => sw.addEventListener('click', () => { userTouched = true; clearInterval(timer); show(i); }));
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; schedule(); }, { threshold: 0.35 }).observe(buildCar);
    show(0, false);
  }

  /* ---------- Validation helpers ---------- */
  const emailOk = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

  /* ---------- Newsletter ---------- */
  $$('[data-newsletter]').forEach(form => {
    const input = $('input', form);
    const msg = $('.form-msg', form);
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!emailOk(input.value)) {
        form.parentElement.classList.add('has-error');
        msg.className = 'form-msg is-error';
        msg.textContent = 'Please enter a valid email address.';
        input.focus();
        return;
      }
      form.parentElement.classList.remove('has-error');
      msg.className = 'form-msg is-ok';
      msg.textContent = 'You’re on the list. Welcome to Corvane.';
      try {
        const list = JSON.parse(localStorage.getItem('legend-newsletter') || '[]');
        list.push(input.value.trim()); localStorage.setItem('legend-newsletter', JSON.stringify(list));
      } catch (_) { /* storage blocked */ }
      input.value = '';
    });
    input.addEventListener('input', () => { form.parentElement.classList.remove('has-error'); msg.textContent = ''; });
  });

  /* ---------- Contact modal ---------- */
  const modal = $('#contactModal');
  let lastFocus = null;
  function openContact(opts = {}) {
    if (!modal) return;
    lastFocus = document.activeElement;
    setMenu(false);
    const form = $('#contactForm', modal);
    $('.modal__form', modal).style.display = '';
    $('.success', modal).classList.remove('is-visible');
    const sum = $('#buildSummary', modal);
    if (opts.summary) { $('span', sum).textContent = opts.summary; sum.classList.add('is-visible'); }
    else sum.classList.remove('is-visible');
    if (opts.topic) { const sel = $('#c-topic', form); [...sel.options].forEach(o => { if (o.text === opts.topic) sel.value = o.value; }); }
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    body.classList.add('is-locked');
    setTimeout(() => $('#c-name', form).focus(), 300);
  }
  function closeContact() {
    if (!modal || !modal.classList.contains('is-open')) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    if (!body.classList.contains('menu-open')) body.classList.remove('is-locked');
    lastFocus && lastFocus.focus && lastFocus.focus();
  }
  window.LegendContact = { open: openContact, close: closeContact };
  $$('[data-contact]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); openContact({ topic: b.dataset.topic }); }));
  if (modal) {
    $$('[data-close]', modal).forEach(b => b.addEventListener('click', closeContact));
    // focus trap
    modal.addEventListener('keydown', e => {
      if (e.key !== 'Tab') return;
      const f = $$('button, input, select, textarea, a[href]', modal).filter(el => el.offsetParent !== null);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    });

    const form = $('#contactForm', modal);
    const rules = {
      name: v => v.trim().length >= 2,
      email: v => emailOk(v),
      phone: v => !v.trim() || /^[+()\d\s-]{7,}$/.test(v.trim()),
      message: v => v.trim().length >= 5
    };
    const check = input => {
      const ok = rules[input.name] ? rules[input.name](input.value) : true;
      input.closest('.field').classList.toggle('has-error', !ok);
      return ok;
    };
    $$('input, textarea', form).forEach(i => {
      i.addEventListener('blur', () => i.value && check(i));
      i.addEventListener('input', () => i.closest('.field').classList.contains('has-error') && check(i));
    });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const fields = $$('input, textarea', form);
      const ok = fields.map(check).every(Boolean);
      if (!ok) { $('.has-error input, .has-error textarea', form).focus(); return; }
      const btn = $('button[type="submit"]', form);
      btn.disabled = true; btn.textContent = 'Sending…';
      setTimeout(() => {
        // Demo: connect to Formspree / EmailJS / your backend here.
        const name = $('#c-name', form).value.trim().split(' ')[0];
        $('[data-success-text]', modal).textContent = `Thanks, ${name}. Your inquiry is in — a build specialist will be in touch within one business day.`;
        $('.modal__form', modal).style.display = 'none';
        $('.success', modal).classList.add('is-visible');
        form.reset();
        btn.disabled = false; btn.textContent = 'Send inquiry';
      }, 900);
    });
  }

  /* ---------- Lightbox ---------- */
  const lb = $('.lightbox');
  const items = $$('.g-item');
  if (lb && items.length) {
    const img = $('img', lb), cap = $('figcaption', lb);
    let i = 0;
    const show = n => {
      i = (n + items.length) % items.length;
      img.classList.remove('is-loaded');
      img.onload = () => img.classList.add('is-loaded');
      img.src = items[i].dataset.full;
      img.alt = $('img', items[i]).alt;
      cap.textContent = `${items[i].dataset.cap}  ·  ${i + 1} / ${items.length}`;
      if (img.complete) img.classList.add('is-loaded');
    };
    const open = n => { show(n); lb.classList.add('is-open'); lb.setAttribute('aria-hidden', 'false'); body.classList.add('is-locked'); $('.lightbox__close', lb).focus(); };
    const close = () => { lb.classList.remove('is-open'); lb.setAttribute('aria-hidden', 'true'); body.classList.remove('is-locked'); items[i].focus(); };
    items.forEach((it, n) => it.addEventListener('click', () => open(n)));
    $('.lightbox__close', lb).addEventListener('click', close);
    $('.lightbox__prev', lb).addEventListener('click', () => show(i - 1));
    $('.lightbox__next', lb).addEventListener('click', () => show(i + 1));
    lb.addEventListener('click', e => { if (e.target === lb || e.target.tagName === 'FIGURE') close(); });
    document.addEventListener('keydown', e => {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') show(i + 1);
      if (e.key === 'ArrowLeft') show(i - 1);
    });
    let tx = null;
    lb.addEventListener('touchstart', e => (tx = e.touches[0].clientX), { passive: true });
    lb.addEventListener('touchend', e => { if (tx === null) return; const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 50) show(i + (d < 0 ? 1 : -1)); tx = null; });
  }

  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (modal && modal.classList.contains('is-open')) closeContact();
    else if (body.classList.contains('menu-open')) setMenu(false);
  });
})();
