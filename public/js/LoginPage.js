const password = document.querySelector("#password");
const togglePassword = document.querySelector("#togglePassword");

togglePassword.addEventListener("click", function () {
  if (password.type === "password") {
    password.type = "text";
    this.innerHTML = '<i class="fa-regular fa-eye-slash"></i>';
  } else {
    password.type = "password";
    this.innerHTML = '<i class="fa-regular fa-eye"></i>';
  }
});
