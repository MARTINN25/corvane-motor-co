/* =========================================================
   Corvane configurator
   The vehicle is a real studio render; paint, top, wheels and
   interior are recoloured live with masked blend layers
   (see js/car-stage.js).
   ========================================================= */
(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const { PAINTS, OPTIONS, DEFAULT, paint, apply, total, describe } = window.LegendStage;
  const STORE_KEY = 'legend-build';

  /* ---------- State: URL → saved → default ---------- */
  function load() {
    const q = new URLSearchParams(location.search);
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(STORE_KEY) || '{}'); } catch (_) {}
    const pick = (k, valid) => {
      const v = q.get(k) || saved[k];
      return valid(v) ? v : DEFAULT[k];
    };
    return {
      paint: pick('paint', v => PAINTS.some(p => p.id === v)),
      top: pick('top', v => v in OPTIONS.top),
      wheels: pick('wheels', v => v in OPTIONS.wheels),
      interior: pick('interior', v => v in OPTIONS.interior)
    };
  }
  let state = load();

  /* ---------- Paint swatches ---------- */
  const paintsEl = $('#paints');
  PAINTS.forEach(p => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'paint';
    b.style.background = p.hex;
    b.dataset.paint = p.id;
    b.setAttribute('role', 'radio');
    b.setAttribute('aria-label', p.name + (p.price ? ' (premium)' : ''));
    b.innerHTML = `<span class="paint__tip">${p.name}${p.price ? ' · +$' + p.price.toLocaleString('en-US') : ''}</span>`;
    b.addEventListener('click', () => set({ paint: p.id }));
    paintsEl.append(b);
  });
  paintsEl.addEventListener('keydown', e => {
    if (!['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    const i = PAINTS.findIndex(p => p.id === state.paint);
    const n = (i + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1) + PAINTS.length) % PAINTS.length;
    set({ paint: PAINTS[n].id });
    $(`[data-paint="${PAINTS[n].id}"]`, paintsEl).focus();
  });

  $$('#cfgForm input[type="radio"]').forEach(r => r.addEventListener('change', () => set({ [r.name]: r.value })));

  /* ---------- Render ---------- */
  const car = $('#car');
  const carBody = $('.car__body', car);
  const nameEl = $('#paintName');
  const metaEl = $('#buildMeta');
  const priceEl = $('#price');
  const shine = $('.car__shine', car);
  let shownPrice = null;
  const money = v => '$' + Math.round(v).toLocaleString('en-US');

  function render(prev = {}) {
    const p = paint(state.paint);
    apply(car, state);

    $$('.paint', paintsEl).forEach(b => {
      const on = b.dataset.paint === state.paint;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-checked', on);
      b.tabIndex = on ? 0 : -1;
    });
    ['top', 'wheels', 'interior'].forEach(k => {
      const r = $(`#cfgForm input[name="${k}"][value="${state[k]}"]`);
      if (r) r.checked = true;
    });

    if (prev.paint !== state.paint) swapText(nameEl, p.name);
    const meta = describe(state);
    if (metaEl.textContent !== meta) swapText(metaEl, meta, true);
    animatePrice(total(state));
    car.setAttribute('role', 'img');
    car.setAttribute('aria-label', `${p.name} Corvane 110 with ${meta}`);

    if (reduce || !prev.paint) return;
    if (prev.paint !== state.paint) {
      shine.classList.remove('is-run'); void shine.offsetWidth; shine.classList.add('is-run');
    }
    // a soft "settle" so every change feels physical, never a jump
    carBody.animate(
      [{ transform: 'translateY(0) scale(1)' }, { transform: 'translateY(-5px) scale(1.006)' }, { transform: 'translateY(0) scale(1)' }],
      { duration: 700, easing: 'cubic-bezier(.22,1,.36,1)' }
    );
  }

  function swapText(el, text, fadeOnly) {
    if (reduce || !el.textContent) { el.textContent = text; return; }
    el.classList.add(fadeOnly ? 'is-fade' : 'is-out');
    clearTimeout(el._t);
    el._t = setTimeout(() => {
      el.textContent = text;
      el.classList.remove('is-out', 'is-fade');
      if (!fadeOnly) { el.classList.add('is-pre'); void el.offsetWidth; el.classList.remove('is-pre'); }
    }, fadeOnly ? 180 : 260);
  }

  let priceRaf;
  function animatePrice(to) {
    if (shownPrice === null || reduce) { shownPrice = to; priceEl.textContent = money(to); return; }
    const from = shownPrice, t0 = performance.now(), dur = 650;
    cancelAnimationFrame(priceRaf);
    (function step(now) {
      const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      shownPrice = from + (to - from) * e;
      priceEl.textContent = money(shownPrice);
      if (k < 1) priceRaf = requestAnimationFrame(step);
    })(t0);
  }

  function set(patch) {
    const prev = { ...state };
    state = { ...state, ...patch };
    render(prev);
    persist();
  }

  function persist() {
    try { history.replaceState(null, '', `${location.pathname}?${new URLSearchParams(state)}`); } catch (_) { /* file:// in some browsers */ }
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (_) {}
  }

  /* ---------- Tools ---------- */
  $('#shareBuild').addEventListener('click', async () => {
    const url = location.href.split('?')[0] + '?' + new URLSearchParams(state);
    try { await navigator.clipboard.writeText(url); window.LegendToast('Build link copied to clipboard'); }
    catch (_) { window.prompt('Copy your build link:', url); }
  });
  $('#resetBuild').addEventListener('click', () => { set({ ...DEFAULT }); window.LegendToast('Build reset'); });
  $('#randomBuild').addEventListener('click', () => {
    const r = arr => arr[Math.floor(Math.random() * arr.length)];
    set({
      paint: r(PAINTS.filter(p => p.id !== state.paint)).id,
      top: r(Object.keys(OPTIONS.top)),
      wheels: r(Object.keys(OPTIONS.wheels)),
      interior: r(Object.keys(OPTIONS.interior))
    });
  });

  $('#inquire').addEventListener('click', () => {
    const summary = `${paint(state.paint).name} · ${describe(state)} · est. ${money(total(state))}`;
    window.LegendContact.open({ summary, topic: 'Signature Series build' });
    const msg = $('#c-msg');
    if (msg && !msg.value) msg.value = `I'd like to discuss this build: ${summary}.`;
  });

  /* ---------- Gentle tilt on hover (desktop) ---------- */
  if (!reduce && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const stage = $('.stage');
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = null;
    const loop = () => {
      cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
      car.style.transform = `perspective(1400px) rotateY(${(cx * 5).toFixed(2)}deg) rotateX(${(-cy * 2.5).toFixed(2)}deg)`;
      raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.001 ? requestAnimationFrame(loop) : null;
    };
    stage.addEventListener('mousemove', e => {
      const r = stage.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - 0.5; ty = (e.clientY - r.top) / r.height - 0.5;
      if (!raf) raf = requestAnimationFrame(loop);
    });
    stage.addEventListener('mouseleave', () => { tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(loop); });
  }

  /* ---------- Entrance ---------- */
  render();
  persist();
  if (!reduce) {
    const ease = 'cubic-bezier(.22,1,.36,1)';
    carBody.animate([{ opacity: 0, transform: 'translateX(70px)' }, { opacity: 1, transform: 'none' }], { duration: 1300, easing: ease });
    $$('.panel > *').forEach((el, i) => el.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 800, delay: 120 + i * 70, easing: ease, fill: 'backwards' }));
    $$('.stage > :not(.car)').forEach((el, i) => el.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 800, delay: 500 + i * 90, easing: ease, fill: 'backwards' }));
  }
})();
