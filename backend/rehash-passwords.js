// rehash-passwords.js
// Run this once from your backend project folder:
//   node rehash-passwords.js
//
// It connects to your MongoDB, finds every user, and re-hashes their
// password with bcrypt (same way your Mongoose pre-save hook does).
// Safe to run multiple times EXCEPT it will re-hash already-hashed
// passwords too — so only run it once, right after seeding.

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

// ⚠️ Replace this with your actual MongoDB connection string
// (same one you use in your server.js / db config file)
const MONGO_URI = "mongodb://127.0.0.1:27017/classAdminApp";

async function run() {
  await mongoose.connect(MONGO_URI);
  console.log("Connected to MongoDB");

  const db = mongoose.connection.db;
  const users = db.collection("users");

  const allUsers = await users.find({}).toArray();
  console.log(`Found ${allUsers.length} users`);

  let updated = 0;

  for (const user of allUsers) {
    // Skip if it already looks like a bcrypt hash (starts with $2a$, $2b$, or $2y$)
    if (/^\$2[aby]\$/.test(user.password)) {
      continue;
    }

    const hashed = await bcrypt.hash(user.password, 12);

    await users.updateOne(
      { _id: user._id },
      { $set: { password: hashed } }
    );

    updated++;
    console.log(`Hashed password for: ${user.email}`);
  }

  console.log(`Done. Updated ${updated} user(s).`);
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error("Error:", err);
  process.exit(1);
});