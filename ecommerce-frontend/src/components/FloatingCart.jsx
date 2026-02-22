import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import axios from "axios";

export default function FloatingCart() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    if (user && user.role === "user") {
      axios.get(`http://localhost:3001/api/cart/${user.id}`)
        .then((res) => {
          const total = res.data.reduce((sum, item) => sum + item.quantity, 0);
          setCartCount(total);
        })
        .catch(() => setCartCount(0));
    }
  }, [user]);

  if (!user || user.role !== "user") return null;

  return (
    <div
      className="fixed bottom-6 right-6 bg-blue-600 text-white rounded-full w-14 h-14 flex items-center justify-center shadow-lg cursor-pointer hover:bg-blue-700 transition"
      onClick={() => navigate("/cart")}
      title="Go to Cart"
    >
      🛒
      {cartCount > 0 && (
        <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full">
          {cartCount}
        </span>
      )}
    </div>
  );
}