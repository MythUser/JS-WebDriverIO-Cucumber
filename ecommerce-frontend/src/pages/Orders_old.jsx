import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";

export default function Orders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    if (!user) return;
    axios.get(`http://localhost:3001/api/orders/${user.id}`)
      .then((res) => setOrders(res.data))
      .catch((err) => console.error("Failed to fetch orders", err));
  }, [user]);

  if (!user) return <p className="text-center mt-10">Please log in to view orders.</p>;

  return (
    <div className="max-w-3xl mx-auto mt-10 p-4">
      <h1 className="text-2xl font-bold mb-4">Your Orders</h1>
      {orders.length === 0 ? (
        <p>You have not placed any orders yet.</p>
      ) : (
        <ul>
          {orders.map((order) => (
            <li key={order.id} className="mb-4 border p-4 rounded shadow">
              <p className="font-semibold">Order #{order.id}</p>
              <p className="text-sm">Date: {new Date(order.created_at).toLocaleString()}</p>
              <p className="text-sm">Items: {order.items}</p>
              <p className="font-bold mt-2">Total: ₹{order.total_amount}</p>
              <Link
                to={`/order/${order.id}`}
                className="mt-3 inline-block bg-blue-600 text-white px-4 py-1 rounded hover:bg-blue-700"
              >
                View Order
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}