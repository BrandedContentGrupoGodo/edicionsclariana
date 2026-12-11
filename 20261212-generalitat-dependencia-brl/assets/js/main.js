const depMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if ("IntersectionObserver" in window && !depMotion.matches) {
    const observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
            if (entry.isIntersecting) {
                entry.target.classList.replace("dep-awaiting", "dep-visible");
                observer.unobserve(entry.target);
            }
        }
    }, { threshold: 0.12 });

    for (const photo of document.querySelectorAll("#dep-supplement [data-dep-reveal]")) {
        photo.classList.add("dep-awaiting");
        observer.observe(photo);
    }
}
