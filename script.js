const nav=document.querySelector('#nav');
const menu=document.querySelector('.menu-toggle');
menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open)});
nav.addEventListener('click',e=>{if(e.target.closest('a')){nav.classList.remove('open');menu.setAttribute('aria-expanded','false')}});
window.addEventListener('keydown',e=>{if(e.key==='Escape'){nav.classList.remove('open');menu.setAttribute('aria-expanded','false')}});
document.querySelectorAll('.compare-slider').forEach(input=>{input.addEventListener('input',()=>input.closest('.compare').style.setProperty('--position',input.value+'%'))});
const form=document.getElementById('quote-form');
const service=form.elements.namedItem('service');
const frequency=form.elements.namedItem('frequency');
const frequencyField=document.getElementById('frequency-field');
const status=document.getElementById('form-status');
const submitButton=form.querySelector('button[type="submit"]');
const demoNote=document.getElementById('quote-demo-note');
// Leave the endpoint empty in this portfolio preview. To enable real delivery,
// set data-endpoint on the form to the owner's verified Formspree URL.
const endpoint=form.dataset.endpoint.trim();
const connected=/^https:\/\/formspree\.io\/f\/[a-zA-Z0-9]+$/.test(endpoint);
let submitting=false;
submitButton.disabled=false;
if(connected){
  form.action=endpoint;
  demoNote.textContent='Portfolio demo — submissions are sent to the developer through Formspree. Please use test details, not sensitive personal information.';
}
function syncFrequency(){
  const recurring=service.value==='Recurring Care';
  frequencyField.hidden=!recurring;
  frequency.disabled=!recurring;
  frequency.required=recurring;
}
syncFrequency();
window.addEventListener('pageshow',syncFrequency);
service.addEventListener('change',syncFrequency);
document.querySelectorAll('.pick-service').forEach(link=>{
  link.addEventListener('click',()=>{
    service.value=link.dataset.service;
    syncFrequency();
  });
});
form.addEventListener('reset',()=>requestAnimationFrame(syncFrequency));
function showStatus(message,state){
  status.textContent=message;
  status.dataset.state=state;
  status.hidden=false;
}
form.addEventListener('input',()=>{
  if(!submitting)status.hidden=true;
});
form.addEventListener('submit',async event=>{
  event.preventDefault();
  syncFrequency();
  if(submitting||!form.reportValidity())return;
  submitting=true;
  submitButton.disabled=true;
  submitButton.textContent='Sending…';
  submitButton.setAttribute('aria-busy','true');
  showStatus(connected?'Sending your request…':'Checking your demo request…','loading');
  try{
    if(!connected){
      // Demonstrate the complete form interaction without transmitting data.
      await new Promise(resolve=>setTimeout(resolve,450));
      showStatus('Demo request validated successfully. No information was sent or stored.','success');
    }else{
      const response=await fetch(endpoint,{
        method:'POST',
        headers:{Accept:'application/json'},
        body:new FormData(form)
      });
      if(!response.ok){
        throw new Error('Submission failed ('+response.status+')');
      }
      showStatus('Thanks! Your request has been sent to the developer.','success');
      form.reset();
    }
  }catch(error){
    showStatus('We could not send your request. Please check your connection and try again. Your entries have been kept.','error');
  }finally{
    submitting=false;
    submitButton.disabled=false;
    submitButton.textContent='Send request';
    submitButton.removeAttribute('aria-busy');
  }
});

// Mobile-only quick quote: leave a reserved safe area at the bottom and hide
// the fixed action whenever the quote section enters the visible viewport.
(()=>{
  const bar=document.getElementById('mobile-quote-bar');
  const quote=document.getElementById('quote');
  const mobile=window.matchMedia('(max-width: 720px)');
  let queued=false;
  function update(){
    queued=false;
    const rect=quote.getBoundingClientRect();
    const viewportHeight=window.visualViewport?.height||window.innerHeight;
    const inView=rect.bottom>0&&rect.top<viewportHeight;
    const enabled=mobile.matches;
    document.documentElement.classList.toggle('has-mobile-quote',enabled);
    bar.hidden=!enabled||inView||quote.contains(document.activeElement);
  }
  function schedule(){
    if(!queued){queued=true;requestAnimationFrame(update);}
  }
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule,{passive:true});
  window.visualViewport?.addEventListener('resize',schedule,{passive:true});
  document.addEventListener('focusin',schedule);
  document.addEventListener('focusout',schedule);
  update();
})();

// Smooth FAQ expansion/collapse. Native details/summary semantics are retained;
// unsupported browsers and reduced-motion users get the normal instant toggle.
(() => {
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('.faq-list > details').forEach(details => {
    const summary = details.querySelector('summary');
    const answer = details.querySelector('.faq-answer');
    if (!summary || !answer || typeof answer.animate !== 'function') return;
    let animation = null;
    let opening = details.open;
    function finishMotion() {
      if (!animation) return;
      const previous = animation;
      animation = null;
      details.open = opening;
      previous.cancel();
      delete details.dataset.faqClosing;
    }
    summary.addEventListener('click', event => {
      if (motionQuery.matches) {
        finishMotion();
        return; // allow native details toggle
      }
      event.preventDefault();
      const startHeight = details.open ? answer.getBoundingClientRect().height : 0;
      const nextOpen = !(animation ? opening : details.open);
      if (animation) {
        const previous = animation;
        animation = null;
        previous.cancel();
      }
      opening = nextOpen;
      if (opening) {
        details.open = true;
        delete details.dataset.faqClosing;
      } else {
        details.dataset.faqClosing = '';
      }
      const endHeight = opening ? answer.scrollHeight : 0;
      const current = answer.animate(
        [{height: startHeight + 'px'}, {height: endHeight + 'px'}],
        {duration: 320, easing: 'cubic-bezier(.25,.8,.25,1)', fill: 'both'}
      );
      animation = current;
      current.onfinish = () => {
        if (animation === current) finishMotion();
      };
    });
    motionQuery.addEventListener?.('change', event => {
      if (event.matches) finishMotion();
    });
  });
})();

// Gentle scroll choreography. Content remains visible without JavaScript or
// when reduced motion is requested. Each group rises in a short sequential wave once.
(() => {
  if (!('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const elements = [];
  const add = (el, delay = 0, distance = 54) => {
    if (!el || el.closest('#quote, #faq, footer')) return;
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
  document.querySelectorAll('main > section:not(#quote):not(#faq) .section-heading').forEach(el => add(el, 0, 36));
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
  stagger('.testimonial-grid > figure', 150, 65);
  add(document.querySelector('.areas-copy'), 50);
  add(document.querySelector('.areas-region'), 185);
  stagger('.final-cta h2, .final-cta p, .final-cta .button', 145, 40);

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-revealed');
        observer.unobserve(entry.target);
      }
    }
  }, { rootMargin: '0px 0px -3% 0px', threshold: 0.08 });

  document.documentElement.classList.add('motion-ready');
  elements.forEach(el => observer.observe(el));
  document.addEventListener('focusin', e => {
    const reveal = e.target.closest('[data-reveal]');
    if (reveal) {
      reveal.classList.add('is-revealed');
      observer.unobserve(reveal);
    }
  });

  // Subtle image parallax (never applied to the interactive comparison sliders).
  const images = [...document.querySelectorAll('.hero-photo, .service-photo')];
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let scheduled = false;
  function updateParallax() {
    scheduled = false;
    if (motionQuery.matches) return;
    const viewport = window.innerHeight;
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
