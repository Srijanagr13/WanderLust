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
  const { username, email } = req.body;
  const removePhoto = req.body.removePhoto === "true";

  const previousPhoto = req.user.image && { ...req.user.image };
  let uploadedPhoto = null;

  if (req.file) {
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
  const { currentPassword, newPassword } = req.body;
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
