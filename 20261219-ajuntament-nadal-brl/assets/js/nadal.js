(() => {
    "use strict";

    const root = document.getElementById("suplement-nadal");
    if (!root) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let revealObserver = null;

    if (!motion.matches && "IntersectionObserver" in window) {
        revealObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.remove("is-pending");
                revealObserver.unobserve(entry.target);
            });
        }, { threshold: 0.06 });
        root.querySelectorAll(".reveal").forEach((element) => {
            if (element.parentElement.closest(".reveal")) return;
            element.classList.add("is-pending");
            revealObserver.observe(element);
        });
    }

    let opener = null;
    let previousOverflow = "";
    root.querySelectorAll("[data-dialog]").forEach((button) => {
        button.addEventListener("click", () => {
            const dialog = root.querySelector(`#${button.dataset.dialog}`);
            if (!dialog) return;
            opener = button;
            previousOverflow = document.body.style.overflow;
            dialog.showModal();
            document.body.style.overflow = "hidden";
        });
    });
    root.querySelectorAll("dialog").forEach((dialog) => {
        dialog.querySelector(".dialog-close").addEventListener("click", () => dialog.close());
        dialog.addEventListener("click", (event) => {
            const rect = dialog.getBoundingClientRect();
            if (event.target === dialog && (event.clientX < rect.left ||
                event.clientX > rect.right || event.clientY < rect.top ||
                event.clientY > rect.bottom)) dialog.close();
        });
        dialog.addEventListener("close", () => {
            document.body.style.overflow = previousOverflow;
            opener?.focus();
        });
    });

    root.querySelectorAll(".nadal-video").forEach((figure) => {
        const video = figure.querySelector("video");
        const button = figure.querySelector(".video-sound");
        const updateSound = () => {
            const audible = !video.muted && video.volume > 0;
            button.setAttribute("aria-pressed", String(audible));
            button.textContent = audible ? button.dataset.soundOff : button.dataset.soundOn;
        };
        button.addEventListener("click", () => {
            const enable = video.muted || video.volume === 0;
            video.muted = !enable;
            if (enable) {
                if (video.volume === 0) video.volume = 1;
                video.play().catch(() => {});
            }
            updateSound();
        });
        video.addEventListener("volumechange", updateSound);
        updateSound();
    });

    const carousel = root.querySelector(".lights-carousel");
    if (!carousel) return;
    const track = carousel.querySelector(".lights-carousel__track");
    const slides = [...track.children];
    const pause = carousel.querySelector(".carousel-pause");
    let userPaused = false;
    let index = 0;
    let timer = null;
    let pointerInside = false;
    let focusInside = false;
    let inView = false;

    const updateIndex = () => {
        index = Math.min(slides.length - 1, Math.max(0,
            Math.round(track.scrollLeft / track.clientWidth)));

    };
    const stop = () => {
        window.clearTimeout(timer);
        timer = null;
    };
    const schedule = () => {
        stop();
        if (userPaused || pointerInside || focusInside || !inView ||
            motion.matches || document.hidden) return;
        timer = window.setTimeout(() => go(index + 1), 3000);
    };
    const go = (next) => {
        index = (next + slides.length) % slides.length;
        track.scrollTo({
            left: index * track.clientWidth,
            behavior: motion.matches ? "instant" : "smooth",
        });
        schedule();
    };

    carousel.querySelector(".is-prev").addEventListener("click", () => go(index - 1));
    carousel.querySelector(".is-next").addEventListener("click", () => go(index + 1));
    pause.addEventListener("click", () => {
        userPaused = !userPaused;
        pause.setAttribute("aria-pressed", String(userPaused));
        pause.textContent = userPaused ? pause.dataset.labelResume : pause.dataset.labelPause;
        schedule();
    });
    track.addEventListener("scroll", updateIndex, { passive: true });
    track.addEventListener("pointerdown", stop, { passive: true });
    track.addEventListener("pointerup", schedule, { passive: true });
    track.addEventListener("pointercancel", schedule, { passive: true });
    track.addEventListener("keydown", (event) => {
        if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
        event.preventDefault();
        go(index + (event.key === "ArrowRight" ? 1 : -1));
    });
    carousel.addEventListener("mouseenter", () => { pointerInside = true; stop(); });
    carousel.addEventListener("mouseleave", () => { pointerInside = false; schedule(); });
    carousel.addEventListener("focusin", () => { focusInside = true; stop(); });
    carousel.addEventListener("focusout", (event) => {
        focusInside = carousel.contains(event.relatedTarget);
        schedule();
    });
    document.addEventListener("visibilitychange", schedule);
    window.addEventListener("resize", () => {
        track.scrollTo({ left: index * track.clientWidth, behavior: "instant" });
        schedule();
    }, { passive: true });

    if ("IntersectionObserver" in window) {
        const visibilityObserver = new IntersectionObserver(([entry]) => {
            inView = entry.isIntersecting;
            schedule();
        }, { threshold: 0.2 });
        visibilityObserver.observe(carousel);
    } else {
        inView = true;
        schedule();
    }
    motion.addEventListener("change", () => {
        if (motion.matches) {
            revealObserver?.disconnect();
            root.querySelectorAll(".is-pending").forEach((element) => {
                element.classList.remove("is-pending");
            });
        }
        schedule();
    });
    updateIndex();
})();
