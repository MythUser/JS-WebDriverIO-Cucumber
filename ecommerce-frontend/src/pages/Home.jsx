import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";

export default function Home() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [priceRange, setPriceRange] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [toast, setToast] = useState({ message: "", type: "info", open: false });
  const hideTimer = useRef(null);

  const PRODUCTS_PER_PAGE = 15;

  useEffect(() => {
    axios.get("http://localhost:3001/api/products").then((res) => {
      setProducts(res.data);
    });
  }, []);

  // --- Option A: return a result, no blocking dialogs ---
  const addToCart = async (productId) => {
    if (!user) return { ok: false, message: "Please login first." };
    try {
      await axios.post("http://localhost:3001/api/cart", {
        user_id: user.id,
        product_id: productId,
        quantity: 1
      });
      return { ok: true, message: "Added to cart" };
    } catch {
      return { ok: false, message: "Failed to add to cart" };
    }
  };

  // helper to show toast
  const showToast = (message, type = "info", duration = 3000) => {
    // clear any existing timer
    if (hideTimer.current) clearTimeout(hideTimer.current);
    setToast({ message, type, open: true });
    hideTimer.current = setTimeout(() => {
      setToast((t) => ({ ...t, open: false }));
    }, duration);
  };

  const handleAddClick = async (productId) => {
    const res = await addToCart(productId);
    showToast(res.message, res.ok ? "success" : "error");
  };

  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === "All" || p.category === category;
    const matchesPrice =
      priceRange === "All" ||
      (priceRange === "under500" && p.price < 500) ||
      (priceRange === "500to1500" && p.price >= 500 && p.price <= 1500) ||
      (priceRange === "over1500" && p.price > 1500);

    return matchesSearch && matchesCategory && matchesPrice;
  });

  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * PRODUCTS_PER_PAGE,
    currentPage * PRODUCTS_PER_PAGE
  );

  const totalPages = Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE);
  const uniqueCategories = ["All", ...new Set(products.map((p) => p.category))];
  const featuredProducts = products.slice(0, 5);

  return (
    <div className="max-w-6xl mx-auto mt-10 p-4">
      <h1 className="text-3xl font-bold mb-4">Shop Products</h1>

      {/* Toast / Snackbar */}
      <div
        aria-live="polite"
        aria-atomic="true"
        className={`fixed top-4 right-4 transition-opacity ${
          toast.open ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      >
        <div
          role="status"
          className={`rounded shadow px-4 py-3 text-white text-sm ${
            toast.type === "success"
              ? "bg-green-600"
              : toast.type === "error"
              ? "bg-red-600"
              : "bg-gray-800"
          }`}
        >
          {toast.message}
        </div>
      </div>

      <div className="overflow-x-auto whitespace-nowrap mb-8" data-testid="featured-section">
        <h2 className="text-xl font-semibold mb-2">Featured Products</h2>
        <div className="flex space-x-4">
          {featuredProducts.map((product) => (
            <div key={product.id} className="w-64 flex-shrink-0 border rounded shadow p-4">
              <img
                src={product.image_url}
                alt={product.name}
                className="w-full h-32 object-cover rounded mb-2"
              />
              <h3 className="font-semibold text-sm mb-1">{product.name}</h3>
              <p className="text-sm text-gray-600">₹{product.price}</p>
              <Link
                to={`/product/${product.id}`}
                className="text-blue-600 text-sm mt-2 inline-block"
              >
                View
              </Link>
            </div>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-4 gap-4 mb-6" data-testid="filter-section">
        <input
          name="search"
          type="text"
          placeholder="Search products..."
          aria-label="Search products"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setCurrentPage(1);
          }}
          className="border p-2 rounded col-span-2 md:col-span-1"
        />
        <select
          id="category-select"
          name="category"
          className="border p-2 rounded"
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setCurrentPage(1);
          }}
          aria-label="Filter by category"
        >
          {uniqueCategories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        <select
          className="border p-2 rounded"
          data-testid="price-filter"
          value={priceRange}
          onChange={(e) => {
            setPriceRange(e.target.value);
            setCurrentPage(1);
          }}
        >
          <option value="All">All Prices</option>
          <option value="under500">Under ₹500</option>
          <option value="500to1500">₹500–₹1500</option>
          <option value="over1500">Over ₹1500</option>
        </select>
      </div>

      <p className="text-center mt-6 mb-2 text-gray-700">
        Showing {filteredProducts.length} product{filteredProducts.length !== 1 ? "s" : ""}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {paginatedProducts.map((product) => (
          <div
            key={product.id}
            className="border rounded shadow p-4"
            data-testid={`product-${product.id}`}
            data-price={product.price}
            product-name={product.name}
            role="region"
          >
            <img
              src={product.image_url}
              alt={product.name}
              className="w-full h-40 object-cover rounded mb-3"
            />
            <h3 className="text-lg font-bold mb-1">{product.name}</h3>
            <p className="text-sm mb-2">{product.description}</p>
            <p className="font-semibold mb-2">₹{product.price}</p>
            <button
              className="bg-blue-600 text-white px-3 py-1 rounded mr-2"
              onClick={() => handleAddClick(product.id)}
              aria-label={`Add ${product.name} to cart`}
              data-testid="add-to-cart"
              title="Click to add this item to cart"
            >
              Add to Cart
            </button>
            <Link
              to={`/product/${product.id}`}
              className="inline-block mt-2 bg-gray-700 text-white px-3 py-1 rounded hover:bg-gray-800"
              role="button"
              data-testid="view-details"
            >
              View Product Details
            </Link>
          </div>
        ))}
      </div>

      <div className="flex justify-center mt-8 space-x-2">
        {Array.from({ length: totalPages }, (_, i) => (
          <button
            key={i + 1}
            onClick={() => setCurrentPage(i + 1)}
            className={`px-3 py-1 border rounded ${
              currentPage === i + 1 ? "bg-blue-600 text-white" : "bg-white"
            }`}
          >
            {i + 1}
          </button>
        ))}
      </div>

      <div className="flex justify-center mt-4 space-x-4">
        <button
          disabled={currentPage === 1}
          onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
          className={`px-4 py-1 rounded border ${
            currentPage === 1 ? "bg-gray-200" : "bg-white hover:bg-gray-100"
          }`}
        >
          Prev
        </button>
        <button
          disabled={currentPage === totalPages}
          onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
          className={`px-4 py-1 rounded border ${
            currentPage === totalPages ? "bg-gray-200" : "bg-white hover:bg-gray-100"
          }`}
        >
          Next
        </button>
      </div>
    </div>
  );
}
