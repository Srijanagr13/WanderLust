const ExpressError = require("./utils/ExpressError.js");
const {
  listingSchema,
  reviewSchema,
  signupSchema,
  profileSchema,
  passwordChangeSchema,
} = require("./schema.js");
const User = require("./models/user.js");
const Listing = require("./models/listing.js");
const Review = require("./models/review.js");


// Signup form validation
module.exports.validateSignup = (req, res, next) => {
  const { error, value } = signupSchema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    const message = error.details
      .map((detail) => detail.message)
      .join(", ");

    req.flash("error", message);
    return res.redirect("/signup");
  }

  req.body = value;
  next();
};


// Validate profile details and check username availability.
module.exports.validateProfile = async (req, res, next) => {
  const { error, value } = profileSchema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    req.flash("error", error.details.map((detail) => detail.message).join(", "));
    return res.redirect("/profile/edit");
  }

  const existingUser = await User.findOne({
    username: value.username,
    _id: { $ne: req.user._id },
  });

  if (existingUser) {
    req.flash("error", "That username is already taken. Please choose another.");
    return res.redirect("/profile/edit");
  }

  req.body = value;
  next();
};

// Allow only JPG/JPEG and PNG profile photos.
module.exports.validateProfilePhoto = (req, res, next) => {
  if (!req.file) return next();

  const allowedTypes = ["image/jpeg", "image/png"];
  if (!allowedTypes.includes(req.file.mimetype)) {
    req.flash("error", "Please choose a JPG, PNG or JPEG image.");
    return res.redirect(req.path === "/photo" ? "/profile/edit" : "/profile/edit");
  }

  next();
};

// Validate the change-password form before calling Passport Local Mongoose.
module.exports.validatePasswordChange = (req, res, next) => {
  const { error, value } = passwordChangeSchema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    req.flash("error", error.details.map((detail) => detail.message).join(", "));
    return res.redirect("/profile/reset-password");
  }

  req.body = value;
  next();
};

// form validation func.
module.exports.validateListing = (req, res, next) => {
  let { error } = listingSchema.validate(req.body);
  console.log(error);
  if (error) {
    let err = error.details.map((el) => el.message).join(",");
    throw new ExpressError(404, err);
  } else {
    next();
  }
};

// form validation func.
module.exports.validateReview = (req, res, next) => {
  let { error } = reviewSchema.validate(req.body);
  console.log(error);
  if (error) {
    let err = error.details.map((el) => el.message).join(",");
    throw new ExpressError(400, err);
  } else {
    next();
  }
};

// authentication
module.exports.isLoggedIn = (req, res, next) => {
  if (!req.isAuthenticated()) {
    if (req.method === "GET") {
      req.session.redirectUrl = req.originalUrl;
    } else {
      req.session.redirectUrl = req.get("Referer") || "/listings";
    }

    req.flash("error", "Login to continue");
    return res.redirect("/login");
  }

  next();
};

module.exports.saveRedirectUrl = (req, res, next) => {
  if (req.session.redirectUrl) {
    res.locals.redirectUrl = req.session.redirectUrl;
  }
  next();
};

//listing authorization
module.exports.isOwner = async (req, res, next) => {
  let { id } = req.params;
  let listing = await Listing.findById(id);
  if (!listing || !listing.owner.equals(res.locals.currUser._id)) {
    req.flash("error", "Yor are not permitted!!");
    return res.redirect(`/listings/${id}`);
  }
  next();
};

// review authorization
module.exports.isReviewAuthor = async (req, res, next) => {
  let { id, reviewId } = req.params;
  let review = await Review.findById(reviewId);
  if (!review || !review.author._id.equals(res.locals.currUser._id)) {
    req.flash("error", "Yor are not permitted!!");
    return res.redirect(`/listings/${id}`);
  }
  next();
};
