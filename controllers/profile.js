const Listing = require("../models/listing.js");
const User = require("../models/user.js");
const { cloudinary } = require("../cloudConfig.js");

// Render the signed-in user's profile overview.
module.exports.show = async (req, res) => {
  const listingCount = await Listing.countDocuments({ owner: req.user._id });

  res.render("users/profile.ejs", {
    activeSection: "overview",
    listingCount,
    userListings: [],
  });
};

// Render only listings created by the signed-in user.
module.exports.showListings = async (req, res) => {
  const userListings = await Listing.find({ owner: req.user._id }).sort({
    _id: -1,
  });

  res.render("users/profile.ejs", {
    activeSection: "listings",
    listingCount: userListings.length,
    userListings,
  });
};

// Render the account details form.
module.exports.editForm = (req, res) => {
  res.render("users/editProfile.ejs");
};

// Upload the image buffer to Cloudinary after the profile form passes validation.
const uploadProfilePhoto = (buffer) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "wanderlust_DEV", resource_type: "image" },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      },
    );
    stream.end(buffer);
  });

// Update account details and an optional profile photo in one submission.
module.exports.update = async (req, res) => {
  const username = String(req.body.username || "").trim();
  const email = String(req.body.email || "")
    .trim()
    .toLowerCase();
  const removePhoto = req.body.removePhoto === "true";

  if (!username || !email) {
    req.flash("error", "Username and email are required.");
    return res.redirect("/profile/edit");
  }

  if (
    !/^[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Z0-9](?:[A-Z0-9-]*[A-Z0-9])?(?:\.[A-Z0-9](?:[A-Z0-9-]*[A-Z0-9])?)+$/i.test(
      email,
    )
  ) {
    req.flash("error", "Please enter a valid email address.");
    return res.redirect("/profile/edit");
  }

  const existingUser = await User.findOne({
    username,
    _id: { $ne: req.user._id },
  });

  if (existingUser) {
    req.flash(
      "error",
      "That username is already taken. Please choose another.",
    );
    return res.redirect("/profile/edit");
  }

  const previousPhoto = req.user.image && { ...req.user.image };
  let uploadedPhoto = null;

  if (req.file) {
    const allowedTypes = ["image/jpeg", "image/png", "image/jpg"];
    if (!allowedTypes.includes(req.file.mimetype)) {
      req.flash("error", "Please choose a JPG, PNG or WEBP image.");
      return res.redirect("/profile/edit");
    }

    // This is the first point at which the selected image is uploaded.
    uploadedPhoto = await uploadProfilePhoto(req.file.buffer);
    req.user.image = {
      url: uploadedPhoto.secure_url,
      filename: uploadedPhoto.public_id,
    };
  } else if (removePhoto) {
    req.user.set("image", undefined);
  }

  req.user.username = username;
  req.user.email = email;

  try {
    await req.user.save();
  } catch (error) {
    if (uploadedPhoto) {
      await cloudinary.uploader.destroy(uploadedPhoto.public_id);
    }
    throw error;
  }

  // Delete the previous Cloudinary image only after the database save succeeds.
  if (
    (uploadedPhoto || removePhoto) &&
    previousPhoto &&
    previousPhoto.filename
  ) {
    await cloudinary.uploader.destroy(previousPhoto.filename);
  }

  req.flash("success", "Your profile details have been updated.");
  res.redirect("/profile");
};

// Retained for compatibility with any older photo endpoints.
module.exports.updatePhoto = async (req, res) => {
  if (!req.file) {
    req.flash("error", "Please choose an image to upload.");
    return res.redirect("/profile/edit");
  }

  const result = await uploadProfilePhoto(req.file.buffer);
  const previousPhoto = req.user.image && { ...req.user.image };
  req.user.image = { url: result.secure_url, filename: result.public_id };
  await req.user.save();

  if (previousPhoto && previousPhoto.filename) {
    await cloudinary.uploader.destroy(previousPhoto.filename);
  }

  req.flash("success", "Your profile photo has been updated.");
  res.redirect("/profile/edit");
};

module.exports.removePhoto = async (req, res) => {
  const previousPhoto = req.user.image && { ...req.user.image };
  req.user.set("image", undefined);
  await req.user.save();

  if (previousPhoto && previousPhoto.filename) {
    await cloudinary.uploader.destroy(previousPhoto.filename);
  }

  req.flash("success", "Your profile photo has been removed.");
  res.redirect("/profile/edit");
};

module.exports.resetPasswordForm = (req, res) => {
  res.render("users/resetPassForm.ejs");
};

module.exports.updatePassword = async (req, res) => {
  const currentPassword = req.body.currentPassword;
  const newPassword = req.body.newPassword;
  const confirmPassword = req.body.confirmPassword;

  if (!currentPassword || !newPassword || !confirmPassword) {
    req.flash("error", "Please fill in all password fields.");
    return res.redirect("/profile/reset-password");
  }

  if (newPassword.length < 8) {
    req.flash("error", "Your new password must be at least 8 characters long.");
    return res.redirect("/profile/reset-password");
  }

  if (newPassword !== confirmPassword) {
    req.flash("error", "New password and confirmation do not match.");
    return res.redirect("/profile/reset-password");
  }
  try {
    await req.user.changePassword(currentPassword, newPassword);

    req.flash("success", "Password changed successfully.");
    return res.redirect("/profile");
  } catch (error) {
    if (error.name === "IncorrectPasswordError") {
      req.flash("error", "Your current password is incorrect.");
      return res.redirect("/profile/reset-password");
    }

    throw error;
  }
};
