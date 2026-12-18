(() => {
  const root = document.getElementById("rc-supplement");
  if (!root) return;
  root.querySelectorAll(".rc-card").forEach((card) => {
    const toggle = open => {
      card.setAttribute("aria-expanded", String(open));
      card.querySelector(".rc-card-back").setAttribute("aria-hidden", String(!open));
    };
    card.addEventListener("click", () => toggle(card.getAttribute("aria-expanded") !== "true"));
    card.addEventListener("keydown", event => {
      if (event.key === "Escape") toggle(false);
    });
  });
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

