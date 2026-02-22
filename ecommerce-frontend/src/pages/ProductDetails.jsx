import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext"; // to get logged-in user

export default function ProductDetails() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const { user } = useAuth(); // get current user

  useEffect(() => {
    axios
      .get(`http://localhost:3001/api/products/${id}`)
      .then((res) => setProduct(res.data))
      .catch((err) => console.error("Product not found", err));
  }, [id]);

  const handleAddToCart = async () => {
    if (!user) {
      alert("Please login to add items to cart");
      return;
    }

    try {
      await axios.post("http://localhost:3001/api/cart", {
        user_id: user.id,
        product_id: product.id,
        quantity: 1, // default quantity
      });
      alert("Product added to cart!");
    } catch (err) {
      console.error("Error adding to cart", err);
      alert("Failed to add product to cart");
    }
  };

  if (!product) return <p className="text-center mt-10">Loading...</p>;

  return (
    <div className="max-w-3xl mx-auto mt-10 p-4 bg-white rounded shadow">
      <img
        src={product.image_url}
        alt={product.name}
        className="w-full h-64 object-cover rounded mb-4"
      />
      <h1 className="text-3xl font-bold mb-2">{product.name}</h1>
      <p className="mb-2 text-gray-700">{product.description}</p>
      <p className="font-semibold text-lg">₹{product.price}</p>
      <p className="text-sm text-gray-500 mb-4">
        Category: {product.category}
      </p>

      {/* Add to Cart button */}
      <button
        onClick={handleAddToCart}
        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
      >
        Add to Cart
      </button>
    </div>
  );
}
