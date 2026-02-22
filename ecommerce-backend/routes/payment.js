const express = require("express");
const router = express.Router();
const nodemailer = require("nodemailer");

// Simulated payment endpoint
router.post("/", (req, res) => {
  const { user_id, total_amount } = req.body;
  if (!user_id || !total_amount) {
    return res.status(400).json({ error: "Missing user_id or total_amount" });
  }

  const createOrderQuery = "INSERT INTO orders (user_id, total_amount) VALUES (?, ?)";
  req.db.query(createOrderQuery, [user_id, total_amount], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });

    const orderId = result.insertId;

    const fetchCartQuery = `
      SELECT c.product_id, c.quantity, p.price, p.name, u.email
      FROM cart_items c
      JOIN products p ON c.product_id = p.id
      JOIN users u ON u.id = c.user_id
      WHERE c.user_id = ?
    `;
    req.db.query(fetchCartQuery, [user_id], (err2, items) => {
      if (err2) return res.status(500).json({ error: err2.message });

      const insertItems = items.map(item => [
        orderId, item.product_id, item.quantity, item.price
      ]);

      const insertQuery = "INSERT INTO order_items (order_id, product_id, quantity, price) VALUES ?";
      req.db.query(insertQuery, [insertItems], (err3) => {
        if (err3) return res.status(500).json({ error: err3.message });

        // Clear cart
        req.db.query("DELETE FROM cart_items WHERE user_id = ?", [user_id]);

        // Send confirmation email
        const email = items[0]?.email;
        const transporter = nodemailer.createTransport({
          service: "gmail",
          auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
          }
        });

        const itemList = items.map(i => `${i.name} x${i.quantity}`).join(", ");

        const mailOptions = {
          from: process.env.EMAIL_USER,
          to: email,
          subject: "Order Confirmation",
          text: `Thank you for your order!

Order ID: ${orderId}
Items: ${itemList}
Total: ₹${total_amount}`
        };

        transporter.sendMail(mailOptions, (emailErr) => {
          if (emailErr) {
            console.error("Failed to send email:", emailErr);
          }
          res.json({ success: true, order_id: orderId });
        });
      });
    });
  });
});

module.exports = router;