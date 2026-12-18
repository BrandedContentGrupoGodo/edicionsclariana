const sharePageButtons = document.querySelectorAll("[data-share-page]");
const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;
const articleTitle =
  document.querySelector("[data-share-title]")?.dataset.shareTitle ||
  document.querySelector("h1")?.textContent.replace(/\s+/g, " ").trim() ||
  document.title;

function getShareUrl() {
  return window.location.href.split("#")[0];
}

function setShareFeedback(shareButton, message) {
  const status = shareButton.parentElement.querySelector("[data-share-status]");
  if (status) status.textContent = message;
  const original =
    shareButton.dataset.originalLabel ||
    shareButton.getAttribute("aria-label") ||
    "";
  shareButton.dataset.originalLabel = original;
  shareButton.setAttribute("aria-label", message);
  shareButton.title = message;
  window.setTimeout(() => {
    shareButton.setAttribute("aria-label", original);
    shareButton.title = original;
  }, 1800);
}

sharePageButtons.forEach((button) => {
  button.addEventListener("click", async () => {
    const url = getShareUrl();
    const manualLink = button.parentElement.querySelector("[data-share-url]");
    if (manualLink) manualLink.hidden = true;
    if (navigator.share) {
      try {
        await navigator.share({ title: articleTitle, url });
        return;
      } catch (error) {
        if (error?.name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setShareFeedback(button, button.dataset.copiedLabel || "Enlace copiado");
    } catch {
      setShareFeedback(button, "Selecciona y copia este enlace:");
      if (manualLink) {
        manualLink.value = url;
        manualLink.hidden = false;
        manualLink.focus();
        manualLink.select();
      }
    }
  });
});

const supplement = document.querySelector("#caixa-supplement");

supplement.querySelectorAll("[data-video]").forEach((link) => {
  link.addEventListener("click", (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    event.preventDefault();
    const player = document.createElement("iframe");
    const url = new URL(
      `https://www.youtube-nocookie.com/embed/${link.dataset.video}`,
    );
    url.searchParams.set("autoplay", "1");
    player.src = url.href;
    player.title = "Lupus: una enfermedad autoinmune con muchas caras";
    player.allow = "autoplay; encrypted-media; picture-in-picture; web-share";
    player.allowFullscreen = true;
    player.referrerPolicy = "strict-origin-when-cross-origin";
    const fallback = link.parentElement.querySelector(".video-fallback");
    link.replaceWith(player);
    fallback.hidden = false;
    player.focus();
  });
});

if (!reducedMotion && "IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -35px 0px", threshold: 0 },
  );

  supplement
    .querySelectorAll(".media-block, .event-context, .quotation")
    .forEach((element) => {
      element.classList.add("scroll-reveal");
      revealObserver.observe(element);
      element.addEventListener("focusin", () => {
        element.classList.add("is-visible");
        revealObserver.unobserve(element);
      });
    });

  const quoteObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        quoteObserver.unobserve(entry.target);
        const quote = entry.target;
        const characters = [...quote.querySelectorAll(".typewriter-char")];
        const started = performance.now();
        const duration = Math.min(3000, characters.length * 22);
        let shown = 0;
        function type(now) {
          const count = Math.min(
            characters.length,
            Math.floor(((now - started) / duration) * characters.length),
          );
          while (shown < count) characters[shown++].classList.add("is-typed");
          if (shown < characters.length) requestAnimationFrame(type);
        }
        requestAnimationFrame(type);
      });
    },
    { threshold: 0.3 },
  );

  supplement.querySelectorAll("[data-typewriter]").forEach((quote) => {
    const text = quote.textContent;
    quote.setAttribute("aria-label", text);
    const fragment = document.createDocumentFragment();
    for (const character of text) {
      const span = document.createElement("span");
      span.className = "typewriter-char";
      span.setAttribute("aria-hidden", "true");
      span.textContent = character;
      fragment.append(span);
    }
    quote.replaceChildren(fragment);
    quoteObserver.observe(quote);
  });
}
