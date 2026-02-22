const express = require("express");
const router = express.Router();
const requireRole = require("../middleware/requireRole");

router.use(requireRole("admin"));

router.get("/orders", (req, res) => {
  const query = `
    SELECT 
      o.id AS order_id,
      u.name AS customer_name,
      o.created_at,
      o.total_amount,
      GROUP_CONCAT(CONCAT(p.name, ' x', oi.quantity) SEPARATOR ', ') AS items
    FROM orders o
    JOIN users u ON o.user_id = u.id
    JOIN order_items oi ON o.id = oi.order_id
    JOIN products p ON oi.product_id = p.id
    GROUP BY o.id
    ORDER BY o.created_at DESC
  `;

  req.db.query(query, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

module.exports = router;