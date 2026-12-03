/* =========================================================
   LegendStage — shared paint / option data and the recolour
   routine used by the configurator and the home teaser.
   A stage is any element containing [data-layer] tint layers
   on top of assets/img/config/base.jpg.
   ========================================================= */
(function (global) {
  'use strict';

  const PAINTS = [
    { id: 'alpine',    name: 'Alpine White',    hex: '#f3f2ee', price: 0 },
    { id: 'sahara',    name: 'Sahara Gold',     hex: '#a8822f', price: 0 },
    { id: 'keswick',   name: 'Keswick Grey',    hex: '#8c9296', price: 0 },
    { id: 'ivory',     name: 'Ivory Sand',      hex: '#e2dec6', price: 0 },
    { id: 'clay',      name: 'Clay',            hex: '#53626a', price: 0 },
    { id: 'fuji',      name: 'Fuji Khaki',      hex: '#aaa58a', price: 0 },
    { id: 'oxford',    name: 'Oxford Navy',     hex: '#2e4359', price: 0 },
    { id: 'olive',     name: 'Olive Drab',      hex: '#77744f', price: 0 },
    { id: 'santorini', name: 'Santorini Black', hex: '#232425', price: 0 },
    { id: 'coniston',  name: 'Coniston Green',  hex: '#45605a', price: 0 },
    { id: 'sedona',    name: 'Sedona Red',      hex: '#8a3427', price: 4500 },
    { id: 'oslo',      name: 'Oslo Blue',       hex: '#3e69b8', price: 4500 },
    { id: 'bronze',    name: 'Bronze Brown',    hex: '#5a3d28', price: 4500 },
    { id: 'ochre',     name: 'Moab Ochre',      hex: '#bd7425', price: 4500 },
    { id: 'ensenada',  name: 'Ensenada Blue',   hex: '#4f7c99', price: 4500 }
  ];

  const OPTIONS = {
    top: {
      matched: { label: 'Hard Top Matched', price: 0 },
      white:   { label: 'Hard Top White',   price: 1200, color: null },
      brown:   { label: 'Brown Soft Top',   price: 3800, color: '#5f4632' },
      black:   { label: 'Black Soft Top',   price: 3800, color: '#262626' }
    },
    wheels: {
      white: { label: 'White Wheels', price: 0, color: null },
      black: { label: 'Black Wheels', price: 0, color: '#2b2b2b' }
    },
    interior: {
      brown: { label: 'Brown Interior', price: 2400, color: null },
      black: { label: 'Black Interior', price: 0, color: '#3a3a3a' }
    }
  };

  const BASE_PRICE = 189500;
  const DEFAULT = { paint: 'oslo', top: 'white', wheels: 'white', interior: 'brown' };

  const paint = id => PAINTS.find(p => p.id === id) || PAINTS[0];

  function tint(el, color) {
    if (!el) return;
    if (color) { el.style.backgroundColor = color; el.style.opacity = 1; }
    else el.style.opacity = 0;
  }

  /** Recolour a stage element for the given build state. */
  function apply(root, s) {
    const p = paint(s.paint);
    const q = n => root.querySelector(`[data-layer="${n}"]`);
    tint(q('body'), p.hex);
    tint(q('top'), s.top === 'matched' ? p.hex : OPTIONS.top[s.top].color);
    tint(q('wheels'), OPTIONS.wheels[s.wheels].color);
    tint(q('interior'), OPTIONS.interior[s.interior].color);
  }

  const total = s => BASE_PRICE + paint(s.paint).price + OPTIONS.top[s.top].price + OPTIONS.wheels[s.wheels].price + OPTIONS.interior[s.interior].price;
  const describe = s => `${OPTIONS.top[s.top].label} · ${OPTIONS.wheels[s.wheels].label} · ${OPTIONS.interior[s.interior].label}`;

  global.LegendStage = { PAINTS, OPTIONS, BASE_PRICE, DEFAULT, paint, apply, total, describe };
})(window);
