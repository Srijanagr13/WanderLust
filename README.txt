WANDERLUST FINAL SEED SCRIPT

1. Copy initData.js into your project root, beside app.js.
2. Check that .env has ATLASDB_URL for the same Atlas database shown in your screenshot.
3. Stop your app if it is running (Ctrl+C).
4. Run: node initData.js
5. Restart the app and visit /listings.

OWNER
The script uses the existing user with ObjectId:
6b10975b9ca1a4254eb886e7
(username shown in your screenshot: sami)

WHAT IT DOES
- Inserts the 12 demo listings that are missing.
- Updates the owner field on any of these 12 demo listings that already exist.
- Uses only fields supported by your uploaded models/listing.js:
  title, description, image.url, image.filename, price, location, country, reviews, owner.
- Does not include geometry because your Listing schema does not define it.
- Does not delete or change non-demo listings.

The script expects the model files at ./models/listing.js and ./models/user.js,
and expects the User model to be registered as "User".
