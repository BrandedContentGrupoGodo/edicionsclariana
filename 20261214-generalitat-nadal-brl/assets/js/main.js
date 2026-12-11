if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
            if (entry.intersectionRatio >= 0.35) {
                entry.target.parentElement.classList.replace('nad-photo-pending', 'nad-photo-entered');
                observer.unobserve(entry.target);
            }
        }
    }, { threshold: 0.35, rootMargin: '0px 0px -8% 0px' });

    for (const heading of document.querySelectorAll('#nad-supplement .nad-photo > h2')) {
        heading.parentElement.classList.add('nad-photo-pending');
        observer.observe(heading);
    }
}

