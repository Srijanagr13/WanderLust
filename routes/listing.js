const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const multer = require("multer");
const { storage } = require("../cloudConfig.js");
const upload = multer({ storage });
const { isLoggedIn, isOwner, validateListing } = require("../middlewares.js");

const listingController = require("../controllers/listing.js");

router
  .route("/")
  .get(wrapAsync(listingController.index)) /* Index route */
  .post(
    isLoggedIn,
    upload.single("listing[image]"),
    validateListing,
    wrapAsync(listingController.addListing),
  ); /* Create route */

router.get("/new", isLoggedIn, listingController.newForm);

router
  .route("/:id")
  .get(wrapAsync(listingController.show)) /* Show route */
  .put(
    isLoggedIn,
    isOwner,
    upload.single("listing[image]"),
    validateListing,
    wrapAsync(listingController.editListing),
  ) /* Edit route */
  .delete(
    isLoggedIn,
    isOwner,
    wrapAsync(listingController.delete),
  ); /* Delete route */

/* Update route */
router.get(
  "/:id/edit",
  isLoggedIn,
  isOwner,
  wrapAsync(listingController.editForm),
);

module.exports = router;
