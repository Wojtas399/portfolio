// Marks each revealed element (see "Scroll reveal" in global.css) with data-in the first time it
// scrolls into view. Elements that come into view together get --reveal-order, so they start one
// after another.
const maxOrder = 5;

const observer = new IntersectionObserver(
  (entries) => {
    entries
      .filter((entry) => entry.isIntersecting)
      .forEach(({ target }, order) => {
        if (!(target instanceof HTMLElement)) return;
        target.style.setProperty('--reveal-order', String(Math.min(order, maxOrder)));
        target.dataset.in = '';
        observer.unobserve(target);
      });
  },
  // Starts a little above the bottom edge, so the start of the animation is seen.
  { rootMargin: '0px 0px -40px 0px' },
);

document.querySelectorAll('[data-reveal], [data-reveal-stagger] > *').forEach((element) => observer.observe(element));
document.documentElement.dataset.revealReady = '';
