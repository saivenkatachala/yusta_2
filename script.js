/*
  YUSTA MAKEOVER — configuration
  Paste your deployed Google Apps Script Web App URL below.
*/
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwRLLaJK5fnL1_Ug9o0_Kj0oP7ZABbSmTolJhIBFdzi6YlFIY5JQCDuFu_txcMM57Vk/exec";

/* ---------------- NAVIGATION ---------------- */
const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");
menuToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.textContent = isOpen ? "×" : "☰";
});
mainNav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  mainNav.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.textContent = "☰";
}));

/* ---------------- FOOTER YEAR & MIN DATE ---------------- */
document.getElementById("year").textContent = new Date().getFullYear();
const dateInput = document.getElementById("bookingDate");
const today = new Date();
const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().split("T")[0];
dateInput.min = localToday;

/* ---------------- SERVICE CATEGORY FILTERS ---------------- */
const filterPills = document.querySelectorAll(".filter-pill");
const serviceCards = document.querySelectorAll(".service-card");

filterPills.forEach(pill => {
  pill.addEventListener("click", () => {
    filterPills.forEach(p => {
      p.classList.remove("active");
      p.setAttribute("aria-selected", "false");
    });
    pill.classList.add("active");
    pill.setAttribute("aria-selected", "true");

    const filter = pill.dataset.filter;
    serviceCards.forEach(card => {
      const categories = (card.dataset.category || "").split(" ");
      const shouldShow = filter === "all" || categories.includes(filter);
      card.classList.toggle("is-hidden", !shouldShow);
    });
  });
});

/* ---------------- SERVICE SELECTION, TOAST & FLOATING COUNTER ---------------- */
const serviceCheckboxes = [...document.querySelectorAll('input[name="services"]')];
const chooseButtons = [...document.querySelectorAll(".choose-service")];
const selectedCount = document.getElementById("selectedCount");
const bookingToast = document.getElementById("bookingToast");
const toastText = document.getElementById("toastText");
const toastAction = document.getElementById("toastAction");
const floatingCounter = document.getElementById("floatingCounter");
const counterBadge = document.getElementById("counterBadge");
let toastTimer = null;

function syncServiceUI() {
  const checkedValues = serviceCheckboxes.filter(cb => cb.checked).map(cb => cb.value);

  chooseButtons.forEach(btn => {
    const isAdded = checkedValues.includes(btn.dataset.service);
    btn.classList.toggle("is-added", isAdded);
    btn.querySelector("span").textContent = isAdded ? "Added to booking ✓" : "Add to booking";
    btn.querySelector("b").textContent = isAdded ? "✓" : "↗";
  });

  const count = checkedValues.length;
  if (selectedCount) selectedCount.textContent = `${count} selected`;
  counterBadge.textContent = count;
  floatingCounter.hidden = count === 0;
  toastAction.textContent = count > 0 ? `View Booking (${count}) ↗` : "Book Now ↗";
}

function showToast(message) {
  toastText.textContent = message;
  bookingToast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    bookingToast.classList.remove("show");
  }, 3400);
}

chooseButtons.forEach(button => {
  button.addEventListener("click", () => {
    const service = button.dataset.service;
    const checkbox = serviceCheckboxes.find(input => input.value === service);
    if (!checkbox) return;

    checkbox.checked = !checkbox.checked;
    syncServiceUI();
    showToast(checkbox.checked ? `${service} added ✓` : `${service} removed`);
  });
});

serviceCheckboxes.forEach(cb => cb.addEventListener("change", syncServiceUI));
syncServiceUI();

/* ---------------- CURATED PACKAGES PRE-FILL ---------------- */
const bookingNotes = document.getElementById("bookingNotes");
document.querySelectorAll(".pkg-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    const pkgName = btn.dataset.package;
    const pkgServices = (btn.dataset.services || "").split(",").map(s => s.trim());

    serviceCheckboxes.forEach(cb => {
      if (pkgServices.includes(cb.value)) cb.checked = true;
    });
    if (bookingNotes && !bookingNotes.value.includes(pkgName)) {
      bookingNotes.value = `Interested in: ${pkgName}${bookingNotes.value ? " | " + bookingNotes.value : ""}`;
    }
    syncServiceUI();
    showToast(`${pkgName} selected ✓`);
    document.getElementById("booking").scrollIntoView({ behavior: "smooth" });
  });
});

/* ---------------- SIGNATURE LOOKS IMAGE SLIDER ---------------- */
const showcaseSlider = document.getElementById("showcaseSlider");
const showcaseTrack = document.getElementById("showcaseTrack");
const showcaseSlides = [...document.querySelectorAll(".showcase-slide")];
const showcaseDotsWrap = document.getElementById("showcaseDots");
const showcasePrev = document.getElementById("showcasePrev");
const showcaseNext = document.getElementById("showcaseNext");
let showcaseIndex = 0;
let showcaseTimer = null;

function renderShowcaseDots() {
  if (!showcaseDotsWrap) return;
  showcaseDotsWrap.innerHTML = "";
  showcaseSlides.forEach((_, idx) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = `showcase-dot${idx === showcaseIndex ? " active" : ""}`;
    dot.setAttribute("aria-label", `Go to slide ${idx + 1}`);
    dot.addEventListener("click", () => {
      goToShowcase(idx);
      startShowcaseAuto();
    });
    showcaseDotsWrap.appendChild(dot);
  });
}

function goToShowcase(index) {
  showcaseIndex = (index + showcaseSlides.length) % showcaseSlides.length;
  showcaseTrack.style.transform = `translateX(-${showcaseIndex * 100}%)`;
  showcaseSlides.forEach((slide, idx) => slide.classList.toggle("active", idx === showcaseIndex));
  if (showcaseDotsWrap) {
    [...showcaseDotsWrap.children].forEach((dot, idx) => {
      dot.classList.toggle("active", idx === showcaseIndex);
    });
  }
}

function startShowcaseAuto() {
  clearInterval(showcaseTimer);
  showcaseTimer = setInterval(() => goToShowcase(showcaseIndex + 1), 4500);
}

if (showcaseSlider && showcaseSlides.length) {
  renderShowcaseDots();
  showcasePrev.addEventListener("click", () => {
    goToShowcase(showcaseIndex - 1);
    startShowcaseAuto();
  });
  showcaseNext.addEventListener("click", () => {
    goToShowcase(showcaseIndex + 1);
    startShowcaseAuto();
  });
  showcaseSlider.addEventListener("mouseenter", () => clearInterval(showcaseTimer));
  showcaseSlider.addEventListener("mouseleave", startShowcaseAuto);

  let touchStartX = 0;
  showcaseSlider.addEventListener("touchstart", e => {
    touchStartX = e.changedTouches[0].clientX;
    clearInterval(showcaseTimer);
  }, { passive: true });
  showcaseSlider.addEventListener("touchend", e => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      goToShowcase(diff > 0 ? showcaseIndex + 1 : showcaseIndex - 1);
    }
    startShowcaseAuto();
  }, { passive: true });

  startShowcaseAuto();
}

/* ---------------- BEFORE & AFTER SLIDER ---------------- */
const baRange = document.getElementById("baRange");
const baBeforeWrap = document.getElementById("baBeforeWrap");
const baHandle = document.getElementById("baHandle");

function updateBeforeAfter(value) {
  if (!baBeforeWrap || !baHandle) return;
  baBeforeWrap.style.clipPath = `inset(0 ${100 - value}% 0 0)`;
  baHandle.style.left = `${value}%`;
}
if (baRange) {
  baRange.addEventListener("input", e => updateBeforeAfter(Number(e.target.value)));
  updateBeforeAfter(Number(baRange.value));
}

/* ---------------- GALLERY GLOWING CURSOR + LIGHTBOX ---------------- */
const galleryItems = [...document.querySelectorAll(".gallery-item")];
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxCaption = document.getElementById("lightboxCaption");
const lightboxClose = document.getElementById("lightboxClose");
const lightboxPrev = document.getElementById("lightboxPrev");
const lightboxNext = document.getElementById("lightboxNext");
let currentLightboxIndex = 0;

function openLightbox(index) {
  currentLightboxIndex = (index + galleryItems.length) % galleryItems.length;
  const item = galleryItems[currentLightboxIndex];
  const img = item.querySelector("img");
  lightboxImg.src = img.src;
  lightboxImg.alt = img.alt;
  lightboxCaption.textContent = item.dataset.caption || img.alt;
  lightbox.hidden = false;
  document.body.style.overflow = "hidden";
}

function closeLightbox() {
  lightbox.hidden = true;
  document.body.style.overflow = "";
}

galleryItems.forEach((item, index) => {
  item.addEventListener("mousemove", e => {
    const rect = item.getBoundingClientRect();
    item.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
    item.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
  });
  item.addEventListener("click", () => openLightbox(index));
});

lightboxClose.addEventListener("click", closeLightbox);
lightboxPrev.addEventListener("click", () => openLightbox(currentLightboxIndex - 1));
lightboxNext.addEventListener("click", () => openLightbox(currentLightboxIndex + 1));
lightbox.addEventListener("click", e => {
  if (e.target === lightbox) closeLightbox();
});
document.addEventListener("keydown", e => {
  if (lightbox.hidden) return;
  if (e.key === "Escape") closeLightbox();
  if (e.key === "ArrowLeft") openLightbox(currentLightboxIndex - 1);
  if (e.key === "ArrowRight") openLightbox(currentLightboxIndex + 1);
});

/* ---------------- TESTIMONIALS CAROUSEL ---------------- */
const testimonialTrack = document.getElementById("testimonialTrack");
const testimonialCards = [...document.querySelectorAll(".testimonial-card")];
const testimonialDotsWrap = document.getElementById("testimonialDots");
const prevTestimonial = document.getElementById("prevTestimonial");
const nextTestimonial = document.getElementById("nextTestimonial");
let activeSlide = 0;
let autoSlideTimer = null;

function getSlidesPerView() {
  return window.innerWidth <= 800 ? 1 : 2;
}

function getMaxSlide() {
  return Math.max(0, testimonialCards.length - getSlidesPerView());
}

function renderDots() {
  const maxSlide = getMaxSlide();
  testimonialDotsWrap.innerHTML = "";
  for (let i = 0; i <= maxSlide; i++) {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = `carousel-dot${i === activeSlide ? " active" : ""}`;
    dot.setAttribute("aria-label", `Go to review ${i + 1}`);
    dot.addEventListener("click", () => {
      goToSlide(i);
      resetAutoSlide();
    });
    testimonialDotsWrap.appendChild(dot);
  }
}

function goToSlide(index) {
  const maxSlide = getMaxSlide();
  activeSlide = index > maxSlide ? 0 : index < 0 ? maxSlide : index;
  const cardWidth = testimonialCards[0].getBoundingClientRect().width;
  const gap = 22;
  testimonialTrack.style.transform = `translateX(-${activeSlide * (cardWidth + gap)}px)`;
  [...testimonialDotsWrap.children].forEach((dot, i) => {
    dot.classList.toggle("active", i === activeSlide);
  });
}

function resetAutoSlide() {
  clearInterval(autoSlideTimer);
  autoSlideTimer = setInterval(() => goToSlide(activeSlide + 1), 5500);
}

if (testimonialTrack && testimonialCards.length) {
  renderDots();
  prevTestimonial.addEventListener("click", () => {
    goToSlide(activeSlide - 1);
    resetAutoSlide();
  });
  nextTestimonial.addEventListener("click", () => {
    goToSlide(activeSlide + 1);
    resetAutoSlide();
  });
  window.addEventListener("resize", () => {
    renderDots();
    goToSlide(Math.min(activeSlide, getMaxSlide()));
  });
  resetAutoSlide();
}

/* ---------------- FAQ ACCORDION ---------------- */
document.querySelectorAll(".faq-q").forEach(button => {
  button.addEventListener("click", () => {
    const item = button.closest(".faq-item");
    const isOpen = item.classList.contains("open");
    document.querySelectorAll(".faq-item").forEach(el => {
      el.classList.remove("open");
      el.querySelector(".faq-q").setAttribute("aria-expanded", "false");
      el.querySelector(".faq-q b").textContent = "+";
    });
    if (!isOpen) {
      item.classList.add("open");
      button.setAttribute("aria-expanded", "true");
      button.querySelector("b").textContent = "−";
    }
  });
});

/* ---------------- GOOGLE SHEETS + EMAIL BOOKING + MAKEUP KIT LOADER ---------------- */
document.getElementById("bookingForm").addEventListener("submit", async event => {
  event.preventDefault();
  const form = event.currentTarget;
  const submitBtn = document.getElementById("submitBtn");
  const btnLabel = submitBtn.querySelector(".btn-label");
  const btnIcon = submitBtn.querySelector(".btn-icon");
  const makeupLoader = document.getElementById("makeupLoader");
  const loaderTitle = document.getElementById("loaderTitle");
  const loaderSub = document.getElementById("loaderSub");
  const data = new FormData(form);
  const services = data.getAll("services");
  const message = document.getElementById("formMessage");

  if (!services.length) {
    message.textContent = "Please select at least one service.";
    document.getElementById("serviceOptions").scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }

  if (!GOOGLE_SCRIPT_URL || GOOGLE_SCRIPT_URL.includes("YOUR_GOOGLE_APPS_SCRIPT")) {
    message.textContent = "Please add your Google Apps Script Web App URL in script.js.";
    return;
  }

  const bookingId = "YM-" + Date.now().toString().slice(-6);
  const payload = {
    bookingId,
    name: data.get("name"),
    phone: data.get("phone"),
    location: data.get("location"),
    date: data.get("date"),
    time: data.get("time"),
    services: services.join(", "),
    notes: data.get("notes") || "None"
  };

  submitBtn.disabled = true;
  submitBtn.classList.add("is-loading");
  if (btnLabel) btnLabel.textContent = "Submitting...";
  if (btnIcon) btnIcon.textContent = "✦";
  if (makeupLoader) makeupLoader.hidden = false;
  message.textContent = "";

  try {
    await fetch(GOOGLE_SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    });

    if (loaderTitle) loaderTitle.textContent = `Booking Confirmed! (${bookingId})`;
    if (loaderSub) loaderSub.textContent = "Thank you! We will contact you shortly.";

    form.reset();
    syncServiceUI();

    setTimeout(() => {
      window.location.reload();
    }, 1800);
  } catch (err) {
    console.error("Booking submission error:", err);
    if (makeupLoader) makeupLoader.hidden = true;
    submitBtn.disabled = false;
    submitBtn.classList.remove("is-loading");
    if (btnLabel) btnLabel.textContent = "Confirm & Book Appointment";
    if (btnIcon) btnIcon.textContent = "↗";
    message.textContent = "Something went wrong. Please try again.";
  }
});

/* ---------------- SCROLL REVEAL, PROGRESS BAR & HERO PARALLAX ---------------- */
const revealTargets = document.querySelectorAll(
  ".intro-kicker, .intro-grid, .trust-bar, .section-heading, .service-card, .package-card, .showcase-slider, .quote-band, .transformation-grid, .gallery-item, .testimonial-viewport, .faq-grid, .booking-shell"
);
revealTargets.forEach((element, index) => {
  element.classList.add("reveal");
  if (element.classList.contains("service-card") || element.classList.contains("package-card")) {
    element.style.transitionDelay = `${(index % 3) * 80}ms`;
  }
});
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: "0px 0px -30px 0px" });
  revealTargets.forEach(element => revealObserver.observe(element));
} else {
  revealTargets.forEach(element => element.classList.add("is-visible"));
}

const progressBar = document.getElementById("scrollProgress");
function updateScrollProgress() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
  if (progressBar) progressBar.style.width = `${progress}%`;
}
window.addEventListener("scroll", updateScrollProgress, { passive: true });
updateScrollProgress();

const heroSection = document.querySelector(".hero");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (heroSection && !reduceMotion && window.matchMedia("(pointer:fine)").matches) {
  window.addEventListener("scroll", () => {
    const offset = Math.min(window.scrollY * 0.16, 100);
    heroSection.style.backgroundPosition = `center calc(38% + ${offset}px)`;
  }, { passive: true });
}