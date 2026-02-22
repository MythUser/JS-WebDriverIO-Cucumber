import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

export default function AllOrders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    if (!user || user.role !== "admin") return;
    axios.get("http://localhost:3001/api/admin/orders", {
      headers: { "x-user-role": user.role }
    }).then(res => {
      setOrders(res.data);
    }).catch(err => {
      console.error("Failed to fetch admin orders", err);
    });
  }, [user]);

  if (!user || user.role !== "admin") {
    return <p className="text-center mt-10">Access denied.</p>;
  }

  return (
    <div className="max-w-6xl mx-auto mt-10 p-4">
      <h1 className="text-2xl font-bold mb-6">All Customer Orders</h1>
      {orders.length === 0 ? (
        <p>No orders found.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full table-auto border-collapse">
            <thead>
              <tr className="bg-gray-200">
                <th className="border px-4 py-2">Order ID</th>
                <th className="border px-4 py-2">Customer</th>
                <th className="border px-4 py-2">Date</th>
                <th className="border px-4 py-2">Items</th>
                <th className="border px-4 py-2">Total</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(order => (
                <tr key={order.order_id} className="border-t">
                  <td className="border px-4 py-2 text-center">{order.order_id}</td>
                  <td className="border px-4 py-2">{order.customer_name}</td>
                  <td className="border px-4 py-2">{new Date(order.created_at).toLocaleString()}</td>
                  <td className="border px-4 py-2">{order.items}</td>
                  <td className="border px-4 py-2 font-semibold text-right">₹{order.total_amount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}