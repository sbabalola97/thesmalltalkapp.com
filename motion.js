// The color cards on phones (owner, 5 December 2026: "arent the colors supposed to be animated? they're not on
// mobile"). With a mouse they lift on hover (site.css). A phone has no hover, so the cards lift one after another
// each time they come into view, and a tap lifts the card tapped. The motion itself is in site.css, inside
// (hover: none) and prefers-reduced-motion: no-preference, so nothing moves for anyone who asked for less motion.
(function () {
  'use strict';
  var grid = document.querySelector('.swatches');
  if (!grid || !window.matchMedia || !window.matchMedia('(hover: none)').matches) return;

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        // Half in view starts the wave; fully out of view resets it, so it plays again on the way back.
        if (e.isIntersecting && e.intersectionRatio >= 0.5) grid.classList.add('wave');
        else if (!e.isIntersecting) grid.classList.remove('wave');
      });
    }, { threshold: [0, 0.5] }).observe(grid);
  }

  grid.addEventListener('click', function (e) {
    var card = e.target.closest ? e.target.closest('.sw') : null;
    if (!card) return;
    card.classList.add('up');
    clearTimeout(card._down);
    card._down = setTimeout(function () { card.classList.remove('up'); }, 320);
  });
})();
