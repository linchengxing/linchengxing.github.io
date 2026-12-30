// The profile works independently of WebGL, including visits to a shared topic URL.
(() => {
  const header = document.querySelector(".site-header");
  const toggle = header.querySelector(".nav-toggle");
  const links = [...header.querySelectorAll(".site-nav a")];
  const main = document.getElementById("main-content");
  const home = main.querySelector(".campus-opening");
  const panels = [...main.querySelectorAll(":scope > section")];
  const topics = [...main.querySelectorAll(".research-topic")];
  const directions = main.querySelectorAll(".topic-nav a");
  const title = document.title;
  if (home) history.scrollRestoration = "manual";

  function menu(open) {
    toggle.setAttribute("aria-expanded", String(open));
  }
  toggle.addEventListener("click", () => menu(toggle.getAttribute("aria-expanded") !== "true"));
  header.addEventListener("focusout", (event) => {
    if (event.relatedTarget && !header.contains(event.relatedTarget)) menu(false);
  });
  document.addEventListener("click", (event) => {
    if (!toggle.contains(event.target)) menu(false);
    if (!home || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest("a[href]");
    if (!link || !link.hash || link.origin !== location.origin || link.pathname !== location.pathname) return;
    // Swap panels in the click itself, before the browser can scroll to a hidden anchor.
    event.preventDefault();
    if (link.hash !== location.hash) history.pushState(null, "", link.hash);
    showSection(true);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      menu(false);
      toggle.focus();
    }
  });
  document.querySelector(".skip-link").addEventListener("click", (event) => {
    event.preventDefault();
    main.focus();
  });

  function current(link, active) {
    if (active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  function showSection(focus) {
    const target = document.getElementById(location.hash.slice(1));
    const index = !home || (target && target.id === "research-index");
    const panel = panels.find((section) => section.contains(target)) || home;
    const topic = topics.find((section) => section.contains(target)) || topics[0];
    const key = index ? "research" : panel.id || "top";
    const active = links.find((link) => link.hash === "#" + key);
    menu(false);
    for (const link of links) current(link, link === active);
    toggle.querySelector("span").textContent = active.textContent;
    toggle.setAttribute("aria-label", active.textContent + ", switch section");
    if (!home) return;

    const atHome = !index && panel === home;
    document.body.classList.toggle("on-index", index);
    document.body.classList.toggle("on-model", atHome);
    if (home.hidden === atHome) home.hidden = !atHome;
    for (const section of panels) section.hidden = index || section !== panel;
    for (const section of topics) section.hidden = section !== topic;
    for (const link of directions) current(link, link.hash === "#" + topic.id);
    const selected = index ? target : key === "research" ? topic : panel;
    const label = index ? "Research index" : key === "research" ? topic.querySelector("h3").textContent : active.textContent;
    document.title = atHome ? title : label + " | " + title;
    if (focus) {
      const dialog = document.querySelector(".figure-viewer[open]");
      if (dialog) dialog.close();
      selected.tabIndex = -1;
      selected.focus({ preventScroll: true });
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  document.body.classList.add("routed");
  showSection(false);
  window.addEventListener("hashchange", () => showSection(true));
})();
