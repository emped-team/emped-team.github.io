// BioForge HQ · shared behaviour (classic script, works from file:// too).
// Pages are fully readable without it: every tab panel is in the HTML.
{
  document.documentElement.classList.add('js');

  // Before / 원리 / After tabs inside each exhibit card. Instant switch, arrow keys move between tabs.
  for (const card of document.querySelectorAll('.exhibit')) {
    const tabs = [...card.querySelectorAll('[role="tab"]')];
    const select = (tab, focus) => {
      for (const t of tabs) {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      }
      card.dataset.tab = tab.dataset.tab; // drives the data plate and the schematic in CSS
      if (focus) tab.focus();
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(tab));
      tab.addEventListener('keydown', (e) => {
        const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (!step) return;
        e.preventDefault();
        select(tabs[(i + step + tabs.length) % tabs.length], true);
      });
    });
    if (tabs.length) select(tabs[0]);
  }

  // 16:9 pipeline demos: tap to play with sound, one at a time, paused when scrolled away.
  const offscreen = 'IntersectionObserver' in window
    ? new IntersectionObserver((entries) => {
        for (const en of entries) if (!en.isIntersecting) en.target.pause();
      }, { threshold: 0.2 })
    : null;

  for (const short of document.querySelectorAll('.short[data-video]')) {
    const video = short.querySelector('video');
    const button = short.querySelector('.short__play');
    button.addEventListener('click', () => {
      video.muted = false;
      if (video.paused) {
        video.play().catch((err) => {
          if (!err || err.name !== 'AbortError') short.classList.add('is-error');
        });
      } else {
        video.pause();
      }
    });
    video.addEventListener('play', () => {
      for (const other of document.querySelectorAll('video')) if (other !== video) other.pause();
      short.classList.add('is-playing');
      if (short.hasAttribute('data-controls')) video.controls = true; // narrated reel: native seek + volume
    });
    video.addEventListener('pause', () => short.classList.remove('is-playing'));
    video.addEventListener('error', () => short.classList.add('is-error'));
    if (offscreen) offscreen.observe(video);
  }
}
