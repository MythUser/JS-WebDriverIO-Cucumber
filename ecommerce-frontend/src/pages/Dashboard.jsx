import React, { useEffect, useState } from "react";
import axios from "axios";

export default function Dashboard() {
  const [summary, setSummary] = useState({ orders: 0, users: 0, products: 0 });

  useEffect(() => {
    axios.get("http://localhost:3001/api/admin/summary")
      .then(res => setSummary(res.data))
      .catch(err => console.error("Dashboard fetch failed", err));
  }, []);

  return (
    <div className="max-w-6xl mx-auto mt-12 p-4">
      <h1 className="text-3xl font-bold text-gray-800 mb-8 text-center">📊 Admin Dashboard</h1>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white border rounded-lg p-6 shadow text-center">
          <p className="text-lg font-semibold text-gray-600 mb-1">Total Orders</p>
          <p className="text-2xl font-bold text-blue-700">{summary.orders}</p>
        </div>
        <div className="bg-white border rounded-lg p-6 shadow text-center">
          <p className="text-lg font-semibold text-gray-600 mb-1">Total Users</p>
          <p className="text-2xl font-bold text-green-700">{summary.users}</p>
        </div>
        <div className="bg-white border rounded-lg p-6 shadow text-center">
          <p className="text-lg font-semibold text-gray-600 mb-1">Total Products</p>
          <p className="text-2xl font-bold text-purple-700">{summary.products}</p>
        </div>
      </div>
    </div>
  );
}