const mongoose = require("mongoose");
const initData = require("./data.js");
const listing = require("../models/listing.js");

/*             db connection             */
const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";

async function main() {
  await mongoose.connect(MONGO_URL);
}

main()
  .then(() => {
    console.log("connected to db");
  })
  .catch((err) => {
    console.log(err);
  });

/*             db connection             */

const initDB = async () => {
  await listing.deleteMany({});
  initData.data = initData.data.map((obj) => ({
    ...obj,
    owner: "6b0cd11d2f53d1846f44cba5",
  }));
  await listing.insertMany(initData.data);
  console.log("saved");
};

initDB();
