const year = document.querySelector("#year");
if (year) year.textContent = new Date().getFullYear();

const trackEvent = (name, data = {}) => {
  if (typeof window.umami?.track === "function") window.umami.track(name, data);
};

document.querySelectorAll("video[data-analytics-demo]").forEach((video) => {
  const project = video.dataset.analyticsDemo;
  video.addEventListener("play", () => trackEvent("demo-play", { project }), { once: true });
  video.addEventListener("ended", () => trackEvent("demo-complete", { project }), { once: true });
});

const filters = document.querySelector(".filters");
if (filters) {
  const groups = [...document.querySelectorAll(".year-group")];
  const years = ["All", ...groups.map(group => group.dataset.year)];
  for (const year of years) {
    const matches = groups.filter(group => year === "All" || group.dataset.year === year);
    const count = matches.reduce((sum, group) => sum + group.querySelectorAll(".paper").length, 0);
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = `${year} (${count})`;
    button.setAttribute("aria-pressed", String(year === "All"));
    button.addEventListener("click", () => {
      for (const option of filters.children) {
        option.setAttribute("aria-pressed", String(option === button));
      }
      for (const group of groups) group.hidden = !matches.includes(group);
    });
    filters.append(button);
  }
  filters.hidden = false;
}

const documentLightbox = document.querySelector("#document-lightbox");
const documentLightboxImage = document.querySelector("#document-lightbox-image");
const documentLightboxKind = document.querySelector("#document-lightbox-kind");
const documentLightboxTitle = document.querySelector("#document-lightbox-title");
const documentLightboxMeta = document.querySelector("#document-lightbox-meta");
const documentLightboxLink = document.querySelector("#document-lightbox-link");
const documentLightboxLinkLabel = document.querySelector("#document-lightbox-link-label");

const closeDocumentLightbox = () => {
  if (!documentLightbox) return;
  if (typeof documentLightbox.close === "function") documentLightbox.close();
  else documentLightbox.removeAttribute("open");
  document.body.classList.remove("lightbox-open");
};

if (documentLightbox && documentLightboxImage && documentLightboxKind && documentLightboxTitle && documentLightboxMeta && documentLightboxLink && documentLightboxLinkLabel) {
  document.querySelectorAll(".document-trigger").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const { documentSrc, documentKind, documentTitle, documentMeta, documentHref, documentLinkLabel } = trigger.dataset;
      documentLightboxImage.src = documentSrc;
      documentLightboxImage.alt = `${documentTitle} document preview`;
      documentLightboxKind.textContent = documentKind;
      documentLightboxTitle.textContent = documentTitle;
      documentLightboxMeta.textContent = documentMeta;
      if (documentHref) {
        documentLightboxLink.href = documentHref;
        documentLightboxLinkLabel.textContent = documentLinkLabel || "Open original PDF";
        documentLightboxLink.hidden = false;
      } else {
        documentLightboxLink.removeAttribute("href");
        documentLightboxLink.hidden = true;
      }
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
