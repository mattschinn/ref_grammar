// Plays a word's recording: any element with data-hear="<url>" (the dictionary page's
// buttons, written by scripts/build-content.mjs). One plays at a time.
(function () {
  if (typeof document === 'undefined') return;
  let playing = null;
  document.addEventListener('click', (e) => {
    const b = e.target.closest ? e.target.closest('[data-hear]') : null;
    if (!b) return;
    if (playing) playing.pause();
    playing = new Audio(b.dataset.hear);
    playing.play().catch((err) => console.warn('recording did not play:', b.dataset.hear, err.message));
  });
})();
