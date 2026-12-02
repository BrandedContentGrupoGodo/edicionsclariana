const nadMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

for (const deck of document.querySelectorAll("#nad-supplement .nad-deck")) {
    const picker = deck.querySelector(".nad-picker");
    const choices = [...picker.querySelectorAll(".nad-choice")];
    const panels = choices.map(choice => document.getElementById(choice.getAttribute("aria-controls")));
    const playback = picker.querySelector(".nad-playback");
    let current = 0;
    let paused = false;
    let hovered = false;
    let onScreen = false;
    let timer;

    const show = (next, fade = true) => {
        current = next;

        for (const [index, panel] of panels.entries()) {
            const active = index === current;
            choices[index].setAttribute("aria-pressed", String(active));
            panel.setAttribute("aria-hidden", String(!active));
            panel.inert = !active;
        }

        if (fade && !nadMotion.matches) {
            panels[current].animate([{ opacity: 0 }, { opacity: 1 }], {
                duration: 450,
                easing: "ease-out"
            });
        }
    };

    const schedule = () => {
        clearTimeout(timer);
        playback.hidden = nadMotion.matches;
        playback.textContent = paused ? playback.dataset.play : playback.dataset.pause;

        if (!paused && !hovered && !document.hidden && onScreen && !nadMotion.matches) {
            timer = setTimeout(() => {
                show((current + 1) % panels.length);
                schedule();
            }, 10000);
        }
    };

    for (const [index, choice] of choices.entries()) {
        choice.addEventListener("click", () => {
            paused = true;
            if (index !== current) {
                show(index);
            }
            schedule();
        });
    }

    playback.addEventListener("click", () => {
        paused = !paused;
        schedule();
    });

    deck.addEventListener("focusin", (event) => {
        if (event.target !== playback) {
            paused = true;
            schedule();
        }
    });

    deck.addEventListener("pointerenter", (event) => {
        if (event.pointerType === "mouse") {
            hovered = true;
            schedule();
        }
    });

    deck.addEventListener("pointerleave", (event) => {
        if (event.pointerType === "mouse") {
            hovered = false;
            schedule();
        }
    });

    if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver(([entry]) => {
            onScreen = entry.isIntersecting;
            schedule();
        });
        observer.observe(deck);
    }

    nadMotion.addEventListener("change", schedule);
    document.addEventListener("visibilitychange", schedule);
    show(0, false);
    deck.classList.add("nad-deck--active");
    picker.hidden = false;
    schedule();
}

const nadRevealItems = document.querySelectorAll([
    "#nad-supplement .nad-intro .nad-paragraph",
    "#nad-supplement .nad-opening",
    "#nad-supplement .nad-section-title",
    "#nad-supplement .nad-picker",
    "#nad-supplement .nad-card[aria-hidden='false'] .nad-card-image",
    "#nad-supplement .nad-card[aria-hidden='false'] .nad-card-title",
    "#nad-supplement .nad-garden-image",
    "#nad-supplement .nad-garden-copy",
    "#nad-supplement .nad-hours"
].join(", "));

if ("IntersectionObserver" in window && !nadMotion.matches) {
    const revealObserver = new IntersectionObserver((entries) => {
        for (const entry of entries) {
            if (entry.isIntersecting) {
                entry.target.classList.replace("nad-reveal--pending", "nad-reveal--visible");
                revealObserver.unobserve(entry.target);
            }
        }
    }, { threshold: 0.1 });

    for (const item of nadRevealItems) {
        item.classList.add("nad-reveal--pending");
        revealObserver.observe(item);
    }

    nadMotion.addEventListener("change", (event) => {
        if (event.matches) {
            revealObserver.disconnect();

            for (const item of nadRevealItems) {
                item.classList.remove("nad-reveal--pending", "nad-reveal--visible");
            }
        }
    });
}
