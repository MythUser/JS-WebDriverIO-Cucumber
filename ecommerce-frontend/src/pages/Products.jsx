import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";

export default function Products() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [cartItems, setCartItems] = useState({});

  useEffect(() => {
    axios.get("http://localhost:3001/api/products").then((res) => {
      setProducts(res.data);
    });
  }, []);

  const addToCart = (productId) => {
    if (!user) return;
    axios
      .post("http://localhost:3001/api/cart", {
        user_id: user.id,
        product_id: productId,
        quantity: 1,
      })
      .then(() => {
        setCartItems((prev) => ({
          ...prev,
          [productId]: (prev[productId] || 0) + 1,
        }));
      });
  };

  return (
    <div className="max-w-6xl mx-auto mt-10 p-4">
      <h1 className="text-3xl font-bold mb-6">Products</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {products.map((product) => (
          <div key={product.id} className="border rounded p-4 shadow-sm bg-white relative">
            <img
              src={product.image_url}
              alt={product.name}
              className="w-full h-40 object-cover rounded mb-3"
            />
            <h2 className="text-lg font-semibold">{product.name}</h2>
            <p className="text-sm text-gray-600 mb-2">₹{product.price}</p>
            <button
              className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700"
              onClick={() => addToCart(product.id)}
            >
              Add to Cart
            </button>
            {cartItems[product.id] && (
              <div className="mt-2 text-sm text-green-600">
                Added to cart ({cartItems[product.id]})
              </div>
            )}
            {cartItems[product.id] && (
              <div className="absolute top-2 right-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full">
                {cartItems[product.id]}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
