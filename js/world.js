/* Wensite Studio — destination navigation */
(() => {
  const start = () => {
    const main = document.getElementById("world-main");
    const menu = document.querySelector(".world-menu");
    const links = Array.from(document.querySelectorAll(".world-destination"));
    const returnButton = document.getElementById("worldReturn");
    const status = document.getElementById("worldScreenStatus");
    const transition = document.querySelector(".world-transition");
    if (!main || !menu || !links.length) return;

    const screens = {
      home: { label: "WORLD ENTRANCE", sections: ["home"], number: "00" },
      about: { label: "ABOUT THE STUDIO", sections: ["about"], number: "01" },
      projects: { label: "PROJECT ARCHIVE", sections: ["work"], number: "02" },
      services: { label: "STUDIO CAPABILITIES", sections: ["services", "interactive", "process"], number: "03" },
      contact: { label: "CONTACT / COLLABORATE", sections: ["contact"], number: "04" }
    };
    const sectionNodes = Array.from(main.querySelectorAll(":scope > section"));
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let activeScreen = "home";
    let transitionToken = 0;

    Object.entries(screens).forEach(([key, screen]) => {
      screen.sections.forEach((id) => {
        const section = document.getElementById(id);
        if (section) section.dataset.worldGroup = key;
      });
      if (key !== "home") {
        const first = document.getElementById(screen.sections[0]);
        const content = first?.querySelector(".max-w-7xl");
        if (content && !content.querySelector(".world-destination-intro")) {
          const label = document.createElement("p");
          label.className = "world-destination-intro";
          label.textContent = screen.number + " / " + screen.label;
          content.prepend(label);
        }
      }
    });

    const routeForHash = (hash) => {
      const id = (hash || "").replace(/^#/, "");
      if (id === "about") return "about";
      if (id === "work" || id === "projects") return "projects";
      if (["services", "interactive", "process"].includes(id)) return "services";
      if (id === "contact") return "contact";
      return "home";
    };

    const renderScreen = (key, focus = false) => {
      const screen = screens[key] ? key : "home";
      activeScreen = screen;
      sectionNodes.forEach((section) => {
        const visible = screens[screen].sections.includes(section.id);
        section.dataset.worldVisible = visible ? "true" : "false";
        section.setAttribute("aria-hidden", visible ? "false" : "true");
      });
      links.forEach((link) => {
        const selected = link.dataset.worldTarget === screen;
        if (selected) link.setAttribute("aria-current", "page");
        else link.removeAttribute("aria-current");
      });
      returnButton.hidden = screen === "home";
      status.textContent = screen === "home" ? "" : "DESTINATION " + screens[screen].number + " / " + screens[screen].label;
      document.body.dataset.worldScreen = screen;
      if (focus && screen !== "home") {
        const first = document.getElementById(screens[screen].sections[0]);
        const heading = first?.querySelector("h1,h2,h3");
        if (heading) {
          if (!heading.hasAttribute("tabindex")) heading.setAttribute("tabindex", "-1");
          heading.focus({ preventScroll: true });
        }
      }
      if (screen === "home" && focus) {
        const selected = links.find((link) => link.getAttribute("aria-current") === "page") || links[0];
        selected?.focus({ preventScroll: true });
      }
      if (screen !== "home") window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
      else window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
    };

    const navigate = (key, options = {}) => {
      const screen = screens[key] ? key : "home";
      if (screen === activeScreen) return;
      const token = ++transitionToken;
      if (!options.fromHistory && !options.initial) {
        const hash = screen === "home" ? "#top" : "#" + screens[screen].sections[0];
        history.pushState({ worldScreen: screen }, "", hash);
      }
      if (reducedMotion || !transition) {
        renderScreen(screen, options.focus !== false);
        return;
      }
      transition.classList.add("is-active");
      window.setTimeout(() => {
        if (token !== transitionToken) return;
        renderScreen(screen, options.focus !== false);
        window.setTimeout(() => {
          if (token === transitionToken) transition.classList.remove("is-active");
        }, 90);
      }, 145);
    };

    links.forEach((link) => {
      link.addEventListener("pointerdown", () => link.classList.add("is-pressed"));
      ["pointerup", "pointercancel", "pointerleave", "blur"].forEach((type) => {
        link.addEventListener(type, () => link.classList.remove("is-pressed"));
      });
      link.addEventListener("mouseenter", () => {
        links.forEach((item) => item.removeAttribute("data-hovered"));
        link.setAttribute("data-hovered", "true");
      });
      link.addEventListener("click", (event) => {
        event.preventDefault();
        navigate(link.dataset.worldTarget);
      });
    });

    let touchStartY = null;
    let suppressNextClick = false;
    menu.addEventListener("click", (event) => {
      if (!suppressNextClick) return;
      suppressNextClick = false;
      event.preventDefault();
      event.stopImmediatePropagation();
    }, true);
    menu.addEventListener("touchstart", (event) => {
      if (event.touches.length === 1) touchStartY = event.touches[0].clientY;
    }, { passive: true });
    menu.addEventListener("touchend", (event) => {
      if (touchStartY === null || !event.changedTouches.length) return;
      const deltaY = touchStartY - event.changedTouches[0].clientY;
      touchStartY = null;
      if (Math.abs(deltaY) < 36) return;
      suppressNextClick = true;
      window.setTimeout(() => { suppressNextClick = false; }, 500);
      const focusedIndex = links.indexOf(document.activeElement);
      const currentIndex = focusedIndex < 0 ? links.findIndex((link) => link.getAttribute("aria-current") === "page") : focusedIndex;
      const direction = deltaY > 0 ? 1 : -1;
      const nextIndex = ((Math.max(0, currentIndex) + direction + links.length) % links.length);
      links[nextIndex].focus({ preventScroll: true });
    }, { passive: true });

    returnButton?.addEventListener("click", () => navigate("home"));
    document.querySelectorAll('#navbar a[href^="#"]').forEach((link) => link.addEventListener("click", (event) => {
      event.preventDefault();
      navigate(routeForHash(link.getAttribute("href")));
    }));

    document.addEventListener("keydown", (event) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target;
      if (target && (target.isContentEditable || /INPUT|TEXTAREA|SELECT|BUTTON/.test(target.tagName))) {
        if (event.key === "Escape" && activeScreen !== "home") {
          event.preventDefault();
          navigate("home");
        }
        return;
      }
      if (activeScreen === "home" && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
        const focusedIndex = links.indexOf(document.activeElement);
        const direction = event.key === "ArrowDown" ? 1 : -1;
        const nextIndex = focusedIndex === -1
          ? (direction === 1 ? 0 : links.length - 1)
          : (focusedIndex + direction + links.length) % links.length;
        event.preventDefault();
        links[nextIndex].focus({ preventScroll: true });
      }
      if (activeScreen === "home" && event.key === "Enter" && !links.includes(document.activeElement)) {
        event.preventDefault();
        const selected = links.find((link) => link.getAttribute("aria-current") === "page") || links[0];
        selected?.click();
      }
      if (event.key === "Escape" && activeScreen !== "home") {
        event.preventDefault();
        navigate("home");
      }
    });

    window.addEventListener("popstate", () => {
      const key = history.state?.worldScreen || routeForHash(location.hash);
      navigate(key, { fromHistory: true, focus: false });
    });

    const initial = routeForHash(location.hash);
    history.replaceState({ ...(history.state || {}), worldScreen: initial }, "", location.href);
    renderScreen(initial, false);
    // Keep the menu's initial selection visible before the first keyboard action.
    if (initial === "home") links[0].setAttribute("aria-current", "page");
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
