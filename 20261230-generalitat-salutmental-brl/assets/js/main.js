(() => {
  const root = document.getElementById("sm-supplement");
  if (!root) return;
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) { entry.target.classList.remove("visible"); continue; }
        entry.target.classList.add("visible");
        if (!entry.target.classList.contains("sm-signs")) observer.unobserve(entry.target);

      }
    });
    root.querySelectorAll(".sm-photo, .sm-row, .sm-signs").forEach(photo => observer.observe(photo));
  }
  const button = root.querySelector(".sm-share-button"),
    status = root.querySelector(".sm-share-status"),
    fallback = root.querySelector(".sm-share-fallback"),
    input = root.querySelector("#sm-share-url"),
    es = root.closest("[lang]").lang === "es";
  button.addEventListener("click", async () => {
    const url = new URL(
      location.href,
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




