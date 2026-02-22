// routes/addresses.js
const express = require("express");
const router = express.Router();

/** Utility: first non-empty among keys */
const firstVal = (obj, keys) => {
  for (const k of keys) {
    const v = obj?.[k];
    if (v !== undefined && v !== null && String(v).trim() !== "") return v;
  }
  return undefined;
};

/** Ensure only one default per user (set given addressId as default) */
const setDefaultForUser = (db, userId, addressId, cb) => {
  db.query("UPDATE addresses SET is_default = 0 WHERE user_id = ?", [userId], (e1) => {
    if (e1) return cb(e1);
    db.query(
      "UPDATE addresses SET is_default = 1 WHERE id = ? AND user_id = ?",
      [addressId, userId],
      (e2, r2) => {
        if (e2) return cb(e2);
        if (r2.affectedRows === 0) return cb(new Error("Address not found for this user"));
        cb(null);
      }
    );
  });
};

/** GET /api/users/:userId/addresses  (default first) */
router.get("/users/:userId/addresses", (req, res) => {
  const { userId } = req.params;
  const sql = `
    SELECT id, user_id, full_name, line1, line2, city, state, postal_code, country, phone, is_default, created_at, updated_at
    FROM addresses
    WHERE user_id = ?
    ORDER BY is_default DESC, updated_at DESC, id DESC
  `;
  req.db.query(sql, [userId], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows || []);
  });
});

/**
 * POST /api/users/:userId/addresses
 * Accepts either DB-native keys or friendly aliases:
 * - DB: { full_name, line1, line2?, city, state, postal_code, country?, phone?, is_default? }
 * - Aliases also allowed: street->line1, street2->line2, zip->postal_code
 * Auto-sets default if it's the first address for the user.
 */
router.post("/users/:userId/addresses", (req, res) => {
  const { userId } = req.params;
  const body = req.body || {};

  const line1 = firstVal(body, ["line1", "street"]);
  const line2 = firstVal(body, ["line2", "street2"]);
  const city = body.city;
  const state = body.state;
  const postal_code = firstVal(body, ["postal_code", "zip"]);
  const full_name = body.full_name || null;
  const phone = body.phone || null;
  const country = body.country || "India";
  const wantsDefault = body.is_default ? 1 : 0;

  if (!line1 || !city || !state || !postal_code) {
    return res.status(400).json({
      error: "Missing required fields: line1/street, city, state, postal_code/zip",
    });
  }

  // Is this the first address for the user?
  req.db.query(
    "SELECT COUNT(*) AS cnt FROM addresses WHERE user_id = ?",
    [userId],
    (e0, r0) => {
      if (e0) return res.status(500).json({ error: e0.message });

      const isFirst = (r0?.[0]?.cnt || 0) === 0;
      const is_default = isFirst ? 1 : wantsDefault ? 1 : 0;

      const insert = `
        INSERT INTO addresses
          (user_id, full_name, line1, line2, city, state, postal_code, country, phone, is_default, created_at, updated_at)
        VALUES
          (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
      `;
      const vals = [
        userId,
        full_name,
        line1,
        line2 || null,
        city,
        state,
        postal_code,
        country,
        phone,
        is_default,
      ];

      req.db.query(insert, vals, (e1, result) => {
        if (e1) return res.status(500).json({ error: e1.message });

        const newId = result.insertId;

        // If not first but client asked to make default, enforce single default
        if (!isFirst && wantsDefault) {
          return setDefaultForUser(req.db, userId, newId, (e2) => {
            if (e2) return res.status(500).json({ error: e2.message });
            res.status(201).json({ id: newId, is_default: 1 });
          });
        }

        res.status(201).json({ id: newId, is_default });
      });
    }
  );
});

/** PUT /api/addresses/:addressId  (updates only provided fields; supports aliases) */
router.put("/addresses/:addressId", (req, res) => {
  const { addressId } = req.params;
  const body = req.body || {};

  const updates = [];
  const values = [];

  const mapping = {
    full_name: body.full_name,
    line1: firstVal(body, ["line1", "street"]),
    line2: firstVal(body, ["line2", "street2"]),
    city: body.city,
    state: body.state,
    postal_code: firstVal(body, ["postal_code", "zip"]),
    country: body.country,
    phone: body.phone,
    is_default: body.is_default !== undefined ? (body.is_default ? 1 : 0) : undefined,
  };

  Object.entries(mapping).forEach(([col, val]) => {
    if (val !== undefined) {
      updates.push(`${col} = ?`);
      values.push(val);
    }
  });

  if (!updates.length) {
    return res.status(400).json({ error: "No fields to update" });
  }

  const sql = `UPDATE addresses SET ${updates.join(", ")}, updated_at = NOW() WHERE id = ?`;
  values.push(addressId);

  req.db.query(sql, values, (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    if (result.affectedRows === 0) return res.status(404).json({ error: "Address not found" });

    // If is_default explicitly set to 1, ensure single default for the owner
    if (mapping.is_default === 1) {
      // look up user_id for this address
      req.db.query("SELECT user_id FROM addresses WHERE id = ?", [addressId], (e2, r2) => {
        if (e2) return res.status(500).json({ error: e2.message });
        const userId = r2?.[0]?.user_id;
        if (!userId) return res.json({ ok: true });

        setDefaultForUser(req.db, userId, addressId, (e3) => {
          if (e3) return res.status(500).json({ error: e3.message });
          res.json({ ok: true });
        });
      });
    } else {
      res.json({ ok: true });
    }
  });
});

/** DELETE /api/addresses/:addressId  (auto-promote another to default if needed) */
router.delete("/addresses/:addressId", (req, res) => {
  const { addressId } = req.params;

  req.db.query(
    "SELECT user_id, is_default FROM addresses WHERE id = ?",
    [addressId],
    (e1, r1) => {
      if (e1) return res.status(500).json({ error: e1.message });
      if (!r1?.length) return res.status(404).json({ error: "Address not found" });

      const { user_id, is_default } = r1[0];

      req.db.query("DELETE FROM addresses WHERE id = ?", [addressId], (e2) => {
        if (e2) return res.status(500).json({ error: e2.message });

        if (!is_default) return res.json({ success: true, deleted: Number(addressId) });

        // Promote latest remaining address (if any) to default
        req.db.query(
          "SELECT id FROM addresses WHERE user_id = ? ORDER BY updated_at DESC, id DESC LIMIT 1",
          [user_id],
          (e3, r3) => {
            if (!e3 && r3?.[0]) {
              return setDefaultForUser(req.db, user_id, r3[0].id, () =>
                res.json({ success: true, deleted: Number(addressId), promoted: r3[0].id })
              );
            }
            return res.json({ success: true, deleted: Number(addressId) });
          }
        );
      });
    }
  );
});

/** PUT /api/users/:userId/default-address   body: { address_id } */
router.put("/users/:userId/default-address", (req, res) => {
  const { userId } = req.params;
  const { address_id } = req.body || {};
  if (!address_id) return res.status(400).json({ error: "address_id is required" });

  setDefaultForUser(req.db, userId, address_id, (err) => {
    if (err) return res.status(500).json({ error: err.message });

    // return refreshed list so UI can update cleanly
    req.db.query(
      `SELECT id, user_id, full_name, line1, line2, city, state, postal_code, country, phone, is_default, created_at, updated_at
       FROM addresses WHERE user_id = ? ORDER BY is_default DESC, updated_at DESC, id DESC`,
      [userId],
      (e2, rows) => {
        if (e2) return res.status(500).json({ error: e2.message });
        res.json({ success: true, addresses: rows || [] });
      }
    );
  });
});

module.exports = router;
