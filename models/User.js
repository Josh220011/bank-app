const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  balance: { type: Number, default: 0 }
});

module.exports = mongoose.model("User", userSchema);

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
//withdraw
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
});