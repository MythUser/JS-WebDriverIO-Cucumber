const express = require("express");
const router = express.Router();

/**
 * Update user profile (name, email)
 */
router.put("/users/:id", (req, res) => {
  const { name, email } = req.body;
  const { id } = req.params;

  if (!name || !email) {
    return res.status(400).json({ error: "Name and email are required." });
  }

  const query = "UPDATE users SET name = ?, email = ? WHERE id = ?";
  req.db.query(query, [name, email, id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    // Return the updated fields (you can SELECT to return full user if needed)
    res.json({ id: Number(id), name, email });
  });
});

/**
 * Get all addresses for a user (default first)
 */
router.get("/users/:userId/addresses", (req, res) => {
  const { userId } = req.params;
  const sql = `
    SELECT id, user_id, full_name, line1, line2, city, state, postal_code, country, phone, is_default
    FROM addresses
    WHERE user_id = ?
    ORDER BY is_default DESC, id DESC
  `;
  req.db.query(sql, [userId], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows || []);
  });
});

/**
 * Create a new address for a user.
 * If it's the first address, mark it as default.
 */
router.post("/users/:userId/addresses", (req, res) => {
  const { userId } = req.params;
  const {
    full_name = "",
    line1 = "",
    line2 = "",
    city = "",
    state = "",
    postal_code = "",
    country = "",
    phone = "",
  } = req.body;

  const countSql = "SELECT COUNT(*) AS cnt FROM addresses WHERE user_id = ?";
  req.db.query(countSql, [userId], (err, countRows) => {
    if (err) return res.status(500).json({ error: err.message });

    const isDefault = (countRows?.[0]?.cnt || 0) === 0 ? 1 : 0;

    const insertSql = `
      INSERT INTO addresses
      (user_id, full_name, line1, line2, city, state, postal_code, country, phone, is_default)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const vals = [
      userId,
      full_name,
      line1,
      line2,
      city,
      state,
      postal_code,
      country,
      phone,
      isDefault,
    ];

    req.db.query(insertSql, vals, (err2, result) => {
      if (err2) return res.status(500).json({ error: err2.message });

      const selectNewSql = "SELECT * FROM addresses WHERE id = ?";
      req.db.query(selectNewSql, [result.insertId], (err3, rows) => {
        if (err3) return res.status(500).json({ error: err3.message });
        res.status(201).json(rows?.[0] || { id: result.insertId });
      });
    });
  });
});

/**
 * Update an existing address by id
 */
router.put("/addresses/:addressId", (req, res) => {
  const { addressId } = req.params;
  const {
    full_name = "",
    line1 = "",
    line2 = "",
    city = "",
    state = "",
    postal_code = "",
    country = "",
    phone = "",
  } = req.body;

  const sql = `
    UPDATE addresses
    SET full_name = ?, line1 = ?, line2 = ?, city = ?, state = ?, postal_code = ?, country = ?, phone = ?
    WHERE id = ?
  `;
  const vals = [
    full_name,
    line1,
    line2,
    city,
    state,
    postal_code,
    country,
    phone,
    addressId,
  ];

  req.db.query(sql, vals, (err) => {
    if (err) return res.status(500).json({ error: err.message });

    const selectSql = "SELECT * FROM addresses WHERE id = ?";
    req.db.query(selectSql, [addressId], (err2, rows) => {
      if (err2) return res.status(500).json({ error: err2.message });
      if (!rows || rows.length === 0) return res.status(404).json({ error: "Address not found." });
      res.json(rows[0]);
    });
  });
});

/**
 * Delete an address by id
 */
router.delete("/addresses/:addressId", (req, res) => {
  const { addressId } = req.params;

  // First, figure out if the address is default and who owns it
  const findSql = "SELECT user_id, is_default FROM addresses WHERE id = ?";
  req.db.query(findSql, [addressId], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!rows || rows.length === 0) return res.status(404).json({ error: "Address not found." });

    const { user_id, is_default } = rows[0];

    const delSql = "DELETE FROM addresses WHERE id = ?";
    req.db.query(delSql, [addressId], (err2, result) => {
      if (err2) return res.status(500).json({ error: err2.message });

      // If we deleted the default address, try to promote another one to default
      if (is_default) {
        const promoteSql = `
          UPDATE addresses
          SET is_default = 1
          WHERE user_id = ?
          ORDER BY id DESC
          LIMIT 1
        `;
        // Note: MySQL doesn't allow ORDER BY/LIMIT in UPDATE without a subquery in some modes.
        // If that errors in your setup, fetch one id, then run a separate UPDATE by id.
        req.db.query(promoteSql, [user_id], () => {
          // Ignore errors here; deletion succeeded anyway.
          return res.json({ success: true, deleted: Number(addressId) });
        });
      } else {
        return res.json({ success: true, deleted: Number(addressId) });
      }
    });
  });
});

/**
 * Set default address for a user
 * Body: { address_id }
 * Ensures only one default per user.
 */
router.put("/users/:userId/default-address", (req, res) => {
  const { userId } = req.params;
  const { address_id } = req.body;

  if (!address_id) {
    return res.status(400).json({ error: "address_id is required." });
  }

  // Clear previous default, then set new default
  const clearSql = "UPDATE addresses SET is_default = 0 WHERE user_id = ?";
  const setSql = "UPDATE addresses SET is_default = 1 WHERE id = ? AND user_id = ?";

  req.db.query(clearSql, [userId], (err) => {
    if (err) return res.status(500).json({ error: err.message });

    req.db.query(setSql, [address_id, userId], (err2, result) => {
      if (err2) return res.status(500).json({ error: err2.message });
      if (result.affectedRows === 0) {
        return res.status(404).json({ error: "Address not found for this user." });
      }
      // Return the updated list so UI can refresh
      const listSql = `
        SELECT id, user_id, full_name, line1, line2, city, state, postal_code, country, phone, is_default
        FROM addresses
        WHERE user_id = ?
        ORDER BY is_default DESC, id DESC
      `;
      req.db.query(listSql, [userId], (err3, rows) => {
        if (err3) return res.status(500).json({ error: err3.message });
        res.json({ success: true, addresses: rows || [] });
      });
    });
  });
});

module.exports = router;
