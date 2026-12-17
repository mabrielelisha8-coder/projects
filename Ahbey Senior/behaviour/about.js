"use strict";

// Show one guest quote at a time, wrapping around at either end.
const testimonials = Array.from(document.querySelectorAll(".testimonial"));
const previousReview = document.querySelector("#review-previous");
const nextReview = document.querySelector("#review-next");
const reviewCount = document.querySelector("#review-count");
let activeReview = 0;

const showReview = (index) => {
  if (testimonials.length === 0) return;
  activeReview = (index + testimonials.length) % testimonials.length;
  testimonials.forEach((testimonial, position) => {
    testimonial.hidden = position !== activeReview;
  });
  if (reviewCount) {
    reviewCount.textContent = `${String(activeReview + 1).padStart(2, "0")} / ${String(testimonials.length).padStart(2, "0")}`;
  }
};

previousReview?.addEventListener("click", () => showReview(activeReview - 1));
nextReview?.addEventListener("click", () => showReview(activeReview + 1));
