
// Signup form validation: required fields, email format, and password confirmation.
document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector("#signup-form");
  if (!form) return;

  const password = form.querySelector("#signup-password");
  const confirmPassword = form.querySelector("#signup-confirm-password");

  const getFeedback = (input) => {
    return input.closest(".auth-field")?.querySelector(".invalid-feedback");
  };

  const showFieldError = (input, message) => {
    const feedback = getFeedback(input);

    input.classList.add("is-invalid");
    input.classList.remove("is-valid");

    if (feedback) {
      if (message) feedback.textContent = message;
      feedback.classList.add("d-block");
    }
  };

  const clearFieldError = (input) => {
    const feedback = getFeedback(input);

    input.classList.remove("is-invalid");
    input.classList.add("is-valid");

    if (feedback) {
      feedback.classList.remove("d-block");
    }
  };

  const validateRequiredField = (input) => {
    if (!input.value.trim()) {
      const message = input.type === "email"
        ? "Please enter an email address."
        : input === confirmPassword
          ? "Please re-enter your password."
          : input === password
            ? "Please enter a password."
            : "This field can't be empty.";

      showFieldError(input, message);
      return false;
    }

    if (input === password && input.value.length < 8) {
      showFieldError(
        input,
        "Password must be at least 8 characters long."
      );
      return false;
    }

    if (input.type === "email" && !input.validity.valid) {
      showFieldError(input, "Please enter a valid email address.");
      return false;
    }

    clearFieldError(input);
    return true;
  };

  const validatePasswordMatch = () => {
    if (!confirmPassword.value) {
      showFieldError(
        confirmPassword,
        "Please re-enter your password."
      );
      return false;
    }

    if (password.value !== confirmPassword.value) {
      showFieldError(confirmPassword, "Passwords do not match.");
      return false;
    }

    clearFieldError(confirmPassword);
    return true;
  };

  const validateForm = () => {
    let isValid = true;
    const requiredInputs = [...form.querySelectorAll("input[required]")];

    requiredInputs.forEach((input) => {
      if (!validateRequiredField(input)) {
        isValid = false;
      }
    });

    if (password.value && confirmPassword.value) {
      if (!validatePasswordMatch()) {
        isValid = false;
      }
    }

    return isValid;
  };

  form.querySelectorAll("input[required]").forEach((input) => {
    input.addEventListener("input", () => {
      validateRequiredField(input);

      if (
        (input === password || input === confirmPassword) &&
        confirmPassword.value
      ) {
        validatePasswordMatch();
      }
    });

    input.addEventListener("blur", () => {
      if (input.value || form.classList.contains("was-submitted")) {
        validateRequiredField(input);
      }
    });
  });

  form.addEventListener("submit", (event) => {
    form.classList.add("was-submitted");

    if (!validateForm()) {
      event.preventDefault();
      form.querySelector(".is-invalid")?.focus();
    }
  });
});
