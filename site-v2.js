const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('#site-nav');
menuButton?.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  nav.classList.toggle('is-open', open);
});
nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('is-open');
  menuButton?.setAttribute('aria-expanded', 'false');
  menuButton?.setAttribute('aria-label', 'Open navigation');
}));

document.querySelector('#year').textContent = new Date().getFullYear();

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const revealTargets = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !reduceMotion.matches) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealTargets.forEach(el => observer.observe(el));
} else {
  revealTargets.forEach(el => el.classList.add('is-visible'));
}

const motionButton = document.querySelector('#motion-toggle');
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
window.portfolioMotionPaused = false;
if (motionButton) {
  motionButton.hidden = motionPreference.matches;
  motionButton.addEventListener('click', () => {
    window.portfolioMotionPaused = !window.portfolioMotionPaused;
    motionButton.textContent = window.portfolioMotionPaused ? 'Resume motion' : 'Pause motion';
    window.dispatchEvent(new CustomEvent('portfolio-motion-change', { detail: { paused: window.portfolioMotionPaused } }));
  });
  motionPreference.addEventListener('change', event => {
    motionButton.hidden = event.matches;
    if (event.matches && !window.portfolioMotionPaused) {
      window.dispatchEvent(new CustomEvent('portfolio-motion-change', { detail: { paused: false } }));
    }
  });
}
