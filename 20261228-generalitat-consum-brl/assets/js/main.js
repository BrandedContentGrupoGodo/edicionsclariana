(() => {
  const root = document.getElementById("rc-supplement");
  if (!root) return;
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
    root.querySelectorAll(".rc-photo").forEach(photo => observer.observe(photo));
  }
  const button = root.querySelector(".rc-share-button"),
    status = root.querySelector(".rc-share-status"),
    fallback = root.querySelector(".rc-share-fallback"),
    input = root.querySelector("#rc-share-url"),
    es = document.documentElement.lang === "es";
  button.addEventListener("click", async () => {
    const url = new URL(
      document.querySelector("link[rel=canonical]")?.href || location.href,
    );
    url.hash = "";
    const data = {
      title: root.querySelector("h1").textContent.replace(/\s+/g, " ").trim(),
      url: url.href,
    };
    fallback.hidden = true;
    status.textContent = "";
    button.disabled = true;
    try {
      if (navigator.share) {
        try {
          await navigator.share(data);
          return;
        } catch (e) {
          if (e.name === "AbortError") return;
        }
      }
      try {
        await navigator.clipboard.writeText(data.url);
        status.textContent = es ? "Enlace copiado" : "Enllaç copiat";
      } catch {
        fallback.hidden = false;
        input.value = data.url;
        input.focus();
        input.select();
        status.textContent = es ? "Copia el enlace." : "Copia l’enllaç.";
      }
    } finally {
      button.disabled = false;
    }
  });
})();



document.querySelectorAll('.flip').forEach(card => {
  const back = card.querySelector('.back');
  const front = card.querySelector('.front');
  function turn(open) {
    card.setAttribute('aria-expanded', String(open));
    back.setAttribute('aria-hidden', String(!open));
    front.setAttribute('aria-hidden', String(open));
    card.setAttribute('aria-label', (open ? back : front).textContent);
  }
  card.addEventListener('click', () => turn(card.getAttribute('aria-expanded') !== 'true'));
  card.addEventListener('keydown', e => { if (e.key === 'Escape') turn(false); });
});
