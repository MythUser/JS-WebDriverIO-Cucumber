const express = require("express");
const router = express.Router();

function mapRow(r) {
  return {
    id: r.id,
    product_id: r.product_id,
    name: r.name,
    price: Number(r.price || 0),     // from products.price
    quantity: Number(r.quantity || 0),
    description: r.description ?? null,
  };
}

function fetchCartForUser(db, userId, cb) {
  const sql = `
    SELECT
      ci.id,
      ci.product_id,
      p.name,
      COALESCE(p.price, 0) AS price,   -- ← ONLY product price
      ci.quantity,
      p.description
    FROM cart_items ci
    LEFT JOIN products p ON p.id = ci.product_id
    WHERE ci.user_id = ?
    ORDER BY ci.id DESC
  `;
  db.query(sql, [userId], (err, rows) => {
    if (err) return cb(err);
    const items = rows.map(mapRow);
    const total = items.reduce((s, it) => s + it.price * it.quantity, 0);
    cb(null, { items, total: Number(total.toFixed(2)) });
  });
}

// GET /api/cart?userId=17  -> { items, total }
router.get("/", (req, res) => {
  const userId = Number(req.query.userId);
  if (!Number.isInteger(userId) || userId <= 0) {
    return res.status(400).json({ error: "Invalid or missing userId" });
  }
  fetchCartForUser(req.db, userId, (err, data) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(data);
  });
});

// GET /api/cart/17  -> array (back-compat)
router.get("/:userId", (req, res) => {
  const userId = Number(req.params.userId);
  if (!Number.isInteger(userId) || userId <= 0) {
    return res.status(400).json({ error: "Invalid userId" });
  }
  fetchCartForUser(req.db, userId, (err, data) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(data.items);
  });
});

// POST /api/cart, DELETE unchanged from your version…
router.post("/", (req, res) => {
  const { user_id, product_id, quantity } = req.body;
  if (!user_id || !product_id || !Number.isInteger(Number(quantity))) {
    return res.status(400).json({ error: "user_id, product_id, and numeric quantity are required" });
  }
  const checkQuery = "SELECT id FROM cart_items WHERE user_id = ? AND product_id = ?";
  req.db.query(checkQuery, [user_id, product_id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length > 0) {
      const updateQuery = "UPDATE cart_items SET quantity = ? WHERE id = ?";
      req.db.query(updateQuery, [quantity, results[0].id], (err2) => {
        if (err2) return res.status(500).json({ error: err2.message });
        res.json({ message: "Cart item updated" });
      });
    } else {
      const insertQuery = "INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)";
      req.db.query(insertQuery, [user_id, product_id, quantity], (err3) => {
        if (err3) return res.status(500).json({ error: err3.message });
        res.status(201).json({ message: "Cart item added" });
      });
    }
  });
});

router.delete("/:userId/:itemId", (req, res) => {
  const userId = Number(req.params.userId);
  const itemId = Number(req.params.itemId);
  if (!Number.isInteger(userId) || !Number.isInteger(itemId)) {
    return res.status(400).json({ error: "Invalid ids" });
  }
  const query = "DELETE FROM cart_items WHERE id = ? AND user_id = ?";
  req.db.query(query, [itemId, userId], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    if (result.affectedRows === 0) return res.status(404).json({ error: "Item not found" });
    res.json({ message: `Cart item removed for user ${userId}` });
  });
});

module.exports = router;
