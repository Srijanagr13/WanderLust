const User = require("../models/user.js");

module.exports.signupForm=(req, res) => {
  res.render("users/signup.ejs");
}

module.exports.signup=async (req, res, next) => {
    try {
      let { username, email, password } = req.body;
      let newUser = new User({ email, username });
      let registeredUser = await User.register(newUser, password);
      req.login(registeredUser, (err) => {
        if (err) {
          return next(err);
        }
        req.flash("success", "registration successful!");
        res.redirect("/wanderlust/listings");
      });
    } catch (err) {
      req.flash("error", err.message);
      res.redirect("/wanderlust/signup");
    }
  }

module.exports.loginForm=(req, res) => {
  if (req.query.returnTo && req.query.returnTo.startsWith("/wanderlust/listings/")) {
    req.session.redirectUrl = req.query.returnTo;
  }
  res.render("users/login.ejs");
}

module.exports.login=async (req, res) => {
    req.flash("success", "successfully logged in to Wanderlust!");
    let redirectUrl = res.locals.redirectUrl || "/wanderlust/listings";
    res.redirect(redirectUrl);
  }

module.exports.logout=(req, res, next) => {
  req.logout((err) => {
    if (err) {
      next(err);
    }
    req.flash("success", "successfully logged out!");
    res.redirect("/wanderlust/listings");
  });
}
