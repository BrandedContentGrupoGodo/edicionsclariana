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


document.querySelectorAll('.diagram').forEach(diagram => {
  diagram.addEventListener('click', event => {
    const target = event.target.closest('button');
    if (!target) return;
    diagram.querySelectorAll('button').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.point === target.dataset.point));
    });
  });
});
document.querySelectorAll('.road').forEach(road => {
  road.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true'));
    const count = road.querySelectorAll('[aria-pressed=true]').length;
    road.nextElementSibling.style.setProperty('--done', (count / road.children.length * 100) + '%');
  });
});
