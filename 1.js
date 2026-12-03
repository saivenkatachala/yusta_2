/*
  YUSTA MAKEOVER — configuration
  Add your WhatsApp number below in international format, digits only.
  Example India: 919876543210 (91 + 10-digit mobile number)
*/
const BUSINESS_WHATSAPP_NUMBER = "91XXXXXXXXXX";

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

const whatsappLink = `https://wa.me/${BUSINESS_WHATSAPP_NUMBER}`;
document.getElementById("floatingWhatsapp").href = whatsappLink;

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
  counterBadge.textContent = count;
  floatingCounter.hidden = count === 0;
  toastAction.textContent = `View Booking (${count}) ↗`;
}

function showToast(message) {
  toastText.textContent = message;
  bookingToast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    bookingToast.classList.remove("show");
  }, 3500);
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
      bookingNotes.value = `Interested in: ${pkgName}${bookingNotes.value ? "\n" + bookingNotes.value : ""}`;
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

  // Touch swipe support for mobile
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
  // Track mouse position for glowing spotlight animation
  item.addEventListener("mousemove", e => {
    const rect = item.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    item.style.setProperty("--mouse-x", `${x}px`);
    item.style.setProperty("--mouse-y", `${y}px`);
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

/* ---------------- WHATSAPP BOOKING + AUTO RELOAD ---------------- */
document.getElementById("bookingForm").addEventListener("submit", event => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = new FormData(form);
  const services = data.getAll("services");
  const message = document.getElementById("formMessage");

  if (!services.length) {
    message.textContent = "Please select at least one service.";
    document.getElementById("serviceOptions").scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }
  if (BUSINESS_WHATSAPP_NUMBER.includes("X") || BUSINESS_WHATSAPP_NUMBER.length < 10) {
    message.textContent = "Please add the business WhatsApp number in script.js before accepting bookings.";
    return;
  }

  const details = [
    "✨ *New Appointment Request — Yusta Makeover*",
    "",
    `*Name:* ${data.get("name")}`,
    `*Phone:* ${data.get("phone")}`,
    `*Location:* ${data.get("location")}`,
    `*Preferred date:* ${data.get("date")}`,
    `*Preferred time:* ${data.get("time")}`,
    `*Services:* ${services.join(", ")}`,
    `*Special request:* ${data.get("notes") || "None"}`,
    "",
    "Please confirm availability and share the service prices and payment details."
  ].join("\n");

  const url = `https://wa.me/${BUSINESS_WHATSAPP_NUMBER}?text=${encodeURIComponent(details)}`;
  window.open(url, "_blank", "noopener,noreferrer");

  form.reset();
  syncServiceUI();
  message.textContent = "Your WhatsApp message is ready. Refreshing page...";
  setTimeout(() => {
    window.location.reload();
  }, 1500);
});

/* ---------------- SCROLL REVEAL & PROGRESS BAR ---------------- */
const revealTargets = document.querySelectorAll(
  ".intro-kicker, .intro-grid, .trust-bar, .section-heading, .service-card, .package-card, .showcase-slider, .quote-band, .transformation-grid, .gallery-item, .testimonial-viewport, .faq-grid, .booking-intro, .booking-form"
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