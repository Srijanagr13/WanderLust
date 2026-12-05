const ExpressError = require("./utils/ExpressError.js");
const { listingSchema, reviewSchema, signupSchema } = require("./schema.js");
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
