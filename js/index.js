document.addEventListener("DOMContentLoaded", () => {
  lucide.createIcons();
  document.getElementById("currentYear").textContent = new Date().getFullYear();
  initScrollReveal();
});

/* --- Theme Toggle Switcher --- */
const themeToggleBtns = [
  document.getElementById("themeToggleBtn"),
  document.getElementById("themeToggleBtnMobile"),
];

themeToggleBtns.forEach((btn) => {
  if (btn) {
    btn.addEventListener("click", () => {
      document.body.classList.toggle("light");
      document.body.classList.toggle("dark");
    });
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
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
        }
      });
    },
    { threshold: 0.1 },
  );

  reveals.forEach((el) => observer.observe(el));
}

/* --- Animate only highlighted gradient text + animated message prompt --- */
function initTypewriterEffects() {
  const reduceMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const headings = document.querySelectorAll(
    "main h1, main h2.text-3xl, main h2.text-4xl, main h2.text-5xl",
  );
  const animatedHeadings = [];

  headings.forEach((heading) => {
    if (heading.dataset.typewriterReady === "true") return;

    const coloredPhrases = heading.querySelectorAll(
      ".bg-clip-text.text-transparent",
    );
    if (!coloredPhrases.length) return;

    heading.dataset.typewriterReady = "true";
    const fullText = heading.textContent.replace(/\s+/g, " ").trim();
    heading.setAttribute("aria-label", fullText);
    heading.classList.add("typewriter-heading");

    const characters = [];
    coloredPhrases.forEach((phrase) => {
      const walker = document.createTreeWalker(phrase, NodeFilter.SHOW_TEXT);
      const textNodes = [];
      while (walker.nextNode()) {
        if (walker.currentNode.nodeValue.length)
          textNodes.push(walker.currentNode);
      }

      textNodes.forEach((node) => {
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

    heading._typewriterCharacters = characters;
    animatedHeadings.push(heading);
  });

  animatedHeadings.forEach((heading) => {
    const characters = heading._typewriterCharacters || [];
    if (!characters.length) return;

    let index = 0;
    let deleting = false;
    const speed = heading.tagName === "H1" ? 95 : 80;
    const pauseAfterTyping = 1300;
    const pauseAfterDeleting = 350;

    function animatePhrase() {
      if (!deleting) {
        if (index < characters.length) {
          characters[index].classList.add("is-typed");
          index += 1;
          window.setTimeout(animatePhrase, speed);
        } else {
          deleting = true;
          window.setTimeout(animatePhrase, pauseAfterTyping);
        }
      } else {
        if (index > 0) {
          index -= 1;
          characters[index].classList.remove("is-typed");
          window.setTimeout(animatePhrase, Math.max(28, speed * 0.55));
        } else {
          deleting = false;
          window.setTimeout(animatePhrase, pauseAfterDeleting);
        }
      }
    }
    animatePhrase();
  });

  /* Cycle example prompts in the project message box while it is empty. */
  const message = document.getElementById("message");
  if (message && !message.dataset.promptAnimationReady) {
    message.dataset.promptAnimationReady = "true";
    const prompts = [
      "Tell us about your website goals...",
      "Describe the experience you want to create...",
      "What should your new website help you achieve?",
      "Share your project idea with us...",
    ];
    let promptIndex = 0;
    let charIndex = 0;
    let deleting = false;
    let timer = null;

    function animatePlaceholder() {
      if (document.activeElement === message || message.value.length) {
        timer = window.setTimeout(animatePlaceholder, 900);
        return;
      }

      const current = prompts[promptIndex];
      charIndex += deleting ? -1 : 1;
      message.placeholder = current.slice(0, charIndex);

      if (!deleting && charIndex >= current.length) {
        deleting = true;
        timer = window.setTimeout(animatePlaceholder, 1500);
        return;
      }
      if (deleting && charIndex <= 0) {
        deleting = false;
        promptIndex = (promptIndex + 1) % prompts.length;
      }
      timer = window.setTimeout(animatePlaceholder, deleting ? 24 : 48);
    }

    message.addEventListener("focus", () => {
      if (timer) window.clearTimeout(timer);
      message.placeholder = "Start typing your project details...";
    });
    message.addEventListener("blur", () => {
      if (!message.value) {
        charIndex = 0;
        deleting = false;
        timer = window.setTimeout(animatePlaceholder, 450);
      }
    });
    timer = window.setTimeout(animatePlaceholder, 700);
  }
}

document.addEventListener("DOMContentLoaded", initTypewriterEffects);
