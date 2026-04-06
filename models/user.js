const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  username: String,
  password: String,
  balance: { type: Number, default: 1000 },
  accountNumber: { type: String, default: () => Math.floor(1000000000 + Math.random() * 9000000000) }
});

module.exports = mongoose.model("User", userSchema);