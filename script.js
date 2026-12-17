const nav=document.querySelector('#nav');
const menu=document.querySelector('.menu-toggle');
menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open)});
nav.addEventListener('click',e=>{if(e.target.closest('a')){nav.classList.remove('open');menu.setAttribute('aria-expanded','false')}});
window.addEventListener('keydown',e=>{if(e.key==='Escape'){nav.classList.remove('open');menu.setAttribute('aria-expanded','false')}});
document.querySelectorAll('.compare-slider').forEach(input=>{input.addEventListener('input',()=>input.closest('.compare').style.setProperty('--position',input.value+'%'))});
const form=document.getElementById('quote-form');
const service=form.elements.namedItem('service');
document.querySelectorAll('.pick-service').forEach(link=>{link.addEventListener('click',()=>{service.value=link.dataset.service})});
form.addEventListener('submit',e=>{e.preventDefault();if(!form.reportValidity())return;const status=document.getElementById('form-status');status.textContent='Your '+service.value+' request is ready! This is a demo, so nothing has been sent or stored.';status.hidden=false;});
form.addEventListener('input',()=>{document.getElementById('form-status').hidden=true});

// Gentle scroll choreography. Content remains visible without JavaScript or
// when reduced motion is requested. Each group rises in a short sequential wave.
(() => {
  if (!('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const elements = [];
  const add = (el, delay = 0, distance = 54) => {
    if (!el) return;
    el.dataset.reveal = '';
    el.style.setProperty('--reveal-delay', delay + 'ms');
    if (distance !== 54) el.style.setProperty('--reveal-distance', distance + 'px');
    elements.push(el);
  };
  const stagger = (selector, gap = 135, start = 0, maxDelay = 400) => {
    document.querySelectorAll(selector).forEach((el, i) =>
      add(el, Math.min(maxDelay, start + gap * i)));
  };
  stagger('.hero-copy > h1, .hero-copy > p, .hero-copy > .button', 160, 60);
  add(document.querySelector('.hero-photo'), 230, 45);
  document.querySelectorAll('.section-heading').forEach(el => add(el, 0, 36));
  document.querySelectorAll('.service').forEach(row => {
    add(row.querySelector('.service-photo'), 50);
    add(row.querySelector('.service-copy'), 200);
  });
  add(document.querySelector('.about-heading'), 40);
  add(document.querySelector('.about-copy'), 180);
  stagger('.process-grid > li', 145, 65);
  stagger('.gallery-grid > .comparison', 145, 80);
  stagger('.pricing-grid > .price-card', 165, 75);
  add(document.querySelector('.recurring-price'), 80);
  stagger('.checklist-grid > article', 115, 55);
  add(document.querySelector('.checklist-extra'), 90);
  stagger('.why-grid > article', 135, 60);
  stagger('.testimonial-grid > figure', 150, 65);
  add(document.querySelector('.areas-copy'), 50);
  add(document.querySelector('.areas-region'), 185);
  stagger('.form-grid > label', 90, 55, 320);
  add(form.querySelector(':scope > label'), 180);
  add(form.querySelector('.form-actions'), 210, 30);
  stagger('.faq-list > details', 105, 40, 270);
  stagger('.final-cta h2, .final-cta p, .final-cta .button', 145, 40);
  stagger('.footer-inner > *', 100, 40, 260);

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-revealed');
      } else if (entry.boundingClientRect.top >= window.innerHeight) {
        // Re-arm elements only when they are wholly below the screen again.
        // Content above the screen stays in place during downward scrolling.
        entry.target.classList.remove('is-revealed');
      }
    }
  }, { rootMargin: '0px 0px -3% 0px', threshold: 0.08 });

  document.documentElement.classList.add('motion-ready');
  elements.forEach(el => observer.observe(el));
  document.addEventListener('focusin', e => {
    const reveal = e.target.closest('[data-reveal]');
    if (reveal) reveal.classList.add('is-revealed');
  });

  // Subtle image parallax (never applied to the interactive comparison sliders).
  const images = [...document.querySelectorAll('.hero-photo, .service-photo')];
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let scheduled = false;
  let lastScrollY = window.scrollY;
  function updateParallax() {
    scheduled = false;
    if (motionQuery.matches) return;
    const viewport = window.innerHeight;
    // The observer's shrunken root may exit before an element is fully
    // offscreen. Re-arm on upward scroll after it moves well below the screen.
    if (window.scrollY < lastScrollY) {
      for (const el of elements) {
        if (el.classList.contains('is-revealed') &&
            el.getBoundingClientRect().top > viewport + 24 &&
            !el.contains(document.activeElement)) el.classList.remove('is-revealed');
      }
    }
    lastScrollY = window.scrollY;
    for (const el of images) {
      const rect = el.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > viewport) continue;
      const progress = Math.max(-1, Math.min(1, (viewport / 2 - rect.top - rect.height / 2) / (viewport / 2 + rect.height / 2)));
      const travel = Math.min(window.innerWidth < 720 ? 7 : 15, rect.height * .025);
      el.style.setProperty('--parallax-y', (progress * travel).toFixed(2) + 'px');
    }
  }
  function scheduleParallax() {
    if (!scheduled) {
      scheduled = true;
      window.requestAnimationFrame(updateParallax);
    }
  }
  addEventListener('scroll', scheduleParallax, { passive: true });
  addEventListener('resize', scheduleParallax, { passive: true });
  scheduleParallax();
})();
