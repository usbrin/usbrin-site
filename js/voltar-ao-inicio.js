'use strict';

const backToTop = document.querySelector('.back-to-top');
const syncBackToTop = () => {
  backToTop.hidden = window.scrollY < window.innerHeight;
};

window.addEventListener('scroll', syncBackToTop, { passive: true });
window.addEventListener('resize', syncBackToTop);
window.addEventListener('pageshow', syncBackToTop);
syncBackToTop();

backToTop.addEventListener('click', () => {
  document.querySelector('.brand').focus({ preventScroll: true });
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: 0, behavior: reducedMotion ? 'instant' : 'smooth' });
});
