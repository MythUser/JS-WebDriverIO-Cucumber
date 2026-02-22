import React, { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import axios from "axios";
import jsPDF from "jspdf";
import { useAuth } from "../context/AuthContext";

const formatINR = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(Number(n || 0));

export default function Payment() {
  const { user } = useAuth();
  const location = useLocation();
  const address = location.state?.address || null;
  const passedTotal = location.state?.total ?? location.state?.total_amount;

  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [paid, setPaid] = useState(false);
  const [orderId, setOrderId] = useState(null);
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  // If total wasn't passed from the checkout page, fetch cart and compute it
  useEffect(() => {
    if (passedTotal != null || !user) return;
    setLoading(true);
    setErr("");
    axios
      .get(`http://localhost:3001/api/cart?userId=${user.id}`)
      .then((res) => {
        const items = res.data?.items || res.data || [];
        setCartItems(Array.isArray(items) ? items : []);
      })
      .catch((e) => setErr(e?.response?.data?.error || "Failed to load cart"))
      .finally(() => setLoading(false));
  }, [user, passedTotal]);

  const computedTotal = useMemo(() => {
    if (passedTotal != null && Number.isFinite(Number(passedTotal))) {
      return Number(passedTotal);
    }
    return cartItems.reduce(
      (sum, it) => sum + Number(it?.price || 0) * Number(it?.quantity || 0),
      0
    );
  }, [passedTotal, cartItems]);

  const handlePayment = async () => {
    if (!cardNumber || !expiry || !cvv) {
      alert("Please fill all fields.");
      return;
    }
    if (!user) {
      alert("Please log in.");
      return;
    }
    setLoading(true);
    setErr("");

    try {
      const response = await axios.post("http://localhost:3001/api/payment", {
        user_id: user.id,
        total_amount: Number(computedTotal.toFixed(2)),
        address, // whatever your backend expects; adjust if needed
      });

      setOrderId(response.data.order_id || response.data.orderId);
      setPaid(true);
    } catch (e) {
      console.error("Payment failed", e);
      setErr(e?.response?.data?.error || "Payment processing failed.");
      alert("Payment processing failed.");
    } finally {
      setLoading(false);
    }
  };

  const downloadInvoice = () => {
    const doc = new jsPDF();
    const total = Number(computedTotal.toFixed(2));
    doc.setFontSize(18);
    doc.text("Invoice", 105, 20, null, null, "center");
    doc.setFontSize(12);
    doc.text(`Order ID: ${orderId ?? "-"}`, 20, 40);
    doc.text(`Total Amount: ${formatINR(total)}`, 20, 50);
    doc.text("Status: Paid", 20, 60);
    if (address) {
      doc.text("Delivery Address:", 20, 75);
      const line = [address.street, address.city, address.state].filter(Boolean).join(", ");
      doc.text(`${line}${address.zip ? ` - ${address.zip}` : ""}`, 20, 85);
    }
    doc.text("Thank you for your purchase!", 20, 105);
    doc.save(`invoice_${orderId ?? "pending"}.pdf`);
  };

  return (
    <div className="max-w-md mx-auto mt-20 p-6 bg-white rounded shadow">
      <h1 className="text-2xl font-bold mb-4 text-center">Payment Details</h1>

      <div className="mb-4 text-center">
        <span className="text-gray-600 mr-1">Amount to pay:</span>
        <span className="font-semibold text-green-700">
          {formatINR(Number(computedTotal.toFixed(2)))}
        </span>
      </div>

      {paid ? (
        <div className="text-center">
          <p className="text-green-600 font-semibold mb-4">✅ Payment Successful!</p>
          <p className="mb-2">
            Order ID: <strong>{orderId ?? "-"}</strong>
          </p>
          <p className="text-sm text-gray-600 mb-4">
            A confirmation email has been sent to your inbox.
          </p>
          <button
            onClick={downloadInvoice}
            className="bg-gray-800 text-white px-4 py-2 rounded mt-4 hover:bg-gray-900"
          >
            Download Invoice
          </button>
        </div>
      ) : (
        <>
          <input
            className="border p-2 mb-4 w-full rounded"
            placeholder="Card Number"
            value={cardNumber}
            type="text"
            autoComplete="cc-number"
            onChange={(e) => setCardNumber(e.target.value)}
          />
          <input
            className="border p-2 mb-4 w-full rounded"
            placeholder="Expiry Date (MM/YY)"
            value={expiry}
            type="text"
            autoComplete="cc-exp"
            onChange={(e) => setExpiry(e.target.value)}
          />
          <input
            className="border p-2 mb-6 w-full rounded"
            placeholder="CVV"
            value={cvv}
            type="text"
            autoComplete="cc-csc"
            onChange={(e) => setCvv(e.target.value)}
          />
          <button
            disabled={loading}
            onClick={handlePayment}
            className="bg-blue-600 text-white w-full py-2 rounded hover:bg-blue-700 disabled:opacity-60"
          >
            {loading ? "Processing..." : "Pay Now"}
          </button>
          {err && <p className="text-red-600 text-sm mt-3 text-center">{err}</p>}
        </>
      )}
    </div>
  );
}
