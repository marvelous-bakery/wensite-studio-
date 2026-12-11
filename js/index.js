document.documentElement.classList.add("js-enabled");

document.addEventListener("DOMContentLoaded", () => {
  if (window.lucide && typeof window.lucide.createIcons === "function") window.lucide.createIcons();
  const year = document.getElementById("currentYear");
  if (year) year.textContent = new Date().getFullYear();
  initScrollReveal();
});

/* Theme preference is persistent and both desktop/mobile controls stay synchronized. */
const themeButtons = [document.getElementById("themeToggleBtn"), document.getElementById("themeToggleBtnMobile")].filter(Boolean);
function applyTheme(theme) {
  const light = theme === "light";
  document.body.classList.toggle("light", light);
  document.body.classList.toggle("dark", !light);
  themeButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(light));
    button.setAttribute("aria-label", light ? "Switch to dark theme" : "Switch to light theme");
  });
}
let initialTheme = "dark";
try { initialTheme = localStorage.getItem("wensite-theme") === "light" ? "light" : "dark"; } catch {}
applyTheme(initialTheme);
themeButtons.forEach((button) => button.addEventListener("click", () => {
  const next = document.body.classList.contains("light") ? "dark" : "light";
  applyTheme(next);
  try { localStorage.setItem("wensite-theme", next); } catch {}
}));

/* Mobile navigation drawer. */
const menuButton = document.getElementById("mobileMenuBtn");
const mobileMenu = document.getElementById("mobileMenu");
const menuOpenIcon = document.getElementById("menuOpenIcon");
const menuCloseIcon = document.getElementById("menuCloseIcon");
function setMobileMenu(open) {
  if (!menuButton || !mobileMenu) return;
  mobileMenu.classList.toggle("hidden", !open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
  menuOpenIcon?.classList.toggle("hidden", open);
  menuCloseIcon?.classList.toggle("hidden", !open);
}
menuButton?.addEventListener("click", () => setMobileMenu(menuButton.getAttribute("aria-expanded") !== "true"));
document.querySelectorAll(".mobile-nav-link").forEach((link) => link.addEventListener("click", () => setMobileMenu(false)));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuButton?.getAttribute("aria-expanded") === "true") {
    setMobileMenu(false);
    menuButton.focus();
  }
});

/* The benchmark is explicitly a simulation, not a real performance measurement. */
const simulateButton = document.getElementById("heroSimulateBtn");
const ping = document.getElementById("heroPing");
const progress = document.getElementById("heroProgressBar");
if (simulateButton && ping && progress) {
  simulateButton.addEventListener("click", () => {
    simulateButton.disabled = true;
    ping.textContent = "Simulating…";
    progress.style.width = "10%";
    window.setTimeout(() => {
      ping.textContent = (Math.floor(Math.random() * 10) + 6) + " ms (demo)";
      progress.style.width = "100%";
      simulateButton.disabled = false;
    }, 400);
  });
}

/* Tabs support mouse, keyboard arrows, Home and End. */
const tabs = Array.from(document.querySelectorAll(".tab-btn[role='tab']"));
const tabPanels = Array.from(document.querySelectorAll(".tab-panel"));
function activateTab(index, focus = false) {
  if (!tabs.length || !tabPanels.length) return;
  const active = Math.max(0, Math.min(index, tabs.length - 1));
  tabs.forEach((tab, i) => {
    const selected = i === active;
    tab.setAttribute("aria-selected", String(selected));
    tab.setAttribute("tabindex", selected ? "0" : "-1");
    tab.classList.toggle("bg-brand-cyan", selected);
    tab.classList.toggle("text-dark-bg", selected);
    tab.classList.toggle("font-bold", selected);
    tab.classList.toggle("font-medium", !selected);
    tab.classList.toggle("text-gray-400", !selected);
    tab.classList.toggle("hover:bg-dark-surface", !selected);
  });
  tabPanels.forEach((panel, i) => panel.classList.toggle("hidden", i !== active));
  if (focus) tabs[active].focus();
}
tabs.forEach((tab, index) => {
  tab.addEventListener("click", () => activateTab(index));
  tab.addEventListener("keydown", (event) => {
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
    else if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = tabs.length - 1;
    else return;
    event.preventDefault();
    activateTab(next, true);
  });
});
if (tabs.length) {
  const selected = tabs.findIndex((tab) => tab.getAttribute("aria-selected") === "true");
  activateTab(selected < 0 ? 0 : selected);
}

/* Accordion trigger and panel states remain in sync for assistive technology. */
const accordionHeaders = document.querySelectorAll(".accordion-header");
accordionHeaders.forEach((header) => header.addEventListener("click", () => {
  const wasOpen = header.getAttribute("aria-expanded") === "true";
  accordionHeaders.forEach((item) => {
    const panel = item.nextElementSibling;
    const open = item === header && !wasOpen;
    item.setAttribute("aria-expanded", String(open));
    if (panel) {
      panel.classList.toggle("hidden", !open);
      panel.setAttribute("aria-hidden", String(!open));
    }
    const icon = item.querySelector("i");
    if (icon) icon.style.transform = open ? "rotate(180deg)" : "rotate(0deg)";
  });
}));

/* Portfolio filters announce their selected state. */
const filterButtons = document.querySelectorAll(".filter-btn");
const projectCards = document.querySelectorAll(".project-card");
filterButtons.forEach((button) => button.addEventListener("click", () => {
  const filter = button.getAttribute("data-filter");
  filterButtons.forEach((item) => {
    const selected = item === button;
    item.setAttribute("aria-pressed", String(selected));
    item.classList.toggle("bg-brand-cyan", selected);
    item.classList.toggle("text-dark-bg", selected);
    item.classList.toggle("font-bold", selected);
    item.classList.toggle("bg-dark-card", !selected);
    item.classList.toggle("text-gray-400", !selected);
  });
  projectCards.forEach((card) => card.classList.toggle("hidden",
    !(filter === "all" || card.getAttribute("data-category") === filter)));
}));

/* Preview dialog: move focus in, trap it, and restore it on close. */
const previewModal = document.getElementById("previewModal");
const closeModalButton = document.getElementById("closeModalBtn");
const previewFrame = document.getElementById("previewIframe");
const modalTitle = document.getElementById("modalTitle");
let returnFocus = null;
function openPreview(url, title, trigger) {
  if (!previewModal || !previewFrame || !modalTitle || !url) return;
  returnFocus = trigger || document.activeElement;
  modalTitle.textContent = title || "Website Preview";
  previewFrame.src = url;
  previewModal.classList.remove("hidden");
  document.body.style.overflow = "hidden";
  closeModalButton?.focus();
}
function closePreview() {
  if (!previewModal || previewModal.classList.contains("hidden")) return;
  previewModal.classList.add("hidden");
  if (previewFrame) previewFrame.src = "";
  document.body.style.overflow = "";
  returnFocus?.focus?.();
  returnFocus = null;
}
closeModalButton?.addEventListener("click", closePreview);
const openModalButton = document.getElementById("openModalBtn");
openModalButton?.addEventListener("click", () =>
  openPreview("showcases/professional single-page website.html", "AURA — Modern Digital Experiences", openModalButton));
document.querySelectorAll(".view-project-btn").forEach((button) => button.addEventListener("click", () =>
  openPreview(button.getAttribute("data-url"), button.getAttribute("data-title"), button)));
window.addEventListener("click", (event) => { if (event.target === previewModal) closePreview(); });
document.addEventListener("keydown", (event) => {
  if (!previewModal || previewModal.classList.contains("hidden")) return;
  if (event.key === "Escape") { closePreview(); return; }
  if (event.key !== "Tab") return;
  const focusable = Array.from(previewModal.querySelectorAll(
    'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), iframe[title], [tabindex]:not([tabindex="-1"])'
  )).filter((element) => element.offsetParent !== null);
  if (!focusable.length) { event.preventDefault(); previewModal.focus(); return; }
  const first = focusable[0], last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
  else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
});

/* Copy email works with Clipboard API and a fallback for restricted contexts. */
function fallbackCopy(value) {
  const field = document.createElement("textarea");
  field.value = value;
  field.setAttribute("readonly", "");
  field.style.position = "fixed";
  field.style.opacity = "0";
  document.body.appendChild(field);
  field.select();
  let ok = false;
  try { ok = document.execCommand("copy"); } catch {}
  field.remove();
  return ok;
}
document.querySelectorAll("[data-copy-email]").forEach((button) => button.addEventListener("click", async () => {
  const email = button.getAttribute("data-copy-email");
  const label = button.querySelector("[data-copy-label]");
  if (!email || !label) return;
  const original = label.textContent;
  try {
    let copied = false;
    if (navigator.clipboard && window.isSecureContext) {
      try { await navigator.clipboard.writeText(email); copied = true; } catch {}
    }
    if (!copied) copied = fallbackCopy(email);
    if (!copied) throw new Error("Clipboard unavailable");
    label.textContent = "Copied";
    button.setAttribute("aria-label", "Email address copied");
  } catch {
    label.textContent = "Copy failed";
    button.setAttribute("aria-label", "Could not copy email address");
  }
  window.setTimeout(() => {
    label.textContent = original;
    button.setAttribute("aria-label", "Copy email address");
  }, 2200);
}));

/* Contact form validation and safe, customer-facing status messages. */
const contactForm = document.getElementById("contactForm");
if (contactForm) contactForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const name = document.getElementById("name");
  const email = document.getElementById("email");
  const message = document.getElementById("message");
  const nameError = document.getElementById("nameError");
  const emailError = document.getElementById("emailError");
  const messageError = document.getElementById("messageError");
  const submit = document.getElementById("submitBtn");
  const buttonText = document.getElementById("btnText");
  const status = document.getElementById("formStatus");
  const honeypot = document.getElementById("companyWebsite");
  if (!name || !email || !message || !submit || !buttonText || !status) return;

  const validName = name.value.trim().length > 0 && name.value.trim().length <= 120;
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()) && email.value.trim().length <= 254;
  const validMessage = message.value.trim().length >= 10 && message.value.trim().length <= 6000;
  if (nameError) nameError.classList.toggle("hidden", validName);
  if (emailError) emailError.classList.toggle("hidden", validEmail);
  if (messageError) messageError.classList.toggle("hidden", validMessage);
  name.setAttribute("aria-invalid", String(!validName));
  email.setAttribute("aria-invalid", String(!validEmail));
  message.setAttribute("aria-invalid", String(!validMessage));
  const firstInvalid = !validName ? name : !validEmail ? email : !validMessage ? message : null;
  if (firstInvalid) {
    status.textContent = "Please check the highlighted fields and try again.";
    status.className = "text-xs text-red-400 min-h-5";
    firstInvalid.focus();
    return;
  }

  submit.disabled = true;
  submit.setAttribute("aria-busy", "true");
  buttonText.textContent = "Sending…";
  status.textContent = "Sending your inquiry securely…";
  status.className = "text-xs text-gray-400 min-h-5";
  try {
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({
        name: name.value.trim(),
        email: email.value.trim(),
        message: message.value.trim(),
        companyWebsite: honeypot?.value || ""
      })
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || !result.ok) throw new Error(result.error || "We couldn't send your message right now. Please email us directly.");
    status.textContent = "Your message has been sent. Thank you — we'll be in touch.";
    status.className = "text-xs text-emerald-400 min-h-5";
    contactForm.reset();
    buttonText.textContent = "Message Sent ✓";
    [name, email, message].forEach((field) => field.setAttribute("aria-invalid", "false"));
  } catch (error) {
    status.textContent = error.message || "We couldn't send your message. Please email us directly.";
    status.className = "text-xs text-red-400 min-h-5";
    buttonText.textContent = "Try Again ↗";
  } finally {
    submit.disabled = false;
    submit.removeAttribute("aria-busy");
    window.setTimeout(() => { buttonText.textContent = "Send Message ↗"; }, 3500);
  }
});

/* Reveal fails open: all content stays visible if JavaScript/observer support fails. */
function initScrollReveal() {
  const elements = document.querySelectorAll(".reveal-on-scroll");
  if (!("IntersectionObserver" in window)) {
    elements.forEach((element) => element.classList.add("is-visible"));
    return;
  }
  const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    }
  }), { threshold: 0.1, rootMargin: "0px 0px -32px 0px" });
  elements.forEach((element) => observer.observe(element));
}

/* Typewriter reveals once and respects reduced-motion preferences. */
function initTypewriterEffects() {
  const reduceMotion = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) return;
  const headings = document.querySelectorAll("main h1, main h2.text-3xl, main h2.text-4xl, main h2.text-5xl");
  const animations = [];
  headings.forEach((heading) => {
    if (heading.dataset.typewriterReady === "true") return;
    const phrases = heading.querySelectorAll(".bg-clip-text.text-transparent");
    if (!phrases.length) return;
    heading.dataset.typewriterReady = "true";
    heading.setAttribute("aria-label", heading.textContent.replace(/\s+/g, " ").trim());
    heading.classList.add("typewriter-heading");
    const characters = [];
    phrases.forEach((phrase) => {
      const walker = document.createTreeWalker(phrase, NodeFilter.SHOW_TEXT);
      const nodes = [];
      while (walker.nextNode()) if (walker.currentNode.nodeValue.length) nodes.push(walker.currentNode);
      nodes.forEach((node) => {
        const fragment = document.createDocumentFragment();
        Array.from(node.nodeValue).forEach((character) => {
          const span = document.createElement("span");
          span.className = "type-char";
          span.textContent = character;
          fragment.appendChild(span);
          characters.push(span);
        });
        node.parentNode.replaceChild(fragment, node);
      });
      const caret = document.createElement("span");
      caret.className = "type-caret";
      caret.setAttribute("aria-hidden", "true");
      phrase.appendChild(caret);
    });
    animations.push({ characters, phrases });
  });
  animations.forEach(({ characters, phrases }) => {
    let index = 0;
    function reveal() {
      if (index < characters.length) {
        characters[index++].classList.add("is-typed");
        window.setTimeout(reveal, 42);
      } else {
        phrases.forEach((phrase) => phrase.querySelector(".type-caret")?.remove());
      }
    }
    reveal();
  });

  /* Rotating sample placeholders pause when the visitor focuses the field. */
  const field = document.getElementById("message");
  if (field && !field.dataset.promptAnimationReady) {
    field.dataset.promptAnimationReady = "true";
    const prompts = [
      "Tell us about your website goals…",
      "Describe the experience you want to create…",
      "What should your new website help you achieve?",
      "Share your project idea with us…"
    ];
    let prompt = 0, position = 0, deleting = false, timer = null;
    function tick() {
      if (document.hidden || document.activeElement === field || field.value) {
        timer = window.setTimeout(tick, 900);
        return;
      }
      const current = prompts[prompt];
      position += deleting ? -1 : 1;
      field.placeholder = current.slice(0, position);
      if (!deleting && position >= current.length) {
        deleting = true;
        timer = window.setTimeout(tick, 1500);
        return;
      }
      if (deleting && position <= 0) {
        deleting = false;
        prompt = (prompt + 1) % prompts.length;
      }
      timer = window.setTimeout(tick, deleting ? 24 : 48);
    }
    field.addEventListener("focus", () => {
      if (timer) window.clearTimeout(timer);
      field.placeholder = "Start typing your project details…";
    });
    field.addEventListener("blur", () => {
      if (!field.value) {
        position = 0;
        deleting = false;
        timer = window.setTimeout(tick, 450);
      }
    });
    timer = window.setTimeout(tick, 700);
  }
}
document.addEventListener("DOMContentLoaded", initTypewriterEffects);
