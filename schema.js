let Joi = require("joi");

module.exports.listingSchema = Joi.object({
  listing: Joi.object({
    title: Joi.string().required(),
    price: Joi.number().required().min(0),
    location: Joi.string().required(),
    description: Joi.string().required(),
    country: Joi.string().required(),
    image: Joi.string().allow("", null),
  }).required(),
});

module.exports.reviewSchema = Joi.object({
  review: Joi.object({
    rating: Joi.number().required().min(1).max(5),
    comment: Joi.string().required(),
  }).required(),
});


module.exports.signupSchema = Joi.object({
  username: Joi.string().trim().min(3).required().messages({
    "string.empty": "Username is required.",
    "string.min": "Username must be at least 3 characters long.",
    "any.required": "Username is required.",
  }),
  email: Joi.string().trim().email().required().messages({
    "string.empty": "Email is required.",
    "string.email": "Please enter a valid email address.",
    "any.required": "Email is required.",
  }),
  password: Joi.string().min(8).required().messages({
    "string.empty": "Password is required.",
    "string.min": "Password must be at least 8 characters long.",
    "any.required": "Password is required.",
  }),
  confirmPassword: Joi.string().valid(Joi.ref("password")).required().messages({
    "string.empty": "Please re-enter your password.",
    "any.only": "Passwords do not match.",
    "any.required": "Please re-enter your password.",
  }),
}).unknown(false);

// Profile details form
module.exports.profileSchema = Joi.object({
  username: Joi.string().trim().required().messages({
    "string.empty": "Username is required.",
    "any.required": "Username is required.",
  }),
  email: Joi.string().trim().email().lowercase().required().messages({
    "string.empty": "Email is required.",
    "string.email": "Please enter a valid email address.",
    "any.required": "Email is required.",
  }),
  removePhoto: Joi.string().valid("true", "false").optional(),
}).unknown(false);

// Change password form
module.exports.passwordChangeSchema = Joi.object({
  currentPassword: Joi.string().required().messages({
    "string.empty": "Please enter your current password.",
    "any.required": "Please enter your current password.",
  }),
  newPassword: Joi.string().min(8).required().messages({
    "string.empty": "Please enter a new password.",
    "string.min": "Your new password must be at least 8 characters long.",
    "any.required": "Please enter a new password.",
  }),
  confirmPassword: Joi.string().valid(Joi.ref("newPassword")).required().messages({
    "string.empty": "Please confirm your new password.",
    "any.only": "New password and confirmation do not match.",
    "any.required": "Please confirm your new password.",
  }),
}).unknown(false);
