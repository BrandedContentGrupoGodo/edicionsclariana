(() => {
  const root = document.getElementById("ar-supplement");
  if (!root) return;
  const dialog = root.querySelector("dialog"),
    opener = root.querySelector(".ar-more"),
    close = root.querySelector(".ar-close");
  let previousOverflow = "";
  opener.addEventListener("click", () => {
    previousOverflow = document.documentElement.style.overflow;
    dialog.showModal();
    document.documentElement.style.overflow = "hidden";
    close.focus();
  });
  close.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) {
      const r = dialog.getBoundingClientRect();
      if (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      )
        dialog.close();
    }
  });
  dialog.addEventListener("close", () => {
    document.documentElement.style.overflow = previousOverflow;
    opener.focus();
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
  const button = root.querySelector(".ar-share-button"),
    status = root.querySelector(".ar-share-status"),
    fallback = root.querySelector(".ar-share-fallback"),
    input = root.querySelector("#ar-share-url"),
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
