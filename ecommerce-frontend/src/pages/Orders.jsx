// src/pages/Orders.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";

export default function Orders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    axios
      .get(`http://localhost:3001/api/orders?userId=${user.id}`)
      .then((res) => setOrders(res.data.data || res.data))
      .catch((err) => console.error("Failed to fetch orders", err))
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) return <p className="text-center mt-10">Please log in to view orders.</p>;
  if (loading) return <p className="text-center mt-10">Loading...</p>;

  return (
    <div className="max-w-4xl mx-auto mt-12 p-4">
      <h1 className="text-3xl font-bold text-gray-800 mb-6 text-center">📦 Your Orders</h1>
      {orders.length === 0 ? (
        <div className="text-center text-gray-500">
          <p className="mb-4">You have not placed any orders yet.</p>
          <Link
            to="/products"
            className="inline-block bg-indigo-600 text-white px-5 py-2 rounded hover:bg-indigo-700 transition"
          >
            Let’s Order
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="border border-gray-200 p-4 rounded shadow-sm bg-white">
              <div className="flex justify-between items-center mb-2">
                <div>
                  <p className="text-gray-600 text-sm">Order #{order.id}</p>
                  <p className="text-sm text-gray-500">
                    Date: {order.created_at ? new Date(order.created_at).toLocaleString() : "—"}
                  </p>
                </div>
                <p className="font-semibold text-green-600 text-md">₹{order.total_amount}</p>
              </div>
              <Link
                to={`/orders/${order.id}`}
                className="inline-block mt-1 text-sm text-blue-600 hover:underline"
              >
                View Order
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
