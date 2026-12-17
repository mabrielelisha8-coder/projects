"use strict";

// Use the visitor's local date when preventing past appointment dates.
const bookingForm = document.querySelector("#bookings");
const formStatus = document.querySelector("#form-status");
const submissionDialog = document.querySelector("#submission-dialog");
const submitButton = bookingForm?.querySelector(".form-submit");
const appointmentDate = bookingForm?.elements.namedItem("date");
const appointmentTime = bookingForm?.elements.namedItem("time");
const timeNote = document.querySelector("#time-note");

const formatTime = (hour, minute) => {
  const value = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
  const label = new Date(2000, 0, 1, hour, minute).toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });
  return { value, label };
};

function updateAvailableTimes() {
  if (!(appointmentDate instanceof HTMLInputElement)
    || !(appointmentTime instanceof HTMLSelectElement)) {
    return;
  }

  const selectedDate = appointmentDate.value
    ? new Date(`${appointmentDate.value}T12:00:00`)
    : null;
  const day = selectedDate?.getDay();
  const placeholder = document.createElement("option");
  placeholder.value = "";

  appointmentDate.removeAttribute("aria-invalid");
  appointmentTime.replaceChildren(placeholder);
  appointmentTime.removeAttribute("aria-invalid");
  appointmentTime.value = "";
  appointmentTime.disabled = true;
  timeNote?.classList.remove("is-closed");
  if (formStatus instanceof HTMLElement) {
    formStatus.textContent = "";
    formStatus.classList.remove("success");
  }

  if (day === undefined) {
    placeholder.textContent = "Choose a date first";
    if (timeNote instanceof HTMLElement) {
      timeNote.textContent = "Choose a date to see available appointment times.";
    }
    return;
  }

  if (day === 2) {
    placeholder.textContent = "Closed on Tuesdays";
    if (timeNote instanceof HTMLElement) {
      timeNote.textContent = "Ahbey is closed on Tuesdays. Please choose another date.";
      timeNote.classList.add("is-closed");
    }
    return;
  }

  appointmentTime.disabled = false;
  placeholder.textContent = "Select a time";

  const times = day === 3
    ? [formatTime(9, 0)]
    : Array.from({ length: 26 }, (_, index) => {
      const minutesAfterOpening = index * 30;
      return formatTime(9 + Math.floor(minutesAfterOpening / 60), minutesAfterOpening % 60);
    });

  times.forEach(({ value, label }) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = label;
    appointmentTime.append(option);
  });

  if (timeNote instanceof HTMLElement) {
    timeNote.textContent = day === 3
      ? "Wednesday hours are 09:00–09:30; 09:00 is the available appointment start."
      : "Available appointment starts follow the selected day's 09:00–21:30 hours.";
  }
}

if (appointmentDate instanceof HTMLInputElement) {
  const now = new Date();
  const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
  appointmentDate.min = localDate;
  appointmentDate.addEventListener("change", updateAvailableTimes);
}

updateAvailableTimes();

if (bookingForm instanceof HTMLFormElement && formStatus instanceof HTMLElement) {
  bookingForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    formStatus.textContent = "";
    formStatus.classList.remove("success");

    const formFields = Array.from(bookingForm.elements).filter(
      (field) => field instanceof HTMLInputElement
        || field instanceof HTMLSelectElement
        || field instanceof HTMLTextAreaElement,
    );
    formFields.forEach((field) => field.removeAttribute("aria-invalid"));

    if (appointmentDate instanceof HTMLInputElement
      && appointmentDate.value
      && new Date(`${appointmentDate.value}T12:00:00`).getDay() === 2) {
      event.preventDefault();
      appointmentDate.setAttribute("aria-invalid", "true");
      formStatus.textContent = "Ahbey is closed on Tuesdays. Please choose another appointment date.";
      appointmentDate.focus();
      return;
    }

    const invalidFields = formFields.filter((field) => !field.checkValidity());
    if (invalidFields.length > 0) {
      event.preventDefault();
      invalidFields.forEach((field) => field.setAttribute("aria-invalid", "true"));
      formStatus.textContent = "Please correct the highlighted fields before sending your request.";
      invalidFields[0].focus();
      return;
    }

    formStatus.textContent = "Sending your appointment request...";
    if (submitButton instanceof HTMLButtonElement) {
      submitButton.disabled = true;
    }

    try {
      const response = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(new FormData(bookingForm)).toString(),
      });

      if (!response.ok) {
        formStatus.textContent = "We couldn't send your request. Please try again or contact Ahbey directly.";
        return;
      }

      bookingForm.reset();
      updateAvailableTimes();
      if (submissionDialog instanceof HTMLDialogElement) {
        submissionDialog.showModal();
      } else {
        formStatus.classList.add("success");
        formStatus.textContent = "Your details have been sent to Ahbey Senior Salon. Please come at your preferred time to avoid inconvenience. Thank you!";
      }
    } catch (error) {
      console.error("Netlify form submission failed.", error);
      formStatus.textContent = "We couldn't send your request. Please check your connection and try again.";
    } finally {
      if (submitButton instanceof HTMLButtonElement) {
        submitButton.disabled = false;
      }
    }
  });
}
