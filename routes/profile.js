const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const {
  isLoggedIn,
  validateProfile,
  validateProfilePhoto,
  validatePasswordChange,
} = require("../middlewares.js");
const profileController = require("../controllers/profile.js");
const multer = require("multer");
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

// Both profile pages are private and require an authenticated user.
router.route("/").get(isLoggedIn, wrapAsync(profileController.show));

router.post(
  "/",
  isLoggedIn,
  upload.single("image"),
  wrapAsync(validateProfile),
  validateProfilePhoto,
  wrapAsync(profileController.update),
);

router.get("/listings", isLoggedIn, wrapAsync(profileController.showListings));
router.get("/edit", isLoggedIn, profileController.editForm);

router
  .route("/photo")
  .post(
    isLoggedIn,
    upload.single("image"),
    validateProfilePhoto,
    wrapAsync(profileController.updatePhoto),
  )
  .delete(isLoggedIn, wrapAsync(profileController.removePhoto));

router.get("/reset-password", isLoggedIn, profileController.resetPasswordForm);

router.post(
  "/reset-password",
  isLoggedIn,
  validatePasswordChange,
  wrapAsync(profileController.updatePassword),
);

module.exports = router;
