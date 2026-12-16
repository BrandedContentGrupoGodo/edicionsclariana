(() => {
  const root = document.querySelector(".md-esport");
  if (!root) return;
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  root.querySelectorAll(".md-carousel").forEach((carousel) => {
    const slides = [...carousel.querySelectorAll(".md-slide")];
    let index = 0,
      paused = motion.matches,
      hovering = false,
      focused = false;
    carousel.addEventListener("mouseenter", () => {
      hovering = true;
    });
    carousel.addEventListener("mouseleave", () => {
      hovering = false;
    });
    carousel.addEventListener("focusin", () => {
      focused = true;
    });
    carousel.addEventListener("focusout", (e) => {
      focused = carousel.contains(e.relatedTarget);
    });
    motion.addEventListener("change", () => {
      paused = motion.matches;
    });
    setInterval(() => {
      if (paused || hovering || focused || document.hidden) return;
      slides[index].classList.remove("is-active");
      slides[index].setAttribute("aria-hidden", "true");
      index = (index + 1) % slides.length;
      slides[index].classList.add("is-active");
      slides[index].setAttribute("aria-hidden", "false");
    }, 4500);
  });
  if (!motion.matches && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove("md-pending");
            observer.unobserve(entry.target);
          }
        }),
      { threshold: 0.1 },
    );
    root.querySelectorAll(".md-from-left,.md-from-right").forEach((el) => {
      el.classList.add("md-reveal", "md-pending");
      observer.observe(el);
    });
  }
})();
