
require("dotenv").config();

const mongoose = require("mongoose");
const readline = require("readline/promises");
const User = require("./models/User");

async function makeAdmin() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  try {
    await mongoose.connect(process.env.MONGO_URI);

    const email = (
      await rl.question("Enter your registered email: ")
    ).trim().toLowerCase();

    const user = await User.findOneAndUpdate(
      { email },
      { role: "admin" },
      { new: true }
    );

    if (!user) {
      console.log("User not found. Please check the email.");
    } else {
      console.log("Admin account created successfully!");
      console.log("Name:", user.name);
      console.log("Role:", user.role);
    }
  } catch (error) {
    console.error("Error:", error.message);
  } finally {
    rl.close();
    await mongoose.disconnect();
  }
}

makeAdmin();
