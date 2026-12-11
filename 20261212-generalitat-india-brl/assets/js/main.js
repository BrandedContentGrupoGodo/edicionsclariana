const indSpanish = document.documentElement.lang === "es";
const indMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if ("IntersectionObserver" in window && !indMotion.matches) {
    const observer = new IntersectionObserver(
        (entries) => {
            for (const entry of entries) {
                if (entry.isIntersecting) {
                    entry.target.classList.replace("ind-waiting", "ind-visible");
                    observer.unobserve(entry.target);
                }
            }
        },
        { threshold: 0.1 },
    );

    for (const item of document.querySelectorAll("#ind-supplement [data-ind-reveal]")) {
        item.classList.add("ind-waiting");
        observer.observe(item);
    }
}

const indVideo = document.querySelector("#ind-supplement .ind-hero-video");
const indVideoControl = document.querySelector("#ind-supplement .ind-video-control");

if (indVideo && indVideoControl) {
    indVideoControl.hidden = false;
    const syncControl = () => {
        indVideoControl.textContent = indVideo.paused
            ? indSpanish
                ? "Reproduce el vídeo de portada"
                : "Reprodueix el vídeo de portada"
            : "Pausa el vídeo de portada";
    };
    const play = () => indVideo.play().catch(syncControl);

    indVideo.addEventListener("play", syncControl);
    indVideo.addEventListener("pause", syncControl);
    indVideoControl.addEventListener("click", () => {
        if (indVideo.paused) {
            play();
        } else {
            indVideo.pause();
        }
    });
    indMotion.addEventListener("change", (event) => {
        if (event.matches) indVideo.pause();
    });
    syncControl();
    if (!indMotion.matches) play();
}

const indMap = document.querySelector("#ind-supplement .ind-map");

if (indMap) {
    const status = indMap.querySelector(".ind-map-selection");
    const selection = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    selection.setAttribute("class", "ind-marker ind-marker--selected");
    selection.setAttribute("r", "5");
    selection.setAttribute("aria-hidden", "true");
    let active;

    for (const button of indMap.querySelectorAll(".ind-city")) {
        button.addEventListener("click", () => {
            active?.setAttribute("aria-pressed", "false");
            button.setAttribute("aria-pressed", "true");
            active = button;
            const marker = document.getElementById(button.getAttribute("aria-controls"));
            selection.setAttribute("cx", marker.getAttribute("cx"));
            selection.setAttribute("cy", marker.getAttribute("cy"));
            marker.parentNode.append(selection);
            status.textContent =
                marker.classList.contains("ind-marker--future")
                    ? "Futura oficina: " + button.textContent.trim()
                    : "Oficina seleccionada: " + button.textContent;
        });
    }
}

if (indMap) {
    const world = indMap.querySelector(".ind-world");
    const tooltip = document.createElement("span");
    tooltip.className = "ind-map-tooltip";
    tooltip.hidden = true;
    tooltip.setAttribute("aria-hidden", "true");
    indMap.append(tooltip);

    const hide = () => {
        tooltip.hidden = true;
    };

    for (const point of world.querySelectorAll(".ind-marker")) {
        const name = point.querySelector("title").textContent;
        point.setAttribute("tabindex", "0");
        point.setAttribute("aria-label", name);
        point.querySelector("title").remove();

        const show = () => {
            tooltip.textContent = name;
            tooltip.hidden = false;
            const map = indMap.getBoundingClientRect();
            const dot = point.getBoundingClientRect();
            const middle = dot.left + dot.width / 2 - map.left;
            tooltip.style.left =
                Math.max(6, Math.min(middle - tooltip.offsetWidth / 2, map.width - tooltip.offsetWidth - 6)) +
                "px";
            tooltip.style.top = dot.top - map.top - tooltip.offsetHeight - 8 + "px";
        };

        point.addEventListener("pointerenter", show);
        point.addEventListener("pointerleave", hide);
        point.addEventListener("focus", show);
        point.addEventListener("blur", hide);
        point.addEventListener("click", show);
    }

    document.addEventListener("pointerdown", (event) => {
        if (!world.contains(event.target) || !event.target.matches(".ind-marker")) hide();
    });
    world.addEventListener("keydown", (event) => {
        if (event.key === "Escape") hide();
    });
}

{
    const player = document.querySelector("#ind-supplement .ind-short-player");
    const fallback = document.querySelector("#ind-supplement .ind-short-fallback");

    if (player && fallback) {
        const cover = fallback.cloneNode(true);
        cover.className = "ind-short-cover";
        cover.hidden = false;
        cover.setAttribute("aria-label", fallback.textContent.trim());

        const poster = document.createElement("img");
        poster.src = "https://brandedcontentgrupogodo.github.io/edicionsclariana/20261212-generalitat-india-brl/assets/img/video-accio.png";
        poster.alt = "";
        poster.referrerPolicy = "no-referrer";

        const play = document.createElement("span");
        play.className = "ind-short-play";
        play.setAttribute("aria-hidden", "true");
        cover.replaceChildren(poster, play);
        player.replaceWith(cover);

        cover.addEventListener("click", (event) => {
            event.preventDefault();

            const url = new URL(player.src);
            url.searchParams.set("autoplay", "1");
            player.src = location.protocol === "file:"
                ? "https://brandedcontentgrupogodo.github.io/edicionsclariana/20261212-generalitat-india-brl/video-preview.html"
                : url.href;
            player.allow = "autoplay; " + player.allow;
            cover.replaceWith(player);
            player.focus();
        });
    }
}
