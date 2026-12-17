"use strict";

// Expand the embedded map in place without navigating away from contact details.
const mapToggle = document.querySelector("#map-toggle");
const mapFrame = document.querySelector("#map-frame");

if (mapToggle && mapFrame) {
  mapToggle.addEventListener("click", () => {
    const expanded = mapToggle.getAttribute("aria-expanded") === "true";
    mapToggle.setAttribute("aria-expanded", String(!expanded));
    mapFrame.classList.toggle("is-expanded", !expanded);
    mapToggle.innerHTML = expanded
      ? 'Enlarge map <span aria-hidden="true">↗</span>'
      : 'Reduce map <span aria-hidden="true">↙</span>';
  });
}
