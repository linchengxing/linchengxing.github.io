// Keep a normal image link as the fallback for browsers without dialogs.
const viewer = document.querySelector(".figure-viewer");
if (viewer?.showModal) {
  const image = viewer.querySelector("img");
  const title = viewer.querySelector("#figure-title");
  for (const preview of document.querySelectorAll(".paper-preview, .clean-figure > a")) {
    preview.setAttribute("aria-haspopup", "dialog");
    preview.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      const thumb = preview.querySelector("img");
      image.alt = thumb.alt;
      image.src = thumb.currentSrc || thumb.src;
      const paper = preview.closest("article")?.querySelector(".paper-title");
      title.textContent = paper ? paper.textContent.trim() : preview.getAttribute("aria-label") || thumb.alt;
      viewer.showModal();
    });
  }
  viewer.addEventListener("click", (event) => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener("close", () => image.removeAttribute("src"));
}
