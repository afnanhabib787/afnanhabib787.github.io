document.documentElement.classList.add("js");

const header = document.querySelector(".site-header");
const navToggle = document.querySelector(".nav-toggle");
const navLinks = document.querySelector(".nav-links");
const year = document.querySelector("#year");

if (year) year.textContent = new Date().getFullYear();

const closeMenu = () => {
  if (!navToggle || !navLinks) return;
  navToggle.setAttribute("aria-expanded", "false");
  navLinks.classList.remove("open");
  document.body.classList.remove("menu-open");
};

if (navToggle && navLinks) {
  navToggle.addEventListener("click", () => {
    const willOpen = navToggle.getAttribute("aria-expanded") !== "true";
    navToggle.setAttribute("aria-expanded", String(willOpen));
    navLinks.classList.toggle("open", willOpen);
    document.body.classList.toggle("menu-open", willOpen);
  });
  navLinks.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
    const destination = new URL(link.href, window.location.href);
    const leavesCurrentPage = link.target !== "_blank"
      && destination.origin === window.location.origin
      && destination.pathname !== window.location.pathname;
    if (!leavesCurrentPage) window.requestAnimationFrame(closeMenu);
  }));
}

const updateScrollState = () => {
  const scrollRange = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollRange > 0 ? Math.min(window.scrollY / scrollRange, 1) : 0;
  document.documentElement.style.setProperty("--progress", progress.toFixed(4));
  if (header) header.classList.toggle("scrolled", window.scrollY > 20);
};

updateScrollState();
window.addEventListener("scroll", updateScrollState, { passive: true });
window.addEventListener("resize", updateScrollState, { passive: true });
window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMenu();
});

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const reveals = document.querySelectorAll(".reveal");

if (reducedMotion) {
  document.querySelectorAll("video[autoplay]").forEach((video) => {
    video.autoplay = false;
    video.pause();
  });
}

if (reducedMotion || !("IntersectionObserver" in window)) {
  reveals.forEach((element) => element.classList.add("in-view"));
} else {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("in-view");
      observer.unobserve(entry.target);
    });
  }, { rootMargin: "0px 0px -8%", threshold: 0.08 });
  reveals.forEach((element) => revealObserver.observe(element));
}

const trackEvent = (name, data = {}) => {
  if (typeof window.umami?.track === "function") window.umami.track(name, data);
};

document.querySelectorAll("video[data-analytics-demo]").forEach((video) => {
  const project = video.dataset.analyticsDemo;
  video.addEventListener("play", () => trackEvent("demo-play", { project }), { once: true });
  video.addEventListener("ended", () => trackEvent("demo-complete", { project }), { once: true });
});

const documentLightbox = document.querySelector("#document-lightbox");
const documentLightboxImage = document.querySelector("#document-lightbox-image");
const documentLightboxKind = document.querySelector("#document-lightbox-kind");
const documentLightboxTitle = document.querySelector("#document-lightbox-title");
const documentLightboxMeta = document.querySelector("#document-lightbox-meta");
const documentLightboxLink = document.querySelector("#document-lightbox-link");

const closeDocumentLightbox = () => {
  if (!documentLightbox) return;
  if (typeof documentLightbox.close === "function") documentLightbox.close();
  else documentLightbox.removeAttribute("open");
  document.body.classList.remove("lightbox-open");
};

if (documentLightbox && documentLightboxImage && documentLightboxKind && documentLightboxTitle && documentLightboxMeta && documentLightboxLink) {
  document.querySelectorAll(".document-trigger").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const { documentSrc, documentKind, documentTitle, documentMeta, documentHref } = trigger.dataset;
      documentLightboxImage.src = documentSrc;
      documentLightboxImage.alt = `${documentTitle} document preview`;
      documentLightboxKind.textContent = documentKind;
      documentLightboxTitle.textContent = documentTitle;
      documentLightboxMeta.textContent = documentMeta;
      documentLightboxLink.href = documentHref;
      document.body.classList.add("lightbox-open");
      if (typeof documentLightbox.showModal === "function") documentLightbox.showModal();
      else documentLightbox.setAttribute("open", "");
      trackEvent("document-preview", { type: documentKind, title: documentTitle });
    });
  });

  documentLightbox.querySelector("[data-lightbox-close]")?.addEventListener("click", closeDocumentLightbox);
  documentLightbox.addEventListener("click", (event) => {
    if (event.target === documentLightbox) closeDocumentLightbox();
  });
  documentLightbox.addEventListener("close", () => document.body.classList.remove("lightbox-open"));
}

const contactSection = document.querySelector("#contact");
if (contactSection && "IntersectionObserver" in window) {
  const contactObserver = new IntersectionObserver((entries, observer) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    trackEvent("contact-reached");
    observer.disconnect();
  }, { threshold: 0.45 });
  contactObserver.observe(contactSection);
}
