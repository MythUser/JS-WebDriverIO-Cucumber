// routes/orders.js
const express = require("express");
const router = express.Router();

/**
 * POST /api/orders
 * Body: { user_id, street?, city?, state?, zip? }
 * - Computes total from the user's cart_items (prefers product price).
 * - Inserts orders + order_items inside a transaction.
 * - Clears the cart on success.
 */
router.post("/", async (req, res) => {
  const { user_id, street, city, state, zip } = req.body;
  if (!user_id) return res.status(400).json({ error: "user_id is required" });

  const conn = await req.db.promise().getConnection();
  try {
    await conn.beginTransaction();

    // 1) Read cart
    const cartSql = `
      SELECT ci.product_id,
             ci.quantity,
             COALESCE(p.price) AS price
      FROM cart_items ci
      LEFT JOIN products p ON p.id = ci.product_id
      WHERE ci.user_id = ?
    `;
    const [cartItems] = await conn.query(cartSql, [user_id]);
    if (!cartItems.length) {
      await conn.rollback();
      return res.status(400).json({ message: "Cart is empty" });
    }

    // 2) Compute total (2 decimals)
    const totalAmount = cartItems.reduce(
      (sum, it) => sum + Number(it.price || 0) * Number(it.quantity || 0),
      0
    );
    const totalFixed = Number(totalAmount.toFixed(2));

    // 3) Insert order with REAL total_amount
    const insertOrderSql = `
      INSERT INTO orders (user_id, total_amount, street, city, state, zip, created_at)
      VALUES (?, ?, ?, ?, ?, ?, NOW())
    `;
    const [orderRes] = await conn.query(insertOrderSql, [
      user_id,
      totalFixed,
      street || null,
      city || null,
      state || null,
      zip || null,
    ]);
    const orderId = orderRes.insertId;

    // 4) Insert order_items
    const values = cartItems.map((it) => [orderId, it.product_id, it.quantity, it.price]);
    await conn.query(
      "INSERT INTO order_items (order_id, product_id, quantity, price) VALUES ?",
      [values]
    );

    // 5) Clear cart
    await conn.query("DELETE FROM cart_items WHERE user_id = ?", [user_id]);

    await conn.commit();
    return res.status(201).json({
      message: "Order placed successfully",
      orderId,
      total_amount: totalFixed,
    });
  } catch (err) {
    await conn.rollback();
    console.error("Place order failed:", err);
    return res.status(500).json({ error: "Failed to place order", details: err.message });
  } finally {
    conn.release();
  }
});

module.exports = router;
