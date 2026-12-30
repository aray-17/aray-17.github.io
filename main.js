// Underline the menu entry for the part of the landing page on screen.
function followSections() {
  const link = href => document.querySelector(`.site-nav li a[href="${href}"]`);
  const home = link('/');
  const parts = [['projects', '/projects/'], ['research', '/#research'], ['patents', '/#patents']]
    .map(([id, href]) => ({ id, el: document.getElementById(id), a: link(href) }));

  function update() {
    const max = document.documentElement.scrollHeight - innerHeight;
    const offset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const top = p => p.el.getBoundingClientRect().top;
    // A section just jumped to wins, even when the page is too short to bring it to the top.
    const jumped = parts.find(p => `#${p.id}` === location.hash);
    let now = null;
    if (jumped && Math.abs(scrollY - Math.min(max, scrollY + top(jumped) - offset)) < 4) now = jumped;
    else if (scrollY >= max - 2 && max > 0) now = parts.at(-1);
    else if (scrollY > 8) now = parts.findLast(p => top(p) < Math.min(innerHeight * 0.3, 240)) ?? null;

    for (const a of [home, ...parts.map(p => p.a)]) {
      if (a === (now?.a ?? home)) a.setAttribute('aria-current', now ? 'location' : 'page');
      else a.removeAttribute('aria-current');
    }
  }

  let queued = false;
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; update(); }); } };
  for (const e of ['scroll', 'resize', 'hashchange']) addEventListener(e, queue, { passive: true });
  update();
}

followSections();
