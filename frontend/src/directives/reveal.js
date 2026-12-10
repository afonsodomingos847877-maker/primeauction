const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('reveal-visible');
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
);

export const reveal = {
  mounted(el) {
    el.classList.add('reveal-init');
    observer.observe(el);
  },
  unmounted(el) {
    observer.unobserve(el);
  }
};
