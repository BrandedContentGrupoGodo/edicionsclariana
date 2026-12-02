const lotStatValues = document.querySelectorAll("#lot-supplement .lot-stat-value");
const lotReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (lotStatValues.length && "IntersectionObserver" in window && !lotReducedMotion.matches) {
    const observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
            if (!entry.isIntersecting) {
                continue;
            }

            const number = entry.target;
            observer.unobserve(number);
            const final = number.dataset.lotFinal;
            const decimals = final.split(",")[1]?.length ?? 0;
            const target = Number(final.replaceAll(".", "").replace(",", "."));
            const formatter = new Intl.NumberFormat("ca", {
                minimumFractionDigits: decimals,
                maximumFractionDigits: decimals
            });
            let start;

            const animate = (now) => {
                start ??= now;
                const progress = Math.min((now - start) / 1300, 1);

                if (progress === 1 || lotReducedMotion.matches) {
                    number.textContent = final;
                    return;
                }

                number.textContent = formatter.format(target * (1 - (1 - progress) ** 3));
                requestAnimationFrame(animate);
            };

            requestAnimationFrame(animate);
        }
    }, { threshold: 0.35 });

    for (const number of lotStatValues) {
        const final = number.textContent;
        const visible = document.createElement("span");
        visible.dataset.lotFinal = final;
        visible.setAttribute("aria-hidden", "true");
        visible.textContent = final.includes(",") ? "0,00" : "0";
        const accessible = document.createElement("span");
        accessible.className = "lot-stat-accessible";
        accessible.textContent = final;
        number.replaceChildren(visible, accessible);
        observer.observe(visible);
    }

    lotReducedMotion.addEventListener("change", (event) => {
        if (event.matches) {
            observer.disconnect();

            for (const number of lotStatValues) {
                const visible = number.firstElementChild;
                visible.textContent = visible.dataset.lotFinal;
            }
        }
    });
}

const lotArticlePhotos = document.querySelectorAll("#lot-supplement .lot-figure .lot-photo");

if ("IntersectionObserver" in window && !lotReducedMotion.matches) {
    const observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
            if (entry.isIntersecting) {
                entry.target.classList.remove("lot-photo--awaiting");
                observer.unobserve(entry.target);
            }
        }
    }, { threshold: 0.15 });

    for (const photo of lotArticlePhotos) {
        photo.classList.add("lot-photo--awaiting");
        observer.observe(photo);
    }
}

const lotPeopleGallery = document.querySelector("#lot-supplement .lot-people-gallery");

if (lotPeopleGallery) {
    const slides = [...lotPeopleGallery.querySelectorAll(".lot-people-slide")];
    const controls = lotPeopleGallery.querySelector(".lot-people-controls");
    const status = lotPeopleGallery.querySelector(".lot-people-status");
    let current = 0;

    let timer;
    let inView = false;

    const move = (step, announce = true) => {
        slides[current].removeAttribute("data-lot-current");
        slides[current].setAttribute("aria-hidden", "true");
        current = (current + step + slides.length) % slides.length;
        slides[current].setAttribute("data-lot-current", "");
        slides[current].removeAttribute("aria-hidden");
        if (announce) {
            status.textContent = slides[current].querySelector(".lot-people-caption").textContent;
        }
    };

    for (const button of controls.querySelectorAll("[data-lot-step]")) {
        button.addEventListener("click", () => move(Number(button.dataset.lotStep)));
    }

    lotPeopleGallery.addEventListener("keydown", (event) => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            move(event.key === "ArrowLeft" ? -1 : 1);
        }
    });

    const updatePlayback = () => {
        window.clearInterval(timer);

        if (inView && !document.hidden && !lotReducedMotion.matches && !lotPeopleGallery.matches(":hover, :focus-within")) {
            timer = window.setInterval(() => move(1, false), 3000);
        }
    };

    if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver(([entry]) => {
            inView = entry.isIntersecting;
            updatePlayback();
        });
        observer.observe(lotPeopleGallery);
    }

    lotPeopleGallery.addEventListener("pointerenter", updatePlayback);
    lotPeopleGallery.addEventListener("pointerleave", updatePlayback);
    lotPeopleGallery.addEventListener("focusin", updatePlayback);
    lotPeopleGallery.addEventListener("focusout", () => requestAnimationFrame(updatePlayback));
    lotReducedMotion.addEventListener("change", updatePlayback);
    document.addEventListener("visibilitychange", updatePlayback);
    controls.hidden = false;
}
