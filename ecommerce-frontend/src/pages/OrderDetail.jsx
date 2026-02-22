// src/pages/OrderDetail.jsx
import React, { useEffect, useState, useMemo } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";

export default function OrderDetail() {
  const { id } = useParams(); // order id from /orders/:id
  const [order, setOrder] = useState(null);
  const [items, setItems] = useState([]);
  const [address, setAddress] = useState(null); // <-- NEW
  const [loading, setLoading] = useState(true);
  const [errMsg, setErrMsg] = useState("");

  useEffect(() => {
    setLoading(true);
    setErrMsg("");
    axios
      .get(`http://localhost:3001/api/orders/${id}/detail`)
      .then((res) => {
        setOrder(res.data.order);
        setItems(res.data.items || []);
        // Prefer an explicit address payload if your API returns it
        if (res.data.address) {
          setAddress(res.data.address);
        } else {
          // Otherwise, derive from common field names on `order`
          const o = res.data.order || {};
          const derived = {
            full_name:
              o.full_name ||
              o.shipping_full_name ||
              o.recipient_name ||
              o.name ||
              "",
            line1: o.line1 || o.shipping_line1 || o.street || "",
            line2: o.line2 || o.shipping_line2 || "",
            city: o.city || o.shipping_city || "",
            state: o.state || o.shipping_state || "",
            postal_code: o.postal_code || o.zip || o.shipping_postal_code || "",
            country: o.country || o.shipping_country || "India",
            phone: o.phone || o.shipping_phone || "",
          };

          // Only set if we have something meaningful
          const hasAny =
            derived.line1 || derived.city || derived.state || derived.postal_code;
          setAddress(hasAny ? derived : null);
        }
      })
      .catch((err) => {
        console.error("Failed to load order detail", err);
        setErrMsg(err?.response?.data?.message || err?.message || "Unable to load order.");
      })
      .finally(() => setLoading(false));
  }, [id]);

  const createdAt = order?.created_at ? new Date(order.created_at) : null;

  const subtotal = useMemo(
    () => items.reduce((s, it) => s + Number(it.price || 0) * Number(it.quantity || 0), 0),
    [items]
  );

  // Use stored total if present, else fallback to subtotal
  const storedTotal = order?.total_amount;
  const finalTotal = storedTotal != null ? Number(storedTotal) : subtotal;

  const formatINR = (n) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(Number(n || 0));

  return (
    <div className="max-w-4xl mx-auto mt-12 p-6 bg-white shadow-lg rounded-lg">
      <h1 className="text-3xl font-bold text-gray-800 mb-6 text-center">🧾 Order #{order?.id}</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div>
          <p className="text-gray-600 text-sm">Order Date</p>
          <p className="text-lg font-medium">
            {createdAt ? createdAt.toLocaleString("en-GB") : "—"}
          </p>
        </div>
        <div>
          <p className="text-gray-600 text-sm">Subtotal</p>
          <p className="text-lg font-semibold">{formatINR(subtotal)}</p>
        </div>
        <div>
          <p className="text-gray-600 text-sm">Total Amount</p>
          <p className="font-semibold text-green-600 text-md">{formatINR(finalTotal)}</p>
        </div>
      </div>

      {address && (
        <div className="mb-8 border rounded-lg p-4 bg-gray-50">
          <h2 className="text-xl font-semibold text-gray-700 mb-2">📍 Delivery Address</h2>
          <div className="text-gray-800 leading-6">
            {address.full_name && <p className="font-medium">{address.full_name}</p>}
            {address.line1 && <p>{address.line1}</p>}
            {address.line2 && <p>{address.line2}</p>}
            {(address.city || address.state || address.postal_code) && (
              <p>
                {[address.city, address.state].filter(Boolean).join(", ")}
                {address.postal_code ? ` - ${address.postal_code}` : ""}
              </p>
            )}
            {address.country && <p>{address.country}</p>}
            {address.phone && <p className="text-sm text-gray-600">📞 {address.phone}</p>}
          </div>
        </div>
      )}

      <h2 className="text-xl font-semibold text-gray-700 mb-3">🛍️ Items Ordered</h2>
      <ul className="divide-y divide-gray-200">
        {items.map((item) => {
          const line = Number(item.price || 0) * Number(item.quantity || 0);
          return (
            <li key={item.id} className="py-4 flex justify-between items-center">
              <div>
                <p className="font-medium text-gray-900">{item.name}</p>
                <p className="text-sm text-gray-600">
                  {formatINR(item.price)} × {item.quantity}
                </p>
              </div>
              <p className="text-md font-semibold text-gray-800">{formatINR(line)}</p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
