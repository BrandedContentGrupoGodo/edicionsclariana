(() => {
  const root = document.getElementById("rc-supplement");
  if (!root) return;
  root.querySelectorAll(".rc-card").forEach((card) => {
    let pinned = false;
    const flip = (open) => {
      card.setAttribute("aria-expanded", String(open));
      card
        .querySelector(".rc-card-back")
        .setAttribute("aria-hidden", String(!open));
      card
        .querySelector(".rc-card-front")
        .setAttribute("aria-hidden", String(open));
    };
    card.addEventListener("click", () => {
      pinned = !pinned;
      flip(pinned);
    });
    card.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "mouse") flip(true);
    });
    card.addEventListener("pointerleave", (e) => {
      if (e.pointerType === "mouse" && !pinned) flip(false);
    });
    card.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        pinned = false;
        flip(false);
      }
    });
  });
  if ("IntersectionObserver" in window) {
    const obs = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            obs.unobserve(e.target);
          }
        }),
      { threshold: 0.12 },
    );
    root.querySelectorAll("[data-reveal]").forEach((el) => obs.observe(el));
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
