// routes/orderDetails.js
const express = require("express");
const router = express.Router();

// ---- Schema detection & caching (handles total vs total_amount + address columns) ----
let ORDERS_COLS = null;

function detectOrderColumns(db, cb) {
  if (ORDERS_COLS) return cb(null, ORDERS_COLS);

  db.query("SHOW COLUMNS FROM orders", (err, rows) => {
    if (err) return cb(err);

    const cols = rows.map(r => r.Field);

    // totals
    const hasTotal = cols.includes("total");
    const hasTotalAmount = cols.includes("total_amount");

    // created timestamp
    const hasCreatedAt = cols.includes("created_at");

    // legacy inline address columns
    const hasStreet = cols.includes("street");
    const hasCity = cols.includes("city");
    const hasState = cols.includes("state");
    const hasZip = cols.includes("zip");

    const hasFullName = cols.includes("full_name");
    const hasLine1 = cols.includes("line1");
    const hasLine2 = cols.includes("line2");
    const hasPostalCode = cols.includes("postal_code");
    const hasCountry = cols.includes("country");
    const hasPhone = cols.includes("phone");

    // possible FK columns
    const hasShippingAddressId = cols.includes("shipping_address_id");
    const hasAddressId = cols.includes("address_id");
    const hasDeliveryAddressId = cols.includes("delivery_address_id");

    if (!hasTotal && !hasTotalAmount) {
      return cb(new Error("orders must have either `total` or `total_amount`"));
    }

    ORDERS_COLS = {
      amountExpr: hasTotal ? "total" : "total_amount",
      hasCreatedAt,

      // inline/legacy address presence
      hasStreet, hasCity, hasState, hasZip,
      hasFullName, hasLine1, hasLine2, hasPostalCode, hasCountry, hasPhone,

      // FK columns list in priority order
      addrFkCols: [
        hasShippingAddressId ? "shipping_address_id" : null,
        hasAddressId ? "address_id" : null,
        hasDeliveryAddressId ? "delivery_address_id" : null,
      ].filter(Boolean),
    };
    cb(null, ORDERS_COLS);
  });
}

function buildSelect(cols, forList = false) {
  const parts = [
    "id",
    "user_id",
    `${cols.amountExpr} AS total_amount`,
    cols.hasCreatedAt ? "created_at" : "NULL AS created_at",
  ];

  if (!forList) {
    // include FK columns if present so we can resolve them later
    cols.addrFkCols.forEach(c => parts.push(c));

    // include inline/legacy address fields so frontend can still display legacy data
    // modern inline:
    parts.push(cols.hasFullName ? "full_name" : "NULL AS full_name");
    parts.push(cols.hasLine1 ? "line1" : "NULL AS line1");
    parts.push(cols.hasLine2 ? "line2" : "NULL AS line2");
    parts.push(cols.hasCity ? "city" : "NULL AS city");
    parts.push(cols.hasState ? "state" : "NULL AS state");
    parts.push(cols.hasPostalCode ? "postal_code" : "NULL AS postal_code");
    parts.push(cols.hasCountry ? "country" : "NULL AS country");
    parts.push(cols.hasPhone ? "phone" : "NULL AS phone");

    // very‑legacy inline:
    parts.push(cols.hasStreet ? "street" : "NULL AS street");
    parts.push(cols.hasZip ? "zip" : "NULL AS zip");
  }
  return parts.join(", ");
}

/**
 * GET /api/orders
 * Query: ?userId=17&page=1&limit=20&sort=newest|oldest
 */
router.get("/", (req, res) => {
  detectOrderColumns(req.db, (err, cols) => {
    if (err) return res.status(500).json({ error: err.message });

    const userId = req.query.userId ? Number(req.query.userId) : null;
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const sort = (req.query.sort || "newest").toLowerCase();
    const orderBy =
      sort === "oldest"
        ? (cols.hasCreatedAt ? "ORDER BY created_at ASC, id ASC" : "ORDER BY id ASC")
        : (cols.hasCreatedAt ? "ORDER BY created_at DESC, id DESC" : "ORDER BY id DESC");
    const offset = (page - 1) * limit;

    const where = [];
    const params = [];
    if (userId) {
      if (!Number.isInteger(userId) || userId <= 0) return res.status(400).json({ error: "Invalid userId" });
      where.push("user_id = ?");
      params.push(userId);
    }
    const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";

    const countSql = `SELECT COUNT(*) AS total FROM orders ${whereSql}`;
    const dataSql = `
      SELECT ${buildSelect(cols, true)}
      FROM orders
      ${whereSql}
      ${orderBy}
      LIMIT ? OFFSET ?
    `;

    req.db.query(countSql, params, (e1, countRows) => {
      if (e1) return res.status(500).json({ error: e1.message });
      const total = countRows?.[0]?.total || 0;
      const totalPages = Math.ceil(total / limit);

      req.db.query(dataSql, [...params, limit, offset], (e2, rows) => {
        if (e2) return res.status(500).json({ error: e2.message });
        res.json({ meta: { page, limit, total, totalPages, sort, userId }, data: rows });
      });
    });
  });
});

/**
 * Helpers to shape the address response consistently
 */
function normalizeAddress(row) {
  if (!row) return null;
  return {
    id: row.id ?? null,
    full_name: row.full_name || "",
    line1: row.line1 || "",
    line2: row.line2 || "",
    city: row.city || "",
    state: row.state || "",
    postal_code: row.postal_code || "",
    country: row.country || "India",
    phone: row.phone || "",
  };
}

function inlineOrderAddress(order) {
  // Prefer modern inline (full_name/line1/...)
  const modern =
    order.line1 || order.city || order.state || order.postal_code || order.full_name || order.country || order.phone;
  if (modern) {
    return normalizeAddress({
      id: null,
      full_name: order.full_name,
      line1: order.line1,
      line2: order.line2,
      city: order.city,
      state: order.state,
      postal_code: order.postal_code,
      country: order.country,
      phone: order.phone,
    });
  }
  // Fall back to very‑legacy (street/zip)
  const legacy = order.street || order.city || order.state || order.zip;
  if (legacy) {
    return normalizeAddress({
      id: null,
      full_name: order.full_name, // might be null
      line1: order.street,
      line2: null,
      city: order.city,
      state: order.state,
      postal_code: order.zip,
      country: order.country,
      phone: order.phone,
    });
  }
  return null;
}

/**
 * GET /api/orders/:id
 * GET /api/orders/:orderId/detail  (alias)
 *
 * Responds with: { order, items, address }
 */
function fetchOrderDetail(req, res) {
  detectOrderColumns(req.db, (err, cols) => {
    if (err) return res.status(500).json({ error: err.message });

    const orderId = Number(req.params.orderId || req.params.id);
    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({ error: "Invalid order id" });
    }

    const orderSql = `
      SELECT ${buildSelect(cols, false)}
      FROM orders
      WHERE id = ?
      LIMIT 1
    `;
    const itemsSql = `
      SELECT oi.id, p.name, oi.price, oi.quantity
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      WHERE oi.order_id = ?
      ORDER BY oi.id ASC
    `;

    req.db.query(orderSql, [orderId], (e1, orderRows) => {
      if (e1) return res.status(500).json({ error: e1.message });
      if (!orderRows || orderRows.length === 0) {
        return res.status(404).json({ message: "Order not found", id: orderId });
      }
      const order = orderRows[0];

      // Fetch items in parallel with address resolution to reduce latency
      req.db.query(itemsSql, [orderId], (e2, itemRows) => {
        if (e2) return res.status(500).json({ error: e2.message });

        // Address resolution priority:
        // 1) FK on orders -> addresses
        // 2) Inline fields on orders
        // 3) User's default address
        const fkCol = cols.addrFkCols.find(c => order[c]); // first FK col that has a value
        if (fkCol && order[fkCol]) {
          const addrSql = `
            SELECT id, user_id, full_name, line1, line2, city, state, postal_code, country, phone
            FROM addresses
            WHERE id = ?
            LIMIT 1
          `;
          return req.db.query(addrSql, [order[fkCol]], (ae, arows) => {
            // Even if this fails, respond with what we have
            const address = ae ? null : normalizeAddress(arows?.[0]);
            return res.json({ order, items: itemRows || [], address });
          });
        }

        // 2) Inline address present?
        const inline = inlineOrderAddress(order);
        if (inline) {
          return res.json({ order, items: itemRows || [], address: inline });
        }

        // 3) Fallback: user's default (or most recent) address
        const fallbackSql = `
          SELECT id, user_id, full_name, line1, line2, city, state, postal_code, country, phone, is_default
          FROM addresses
          WHERE user_id = ?
          ORDER BY is_default DESC, id DESC
          LIMIT 1
        `;
        req.db.query(fallbackSql, [order.user_id], (fe, frows) => {
          const address = fe ? null : normalizeAddress(frows?.[0]);
          return res.json({ order, items: itemRows || [], address });
        });
      });
    });
  });
}

router.get("/:orderId/detail", fetchOrderDetail);
router.get("/:id", fetchOrderDetail);

module.exports = router;
