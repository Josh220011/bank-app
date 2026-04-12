require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const cors = require("cors");
const axios = require("axios");
const Stripe = require("stripe");


const User = require("./models/User");
const Transaction = require("./models/Transaction");
const auth = require("./middleware/auth");

const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

const app = express();
app.use(express.json());
app.use(cors());
app.use(express.static("public"));

// MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.log(err));

// Register
app.post("/register", async (req, res) => {
  const { email, password } = req.body;
  const hashed = await bcrypt.hash(password, 10);
  const user = new User({ email, password: hashed });
  await user.save();
  res.json({ message: "User created" });
});

// Login
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check if body exists
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password required" });
    }

    // Find user
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({ error: "User not found" });
    }

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ error: "Invalid credentials" });
    }

    // Success
    res.json({
      message: "Login successful",
      user: {
        id: user._id,
        email: user.email
      } 

       // 🔑 CREATE TOKEN
    const token = jwt.sign(
      { id: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      message: "Login successful",
      token, // ✅ THIS IS WHAT YOU NEED
      user: {
        id: user._id,
        email: user.email
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
  
});

// Get profile
app.get("/profile", (req, res) => {
  res.json({
   message: "Profile accessed",
    user: req.user
  });
});

// Transfer
app.post("/transfer", auth, async (req, res) => {
  const { to, amount } = req.body;
  const sender = await User.findById(req.user.id);
  const receiver = await User.findOne({ username: to });
  if (!receiver) return res.status(400).json({ message: "User not found" });
  if (sender.balance < amount) return res.status(400).json({ message: "Insufficient funds" });

  sender.balance -= amount;
  receiver.balance += amount;
  await sender.save();
  await receiver.save();

  await Transaction.create({ from: sender.username, to, amount });
  res.json({ message: "Transfer successful" });
});

// Stripe USD funding
app.post("/fund-usd", auth, async (req, res) => {
  const { amount } = req.body;
  const paymentIntent = await stripe.paymentIntents.create({
    amount: amount * 100,
    currency: "usd"
  });
  res.json({ clientSecret: paymentIntent.client_secret });
});

//deposit
app.post("/deposit", auth, async (req, res) => {
  try {
    const { amount } = req.body;

    const user = await User.findById(req.user.id);

    user.balance += Number(amount);
    await user.save();

    res.json({
      message: "Deposit successful",
      balance: user.balance
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
//withdrawal
app.post("/withdraw", auth, async (req, res) => {
  try {
    const { amount } = req.body;

    const user = await User.findById(req.user.id);

    if (user.balance < amount) {
      return res.status(400).json({ error: "Insufficient funds" });
    }

    user.balance -= Number(amount);
    await user.save();

    res.json({
      message: "Withdrawal successful",
      balance: user.balance
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Coinbase crypto funding
app.post("/crypto-fund", auth, async (req, res) => {
  const response = await axios.post(
    "https://api.commerce.coinbase.com/charges",
    {
      name: "Wallet Funding",
      description: "Deposit crypto",
      pricing_type: "fixed_price",
      local_price: { amount: "50.00", currency: "USD" },
      metadata: { username: req.user.username }
    },
    { headers: { "X-CC-Api-Key": process.env.COINBASE_API_KEY, "Content-Type": "application/json" } }
  );
  res.json(response.data);
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});