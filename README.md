# Corvane Motor Co. — website

Front-end build of a premium website for a fictional builder of hand-made, reimagined classic 4x4s, with a working car configurator.

Developed by Maksym Martyniuk (MARTINM). UI design based on the "Legend Motor Co. (UX/UI)" concept by Brandon Marshall on Behance; the brand, logo and copy were changed for this portfolio build. Not affiliated with any real company.

**Live:** https://martinn25.github.io/corvane-motor-co/

**Stack:** HTML5, CSS3, vanilla JavaScript. No frameworks, no build step.

## Pages
- `index.html`: home. Hero, wordmark band, "What is a Corvane?", "We are not restoring…", circular-text section, craft triptych + engine specs, "Build your Corvane" teaser with live colour preview, image gallery, store, orange CTA, footer with newsletter.
- `configurator.html`: working configurator. 15 paints, 4 tops, wheels, interior, live price, shareable URL, saved build, "Inquire now" pre-fills the contact form.

## How the configurator works
The car is a studio render (`assets/img/config/base.jpg`). Paint, top, wheels and interior are recoloured live in the browser with CSS blend layers (`mix-blend-mode`) clipped by masks. The masks are embedded as data URIs in `css/masks.css`, so it also works when the site is opened straight from disk. Paints and options live in `js/car-stage.js`; any new colour is just a hex value.

## Features
- Preloader (logo stroke draw), line-by-line headline reveals, parallax, counters
- WebP images revealed only once decoded, so nothing pops in late
- Wordmark band: letters rise one by one, rules draw outward
- Circular text rotates with scroll; home teaser recolours the car and cycles colours
- Sticky header that hides on scroll down, scroll-spy navigation
- Full-screen mobile menu with newsletter
- Contact modal with validation, focus trap and success state
- Gallery lightbox with keyboard and swipe
- Responsive down to 320px; respects `prefers-reduced-motion`

## Run locally
```
python -m http.server 5500
```
Then open http://localhost:5500/.
