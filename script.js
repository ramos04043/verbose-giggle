document.addEventListener("DOMContentLoaded", () => {
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  const utmFields = [
    "utm_source",
    "utm_medium",
    "utm_campaign",
    "utm_content",
    "utm_term",
  ];
  const params = new URLSearchParams(window.location.search);
  utmFields.forEach((key) => {
    const el = /** @type {HTMLInputElement | null} */ (document.getElementById(key));
    const value = params.get(key);
    if (el && value) el.value = value;
  });

  document.querySelectorAll("[data-scroll-target]").forEach((btn) => {
    btn.addEventListener("click", (event) => {
      const targetSelector = btn.getAttribute("data-scroll-target");
      const target = targetSelector ? document.querySelector(targetSelector) : null;
      if (target) {
        event.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  const form = document.getElementById("waitlist-form");
  const messageEl = document.getElementById("form-message");
  const successCard = document.getElementById("success-card");

  if (form && messageEl) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();

      const nameInput = /** @type {HTMLInputElement | null} */ (
        document.getElementById("name")
      );
      const emailInput = /** @type {HTMLInputElement | null} */ (
        document.getElementById("email")
      );

      const name = nameInput?.value.trim() ?? "";
      const email = emailInput?.value.trim() ?? "";

      if (!name || !email) {
        messageEl.textContent = "Please fill in your name and email to join the waitlist.";
        messageEl.classList.remove("form-message--success");
        messageEl.classList.add("form-message--error");
        return;
      }

      const formData = new FormData(form);

      messageEl.textContent = "Submitting your details…";
      messageEl.classList.remove("form-message--error", "form-message--success");

      fetch(form.action, {
        method: "POST",
        body: formData,
        headers: { Accept: "application/json" },
      })
        .then(async (response) => {
          const data = await response.json().catch(() => null);
          if (response.ok) {
            form.reset();
            messageEl.textContent = "";
            if (successCard) successCard.hidden = false;
            form.hidden = true;
          } else {
            const msg =
              data?.error ||
              data?.message ||
              (Array.isArray(data?.errors) && data.errors[0]?.message) ||
              "Something went wrong. Please try again.";
            throw new Error(msg);
          }
        })
        .catch((error) => {
          // If fetch is blocked (adblock/CORS/network), fall back to a plain HTML form POST.
          messageEl.textContent =
            (error?.message ? `${error.message} ` : "") +
            "Trying a backup submit…";
          messageEl.classList.remove("form-message--success");
          messageEl.classList.add("form-message--error");

          try {
            form.submit();
          } catch (submitError) {
            messageEl.textContent =
              "Unable to submit right now. Please try again in a moment.";
          }
        });
    });
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("animate-in");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.14,
    }
  );

  document
    .querySelectorAll(".animate-fade-up, .animate-fade-up-delayed")
    .forEach((el) => observer.observe(el));
});

