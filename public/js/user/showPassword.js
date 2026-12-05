// to show password
document.addEventListener("click", (event) => {
  const toggleButton = event.target.closest("[data-toggle-password]");

  if (!toggleButton) return;

  const targetSelector = toggleButton.dataset.target;
  let passwordInput = null;

  if (targetSelector) {
    try {
      passwordInput = document.querySelector(targetSelector);
    } catch (error) {
      console.error("Invalid password toggle target selector:", targetSelector);
      return;
    }
  } else {
    // Optional fallback: find the password input in the same wrapper.
    passwordInput = toggleButton
      .closest(".password-wrapper")
      ?.querySelector('input[type="password"], input[type="text"]');
  }

  if (
    !passwordInput ||
    !["password", "text"].includes(passwordInput.type)
  ) {
    console.warn("Password toggle could not find its target input.");
    return;
  }

  const shouldShowPassword = passwordInput.type === "password";
  passwordInput.type = shouldShowPassword ? "text" : "password";

  toggleButton.innerHTML = shouldShowPassword
    ? '<i class="fa-regular fa-eye-slash" aria-hidden="true"></i>'
    : '<i class="fa-regular fa-eye" aria-hidden="true"></i>';

  toggleButton.setAttribute(
    "aria-label",
    shouldShowPassword ? "Hide password" : "Show password"
  );

  toggleButton.setAttribute(
    "aria-pressed",
    shouldShowPassword ? "true" : "false"
  );
});
