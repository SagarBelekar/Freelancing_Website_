/**
 * FreelanceHub — Dashboard Vanilla JavaScript
 * Provides image upload previews and confirmation dialogs for destructive actions.
 */

(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    // 1. Live image preview for avatar/logo/portfolio uploads
    document.querySelectorAll("input[data-image-preview]").forEach(function (input) {
      input.addEventListener("change", function () {
        const previewId = input.getAttribute("data-image-preview");
        const previewEl = document.getElementById(previewId);
        if (!previewEl || !input.files || !input.files[0]) return;
        const reader = new FileReader();
        reader.onload = function (e) {
          previewEl.src = e.target.result;
          previewEl.classList.remove("d-none");
        };
        reader.readAsDataURL(input.files[0]);
      });
    });

    // 2. Confirm forms with data-confirm attribute
    document.querySelectorAll("form[data-confirm]").forEach(function (form) {
      form.addEventListener("submit", function (e) {
        const msg = form.getAttribute("data-confirm") || "Are you sure you want to continue?";
        if (!window.confirm(msg)) {
          e.preventDefault();
        }
      });
    });
  });
})();
