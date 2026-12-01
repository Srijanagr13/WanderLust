const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const passport = require("passport");

const { saveRedirectUrl } = require("../middlewares.js");

const userController = require("../controllers/user.js");

// signUp route
router.get("/signup", userController.signupForm);

router.post("/signup", wrapAsync(userController.signup));

// login route
router.get("/login", userController.loginForm);

router.post(
  "/login",
  saveRedirectUrl,
  passport.authenticate("local", {
    failureRedirect: "/wanderlust/login",
    failureFlash: true,
  }),
  wrapAsync(userController.login),
);

// logout route
router.post("/logout", userController.logout);

module.exports = router;
