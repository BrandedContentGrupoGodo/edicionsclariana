(() => {
  const section = document.querySelector('#suplement-meridiana');
  const dialog = section.querySelector('dialog');
  const trigger = section.querySelector('.read-more');
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.addEventListener('click', (event) => {
    event.preventDefault();
    dialog.showModal();
  });
  dialog.addEventListener('close', () => trigger.focus());

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const carousel = section.querySelector('.carousel');
  const slides = carousel.querySelector('.slides');
  const controls = carousel.querySelector('.gallery-controls');
  const playback = controls.querySelector('.playback');
  const dots = Array.from(controls.querySelectorAll('[data-slide]'));
  const count = slides.children.length;
  let index = 0;
  let playing = !reducedMotion.matches;
  let visible = false;

  function setPlayback(next) {
    playing = next;
    playback.textContent = playing ? playback.dataset.pause : playback.dataset.play;
  }

  function move(step) {
    showSlide((index + step + count) % count);
  }

  function showSlide(nextIndex) {
    index = nextIndex;
    slides.scrollTo({
      left: index * slides.clientWidth,
      behavior: reducedMotion.matches ? 'instant' : 'smooth',
    });
  }

  controls.hidden = false;
  setPlayback(playing);
  controls.querySelectorAll('[data-step]').forEach((button) => {
    button.addEventListener('click', () => {
      setPlayback(false);
      move(Number(button.dataset.step));
    });
  });
  for (const dot of dots) {
    dot.addEventListener('click', () => {
      setPlayback(false);
      showSlide(Number(dot.dataset.slide));
    });
  }
  playback.addEventListener('click', () => setPlayback(!playing));
  slides.addEventListener('scroll', () => {
    index = Math.round(slides.scrollLeft / slides.clientWidth);
    dots.forEach((dot, dotIndex) => {
      if (dotIndex === index) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
  }, { passive: true });
  slides.addEventListener('pointerdown', () => setPlayback(false));
  slides.addEventListener('keydown', () => setPlayback(false));
  reducedMotion.addEventListener('change', () => setPlayback(!reducedMotion.matches));

  const galleryObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
  });
  galleryObserver.observe(carousel);
  setInterval(() => {
    if (playing && visible && !document.hidden && !dialog.open && !slides.matches(':hover, :focus-within')) move(1);
  }, 2800);

  const stats = section.querySelector('.stats');
  const statsObserver = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    statsObserver.disconnect();
    if (reducedMotion.matches) return;
    const counters = Array.from(stats.querySelectorAll('[data-count]'), (element) => {
      const label = element.dataset.count;
      const decimals = label.includes(',') ? 2 : 0;
      const total = Number(label.replaceAll('.', '').replace(',', '.'));
      const formatter = new Intl.NumberFormat(document.documentElement.lang === 'ca' ? 'ca-ES' : 'es-ES', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      });
      return { element, label, total, formatter };
    });
    let started;
    function animate(time) {
      started ??= time;
      const progress = Math.min(1, (time - started) / 850);
      for (const { element, label, total, formatter } of counters) {
        element.textContent = progress === 1 ? label : formatter.format(total * (1 - (1 - progress) ** 3));
      }
      if (progress < 1) requestAnimationFrame(animate);
    }
    requestAnimationFrame(animate);
  }, { threshold: .35 });
  statsObserver.observe(stats);
})();
