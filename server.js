const express = require("express");
const Razorpay = require("razorpay");
const cors = require("cors");
const crypto = require("crypto");

const app = express();
app.use(cors({ origin: "https://a72082272-prog.github.io" }));
app.use(express.json());

app.get("/", (req, res) => res.send("NeoPay Backend Running"));

app.post("/create-order", async (req, res) => {
  try {
    const rupees = Number(req.body.amount);
    if (!Number.isInteger(rupees) || rupees < 1 || rupees > 5000) {
      return res.status(400).json({ error: "Amount must be a whole number from 1 to 5000" });
    }
    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET
    });
    const order = await razorpay.orders.create({
      amount: rupees * 100,
      currency: "INR",
      receipt: "neopay_" + Date.now()
    });
    res.json({ order_id: order.id, amount: order.amount, key: process.env.RAZORPAY_KEY_ID });
  } catch (e) {
    res.status(500).json({ error: "Order creation failed" });
  }
});

app.post("/verify-payment", (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
  const expected = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(razorpay_order_id + "|" + razorpay_payment_id)
    .digest("hex");
  res.json({ ok: expected === razorpay_signature });
});

app.listen(process.env.PORT || 3000, () => console.log("NeoPay Backend Running"));server.js
