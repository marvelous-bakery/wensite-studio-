document.addEventListener("DOMContentLoaded", () => {
  if (window.lucide && typeof window.lucide.createIcons === "function") {
    window.lucide.createIcons();
  }

  const yearLabel = document.getElementById("currentYear");
  if (yearLabel) yearLabel.textContent = new Date().getFullYear();

  initScrollReveal();
  initStudioMenuNavigation();
});

/* --- Persistent document-wide theme controller --- */
const THEME_STORAGE_KEY = "wensite-studio-theme";
const themeRoot = document.documentElement;
const themeToggleBtns = [
  document.getElementById("themeToggleBtn"),
  document.getElementById("themeToggleBtnMobile"),
].filter(Boolean);

function getActiveTheme() {
  return themeRoot.dataset.theme === "light" ? "light" : "dark";
}

function applyTheme(theme, { persist = true } = {}) {
  const nextTheme = theme === "light" ? "light" : "dark";
  const isLight = nextTheme === "light";
  themeRoot.dataset.theme = nextTheme;
  themeRoot.classList.toggle("light", isLight);
  themeRoot.classList.toggle("dark", !isLight);

  themeToggleBtns.forEach((button) => {
    const label = isLight ? "Switch to dark mode" : "Switch to light mode";
    button.setAttribute("aria-label", label);
    button.setAttribute("title", label);
    button.setAttribute("aria-pressed", String(isLight));
  });

  if (persist) {
    try { window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme); }
    catch (_) { /* Theme switching remains active for this page without storage. */ }
  }
}

applyTheme(getActiveTheme(), { persist: false });
themeToggleBtns.forEach((button) => {
  button.addEventListener("click", () => applyTheme(getActiveTheme() === "dark" ? "light" : "dark"));
});
window.addEventListener("storage", (event) => {
  if (event.key === THEME_STORAGE_KEY && (event.newValue === "light" || event.newValue === "dark")) {
    applyTheme(event.newValue, { persist: false });
  }
});

/* --- Mobile Navigation Drawer Toggle --- */
const mobileMenuBtn = document.getElementById("mobileMenuBtn");
const mobileMenu = document.getElementById("mobileMenu");
const menuOpenIcon = document.getElementById("menuOpenIcon");
const menuCloseIcon = document.getElementById("menuCloseIcon");
const mobileNavLinks = document.querySelectorAll(".mobile-nav-link");

function toggleMobileMenu() {
  const isExpanded = mobileMenuBtn.getAttribute("aria-expanded") === "true";
  mobileMenuBtn.setAttribute("aria-expanded", !isExpanded);
  mobileMenu.classList.toggle("hidden");
  menuOpenIcon.classList.toggle("hidden");
  menuCloseIcon.classList.toggle("hidden");
}

if (mobileMenuBtn) {
  mobileMenuBtn.addEventListener("click", toggleMobileMenu);
}

mobileNavLinks.forEach((link) => {
  link.addEventListener("click", () => {
    if (!mobileMenu.classList.contains("hidden")) {
      toggleMobileMenu();
    }
  });
});

/* --- Hero Benchmark Re-test --- */
const heroSimulateBtn = document.getElementById("heroSimulateBtn");
const heroPing = document.getElementById("heroPing");
const heroProgressBar = document.getElementById("heroProgressBar");

if (heroSimulateBtn) {
  heroSimulateBtn.addEventListener("click", () => {
    heroPing.textContent = "Measuring...";
    heroProgressBar.style.width = "10%";
    setTimeout(() => {
      const randomMs = Math.floor(Math.random() * 10) + 6;
      heroPing.textContent = randomMs + " ms";
      heroProgressBar.style.width = "100%";
    }, 400);
  });
}

/* --- Interactive Tabs Component --- */
function switchTab(index) {
  const tabs = document.querySelectorAll(".tab-btn");
  const panels = document.querySelectorAll(".tab-panel");

  tabs.forEach((tab, i) => {
    if (i === index) {
      tab.setAttribute("aria-selected", "true");
      tab.classList.add("bg-brand-cyan", "text-dark-bg", "font-bold");
      tab.classList.remove("text-gray-400", "hover:bg-dark-surface");
    } else {
      tab.setAttribute("aria-selected", "false");
      tab.classList.remove("bg-brand-cyan", "text-dark-bg", "font-bold");
      tab.classList.add("text-gray-400", "hover:bg-dark-surface");
    }
  });

  panels.forEach((panel, i) => {
    if (i === index) {
      panel.classList.remove("hidden");
    } else {
      panel.classList.add("hidden");
    }
  });
}

/* --- Accordion Toggle System --- */
const accordionHeaders = document.querySelectorAll(".accordion-header");

accordionHeaders.forEach((header) => {
  header.addEventListener("click", () => {
    const isExpanded = header.getAttribute("aria-expanded") === "true";
    const content = header.nextElementSibling;
    const icon = header.querySelector("i");

    accordionHeaders.forEach((otherHeader) => {
      if (otherHeader !== header) {
        otherHeader.setAttribute("aria-expanded", "false");
        otherHeader.nextElementSibling.classList.add("hidden");
        const otherIcon = otherHeader.querySelector("i");
        if (otherIcon) otherIcon.style.transform = "rotate(0deg)";
      }
    });

    header.setAttribute("aria-expanded", !isExpanded);
    content.classList.toggle("hidden");
    if (icon) {
      icon.style.transform = !isExpanded ? "rotate(180deg)" : "rotate(0deg)";
    }
  });
});

/* --- Portfolio Filter System --- */
const filterBtns = document.querySelectorAll(".filter-btn");
const projectCards = document.querySelectorAll(".project-card");

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const filter = btn.getAttribute("data-filter");

    filterBtns.forEach((b) => {
      b.classList.remove("bg-brand-cyan", "text-dark-bg", "font-bold");
      b.classList.add("bg-dark-card", "text-gray-400");
    });

    btn.classList.add("bg-brand-cyan", "text-dark-bg", "font-bold");
    btn.classList.remove("bg-dark-card", "text-gray-400");

    projectCards.forEach((card) => {
      if (filter === "all" || card.getAttribute("data-category") === filter) {
        card.classList.remove("hidden");
      } else {
        card.classList.add("hidden");
      }
    });
  });
});

/* --- Modal Preview Dialog Management --- */
const previewModal = document.getElementById("previewModal");
const closeModalBtn = document.getElementById("closeModalBtn");
const previewIframe = document.getElementById("previewIframe");
const modalTitle = document.getElementById("modalTitle");
const viewProjectBtns = document.querySelectorAll(".view-project-btn");
const openModalBtn = document.getElementById("openModalBtn");

function openPreview(url, title) {
  modalTitle.textContent = title;
  previewIframe.src = url;
  previewModal.classList.remove("hidden");
  document.body.style.overflow = "hidden";
}

function closePreview() {
  previewModal.classList.add("hidden");
  previewIframe.src = "";
  document.body.style.overflow = "";
}

if (closeModalBtn) closeModalBtn.addEventListener("click", closePreview);

if (openModalBtn) {
  openModalBtn.addEventListener("click", () => {
    openPreview(
      "showcases/professional single-page website.html",
      "AURA — Modern Digital Experiences",
    );
  });
}

viewProjectBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const url = btn.getAttribute("data-url");
    const title = btn.getAttribute("data-title");
    openPreview(url, title);
  });
});

window.addEventListener("click", (e) => {
  if (e.target === previewModal) closePreview();
});

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !previewModal.classList.contains("hidden")) {
    closePreview();
  }
});

/* --- Contact Form Validation & Cloudflare Pages Function Submission --- */
const contactForm = document.getElementById("contactForm");
if (contactForm) {
  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const name = document.getElementById("name"), email = document.getElementById("email"), message = document.getElementById("message");
    const nameError = document.getElementById("nameError"), emailError = document.getElementById("emailError"), messageError = document.getElementById("messageError");
    const submitBtn = document.getElementById("submitBtn"), btnTextSpan = document.getElementById("btnText"), formStatus = document.getElementById("formStatus");
    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
    nameError.classList.toggle("hidden", Boolean(name.value.trim()));
    emailError.classList.toggle("hidden", validEmail);
    messageError.classList.toggle("hidden", message.value.trim().length >= 10);
    if (!name.value.trim() || !validEmail || message.value.trim().length < 10) {
      formStatus.textContent = "Please check the highlighted fields and try again.";
      formStatus.className = "text-xs text-red-400 min-h-5";
      return;
    }
    submitBtn.disabled = true; btnTextSpan.textContent = "Sending...";
    formStatus.textContent = "Sending your inquiry securely...";
    formStatus.className = "text-xs text-gray-400 min-h-5";
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({ name: name.value.trim(), email: email.value.trim(), message: message.value.trim(), companyWebsite: document.getElementById("companyWebsite")?.value || "" })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.ok) throw new Error(result.error || "Unable to send your message right now.");
      formStatus.textContent = "Your message has been sent. Thank you — we'll be in touch.";
      formStatus.className = "text-xs text-emerald-400 min-h-5";
      contactForm.reset(); btnTextSpan.textContent = "Message Sent ✓";
    } catch (error) {
      formStatus.textContent = error.message || "We couldn't send your message. Please email us directly.";
      formStatus.className = "text-xs text-red-400 min-h-5"; btnTextSpan.textContent = "Try Again ↗";
    } finally {
      submitBtn.disabled = false;
      window.setTimeout(() => { btnTextSpan.textContent = "Send Message ↗"; }, 3500);
    }
  });
}

/* --- Scroll Reveal Intersection Observer --- */
function initScrollReveal() {
  const reveals = document.querySelectorAll(".reveal-on-scroll");

  if (!("IntersectionObserver" in window)) {
    reveals.forEach((element) => element.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -4% 0px" },
  );

  reveals.forEach((element) => observer.observe(element));
}

function initStudioMenuNavigation() {
  const menu = document.querySelector(".hero-menu");
  const menuLinks = Array.from(document.querySelectorAll(".hero-menu-link"));

  // Give every pointer press immediate, lightweight feedback.
  menuLinks.forEach((link) => {
    link.addEventListener("pointerdown", () => link.classList.add("is-pressed"));
    ["pointerup", "pointercancel", "pointerleave", "blur"].forEach((eventName) => {
      link.addEventListener(eventName, () => link.classList.remove("is-pressed"));
    });
  });

  // A vertical swipe highlights the previous/next destination without
  // navigating immediately; a separate tap activates the focused link.
  if (menu && menuLinks.length > 1) {
    let touchStart = null;
    let suppressClickUntil = 0;

    menu.addEventListener("touchstart", (event) => {
      const touch = event.changedTouches[0];
      touchStart = { x: touch.clientX, y: touch.clientY };
    }, { passive: true });

    menu.addEventListener("touchend", (event) => {
      if (!touchStart) return;
      const touch = event.changedTouches[0];
      const deltaX = touch.clientX - touchStart.x;
      const deltaY = touch.clientY - touchStart.y;
      touchStart = null;

      if (Math.abs(deltaY) < 34 || Math.abs(deltaY) <= Math.abs(deltaX) * 1.2) return;

      const currentIndex = Math.max(0, menuLinks.indexOf(document.activeElement));
      const direction = deltaY < 0 ? 1 : -1;
      const nextIndex = Math.min(menuLinks.length - 1, Math.max(0, currentIndex + direction));

      if (nextIndex === currentIndex) return;
      event.preventDefault();
      suppressClickUntil = Date.now() + 350;
      menuLinks.forEach((link) => link.classList.remove("is-swipe-active"));
      const nextLink = menuLinks[nextIndex];
      nextLink.classList.add("is-swipe-active");
      nextLink.focus({ preventScroll: true });
    }, { passive: false });

    menu.addEventListener("click", (event) => {
      if (Date.now() < suppressClickUntil) {
        event.preventDefault();
        event.stopPropagation();
      }
    }, true);

    menuLinks.forEach((link) => {
      link.addEventListener("click", () => {
        menuLinks.forEach((item) => item.classList.remove("is-swipe-active"));
      });
      link.addEventListener("blur", () => link.classList.remove("is-swipe-active"));
    });
  }

  menuLinks.forEach((link, index) => {
    link.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
      event.preventDefault();
      const direction = event.key === "ArrowDown" ? 1 : -1;
      const nextIndex = (index + direction + menuLinks.length) % menuLinks.length;
      menuLinks[nextIndex]?.focus({ preventScroll: true });
    });
  });

  const navLinks = Array.from(
    document.querySelectorAll('#navbar nav a[href^="#"], #mobileMenu a[href^="#"]'),
  );
  const sectionsById = new Map();

  navLinks.forEach((link) => {
    const id = link.getAttribute("href")?.slice(1);
    const section = id ? document.getElementById(id) : null;
    if (section) sectionsById.set(id, section);
  });

  const sections = Array.from(sectionsById.values());
  if (!sections.length || !("IntersectionObserver" in window)) return;

  const activeObserver = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

      if (!visible.length) return;

      const activeId = visible[0].target.id;
      navLinks.forEach((link) => {
        if (link.getAttribute("href") === `#${activeId}`) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    },
    {
      rootMargin: "-24% 0px -64% 0px",
      threshold: [0.05, 0.15, 0.3, 0.55],
    },
  );

  sections.forEach((section) => activeObserver.observe(section));
}
