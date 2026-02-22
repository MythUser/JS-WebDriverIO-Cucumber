const express = require("express");
const router = express.Router();
const requireRole = require("../middleware/requireRole");

router.use(requireRole("admin"));

// Create product
router.post("/products", (req, res) => {
  const { name, description, price, image_url, stock } = req.body;
  const query = "INSERT INTO products (name, description, price, image_url, stock) VALUES (?, ?, ?, ?, ?)";
  req.db.query(query, [name, description, price, image_url, stock], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({ message: "Product created", productId: result.insertId });
  });
});

// Update product
router.put("/product/:id", (req, res) => {
  const { name, description, price, image_url, stock } = req.body;
  const query = "UPDATE products SET name = ?, description = ?, price = ?, image_url = ?, stock = ? WHERE id = ?";
  req.db.query(query, [name, description, price, image_url, stock, req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Product updated" });
  });
});

// Delete product
router.delete("/product/:id", (req, res) => {
  const query = "DELETE FROM products WHERE id = ?";
  req.db.query(query, [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Product deleted" });
  });
});

// Get all products (admin)
router.get("/products", (req, res) => {
  req.db.query("SELECT * FROM products", (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

module.exports = router;