// server.js
const express = require("express");
const cors = require("cors");
const app = express();
const mysql = require("mysql2");
const dotenv = require("dotenv");

dotenv.config();

// Middleware
app.use(cors());
app.use(express.json());

// DB
const db = mysql.createConnection({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASS || "Topdevice7",
  database: process.env.DB_NAME || "ecommerce_demo",
});

db.connect((err) => {
  if (err) {
    console.error("Error connecting to MySQL:", err.message);
    return;
  }
  console.log("Connected to MySQL database");
});

// attach db to req
app.use((req, res, next) => {
  req.db = db;
  next();
});

// Simple health check
app.get("/api/health", (_req, res) => res.json({ ok: true }));

// ---- Routes (mount each once) ----
app.use("/api", require("./routes/auth"));
app.use("/api/products", require("./routes/products"));
app.use("/api/cart", require("./routes/cart"));

// Orders:
// - orderDetails handles listing + detail (GETs)
// - orders handles placing a new order (POST)
app.use("/api/orders", require("./routes/orderDetails"));
app.use("/api/orders", require("./routes/orders"));

app.use("/api/admin", require("./routes/admin"));
app.use("/api/admin", require("./routes/adminOrders"));
app.use("/api/payment", require("./routes/payment"));

// ✅ Addresses router for checkout page
// Endpoints provided by routes/addresses.js :
//   GET  /api/addresses/:userId     -> list a user's addresses
//   POST /api/addresses             -> create new address
//   PUT  /api/addresses/:id         -> update existing address
app.use("/api", require("./routes/addresses"));

// (Optional) Users router for other user-related endpoints
// app.use("/api", require("./routes/users"));

// 404 fallback
app.use((req, res) => {
  res.status(404).json({ error: "Not found" });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
