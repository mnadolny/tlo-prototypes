// Shows the compact .sticky header once the [data-mast] masthead leaves the viewport.
(function () {
  const bar = document.querySelector('.sticky');
  const mast = document.querySelector('[data-mast]');
  if (!bar || !mast) return;
  new IntersectionObserver(([e]) => {
    const on = !e.isIntersecting && e.boundingClientRect.top < 0;
    bar.classList.toggle('on', on);
    bar.inert = !on;
  }).observe(mast);
})();
