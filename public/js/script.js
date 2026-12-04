(() => {
  "use strict";

  // Apply Bootstrap validation styles to forms that request custom validation.
  const forms = document.querySelectorAll(".needs-validation");

  Array.from(forms).forEach((form) => {
    form.addEventListener(
      "submit",
      (event) => {
        if (!form.checkValidity()) {
          event.preventDefault();
          event.stopPropagation();
        }

        form.classList.add("was-validated");
      },
      false,
    );
  });
})();

(() => {
  "use strict";

  const toggle = document.getElementById("themeToggle");
  if (!toggle) return;

  const icon = toggle.querySelector("i");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const updateToggle = () => {
    const isDark =
      document.documentElement.getAttribute("data-theme") === "dark";

    if (icon) {
      icon.classList.toggle("fa-sun", isDark);
      icon.classList.toggle("fa-moon", !isDark);
    }

    toggle.setAttribute(
      "aria-label",
      isDark ? "Switch to light mode" : "Switch to dark mode",
    );
    toggle.setAttribute(
      "title",
      isDark ? "Switch to light mode" : "Switch to dark mode",
    );
  };

  // Set the correct icon for the theme already applied in the document head.
  updateToggle();

  toggle.addEventListener("click", () => {
    const currentTheme = document.documentElement.getAttribute("data-theme");
    const nextTheme = currentTheme === "dark" ? "light" : "dark";

    const root = document.documentElement;

    root.classList.add("theme-transition");
    root.setAttribute("data-theme", nextTheme);

    setTimeout(() => {
      root.classList.remove("theme-transition");
    }, 550);

    try {
      localStorage.setItem("wanderlust-theme", nextTheme);
    } catch (error) {
      // The theme still works for this page if browser storage is unavailable.
    }

    updateToggle();

    // Rotate and gently scale the icon as it changes from sun to moon or back.
    if (icon && !reduceMotion.matches && typeof icon.animate === "function") {
      icon.animate(
        [
          { transform: "rotate(0deg) scale(1)", opacity: 1 },
          { transform: "rotate(180deg) scale(0.65)", opacity: 0.65 },
          { transform: "rotate(360deg) scale(1)", opacity: 1 },
        ],
        {
          duration: 1400,
          easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
        },
      );
    }
  });
})();
