// Client-side validation for the change-password form.
document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector("#reset-password-form");
  if (!form) return;

  const currentPassword = form.querySelector("#current-password");
  const newPassword = form.querySelector("#new-password");
  const confirmPassword = form.querySelector("#confirm-password");

  const getFeedback = (input, type) => {
    return input.closest(".wander-profile-edit-field")?.querySelector(`.${type}-feedback`);
  };

  const showError = (input, message) => {
    const invalidFeedback = getFeedback(input, "invalid");
    const validFeedback = getFeedback(input, "valid");

    input.classList.add("is-invalid");
    input.classList.remove("is-valid");

    if (invalidFeedback) {
      invalidFeedback.textContent = message;
      invalidFeedback.classList.add("d-block");
    }

    validFeedback?.classList.remove("d-block");
  };

  const showValid = (input) => {
    const invalidFeedback = getFeedback(input, "invalid");
    const validFeedback = getFeedback(input, "valid");

    input.classList.remove("is-invalid");
    input.classList.add("is-valid");

    invalidFeedback?.classList.remove("d-block");
    validFeedback?.classList.add("d-block");
  };

  const validateCurrentPassword = () => {
    if (!currentPassword.value.trim()) {
      showError(currentPassword, "Please enter your current password.");
      return false;
    }

    showValid(currentPassword);
    return true;
  };

  const validateNewPassword = () => {
    if (!newPassword.value) {
      showError(newPassword, "Please enter a new password.");
      return false;
    }

    if (newPassword.value.length < 8) {
      showError(newPassword, "New password must be at least 8 characters long.");
      return false;
    }

    showValid(newPassword);
    return true;
  };

  const validateConfirmPassword = () => {
    if (!confirmPassword.value) {
      showError(confirmPassword, "Please confirm your new password.");
      return false;
    }

    if (newPassword.value !== confirmPassword.value) {
      showError(confirmPassword, "Passwords do not match.");
      return false;
    }

    showValid(confirmPassword);
    return true;
  };

  const fields = [currentPassword, newPassword, confirmPassword];

  fields.forEach((input) => {
    input.addEventListener("input", () => {
      if (input === currentPassword) {
        validateCurrentPassword();
      } else if (input === newPassword) {
        validateNewPassword();

        if (confirmPassword.value) {
          validateConfirmPassword();
        }
      } else {
        validateConfirmPassword();
      }
    });

    input.addEventListener("blur", () => {
      if (input.value || form.classList.contains("was-submitted")) {
        if (input === currentPassword) validateCurrentPassword();
        if (input === newPassword) validateNewPassword();
        if (input === confirmPassword) validateConfirmPassword();
      }
    });
  });

  form.addEventListener("submit", (event) => {
    form.classList.add("was-submitted");

    const isCurrentPasswordValid = validateCurrentPassword();
    const isNewPasswordValid = validateNewPassword();
    const isConfirmPasswordValid = validateConfirmPassword();

    if (!isCurrentPasswordValid || !isNewPasswordValid || !isConfirmPasswordValid) {
      event.preventDefault();
      form.querySelector(".is-invalid")?.focus();
    }
  });
});
