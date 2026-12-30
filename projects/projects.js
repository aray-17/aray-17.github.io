// Screen recordings: play while on screen, with a visible pause button.
// Without this script the video keeps its native controls. With reduced
// motion requested, nothing starts until the visitor presses Play.
{
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  for (const video of document.querySelectorAll('.clip video')) {
    let wanted = !still.matches;   // what the visitor wants, not what the browser is doing
    let onScreen = false;
    const button = document.createElement('button');
    button.type = 'button';
    video.controls = false;
    video.after(button);

    const sync = () => {
      button.textContent = wanted ? 'Pause' : 'Play';
      button.setAttribute('aria-label', `${wanted ? 'Pause' : 'Play'} the recording`);
      if (wanted && onScreen) video.play().catch(e => {
        // Scrolling away aborts a pending play; only a refusal by the browser counts.
        if (e.name === 'NotAllowedError') { wanted = false; sync(); }
      });
      else video.pause();
    };
    button.addEventListener('click', () => { wanted = !wanted; sync(); });
    still.addEventListener('change', () => { if (still.matches) { wanted = false; sync(); } });
    new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; sync(); }, { threshold: 0.25 }).observe(video);
    sync();
  }
}
