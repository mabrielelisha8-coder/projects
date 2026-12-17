"use strict";

// Filter service cards by their category and announce the visible result count.
const serviceFilters = document.querySelectorAll(".filter-button");
const serviceCards = document.querySelectorAll(".service-card[data-category]");
const filterResult = document.querySelector("#filter-result");

serviceFilters.forEach((filterButton) => {
  filterButton.addEventListener("click", () => {
    const category = filterButton.dataset.filter;
    let visibleCount = 0;

    serviceFilters.forEach((button) => {
      const isActive = button === filterButton;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });

    serviceCards.forEach((card) => {
      const isVisible = category === "all" || card.dataset.category === category;
      card.hidden = !isVisible;
      if (isVisible) visibleCount += 1;
    });

    if (filterResult) {
      filterResult.textContent = category === "all"
        ? `Showing all ${visibleCount} services`
        : `Showing ${visibleCount} ${category} ${visibleCount === 1 ? "service" : "services"}`;
    }
  });
});
