/**
 * FreelanceHub — Main Vanilla JavaScript
 * Handles navbar elevation, CSRF helpers, password visibility toggles,
 * alert auto-dismiss, newsletter form handling, and interactive UX.
 */

(function () {
  "use strict";

  // Helper to read Django CSRF cookie for fetch() requests
  window.getCSRFToken = function () {
    const name = "csrftoken=";
    const decodedCookie = decodeURIComponent(document.cookie || "");
    const parts = decodedCookie.split(";");
    for (let i = 0; i < parts.length; i++) {
      let c = parts[i].trim();
      if (c.indexOf(name) === 0) {
        return c.substring(name.length, c.length);
      }
    }
    return "";
  };

  document.addEventListener("DOMContentLoaded", function () {
    // 1. Navbar scroll shadow
    const navbar = document.querySelector(".fh-navbar");
    if (navbar) {
      const onScroll = () => {
        if (window.scrollY > 12) {
          navbar.classList.add("scrolled");
        } else {
          navbar.classList.remove("scrolled");
        }
      };
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
    }

    // 2. Password show/hide toggles
    document.addEventListener("click", function (event) {
      const toggleBtn = event.target.closest("[data-toggle-password]");
      if (!toggleBtn) return;
      const targetId = toggleBtn.getAttribute("data-toggle-password");
      const input = document.getElementById(targetId);
      if (!input) return;
      const icon = toggleBtn.querySelector("i");
      if (input.type === "password") {
        input.type = "text";
        if (icon) {
          icon.classList.remove("bi-eye");
          icon.classList.add("bi-eye-slash");
        }
      } else {
        input.type = "password";
        if (icon) {
          icon.classList.remove("bi-eye-slash");
          icon.classList.add("bi-eye");
        }
      }
    });

    // 3. Auto-dismiss Django success/info flash alerts after 5s
    const alerts = document.querySelectorAll(".alert.fh-auto-dismiss");
    alerts.forEach(function (alertEl) {
      window.setTimeout(function () {
        if (typeof bootstrap !== "undefined" && bootstrap.Alert) {
          const instance = bootstrap.Alert.getOrCreateInstance(alertEl);
          instance.close();
        }
      }, 5000);
    });

    // 4. Role selection card highlight on registration form
    const roleInputs = document.querySelectorAll('input[name="role"].btn-check');
    roleInputs.forEach(function (radio) {
      radio.addEventListener("change", function () {
        document.querySelectorAll(".fh-role-option").forEach((el) => el.classList.remove("active"));
        const label = document.querySelector('label[for="' + radio.id + '"]');
        if (label) label.classList.add("active");
      });
    });

    // 5. Newsletter form client-side validation & feedback
    const newsletterForms = document.querySelectorAll(".fh-newsletter-form");
    newsletterForms.forEach(function (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        const emailInput = form.querySelector('input[type="email"]');
        const feedback = form.querySelector(".fh-newsletter-feedback");
        const email = emailInput ? emailInput.value.trim() : "";
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          if (feedback) {
            feedback.textContent = "Please enter a valid email address.";
            feedback.className = "fh-newsletter-feedback small text-warning mt-2 d-block";
          }
          return;
        }
        if (feedback) {
          feedback.textContent = "Thanks for subscribing! Weekly project alerts will be sent to " + email + ".";
          feedback.className = "fh-newsletter-feedback small text-white mt-2 d-block opacity-90";
        }
        form.reset();
      });
    });
  });
})();
