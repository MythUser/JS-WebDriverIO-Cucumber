import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { Info } from "lucide-react";

const API_BASE = "http://localhost:3001";
const formatINR = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(Number(n || 0));

export default function Cart() {
  const { user } = useAuth();
  const [items, setItems] = useState([]); // cart items
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [visibleDescriptions, setVisibleDescriptions] = useState({});
  const [updating, setUpdating] = useState({}); // { [cartItemId]: boolean }
  const navigate = useNavigate();

  // Compute total from items (fallback if API didn't send total)
  const total = useMemo(
    () => items.reduce((sum, it) => sum + Number(it.price || 0) * Number(it.quantity || 0), 0),
    [items]
  );

  useEffect(() => {
    if (!user) return;
    let mounted = true;

    const fetchCart = async () => {
      setLoading(true);
      setErr("");
      try {
        // Prefer the query-param style
        const res = await axios.get(`${API_BASE}/api/cart`, { params: { userId: user.id } });
        if (!mounted) return;
        const data = res.data;
        const list = Array.isArray(data) ? data : (data.items || []);
        setItems(list);
      } catch (e1) {
        // Fallback to /api/cart/:userId if the first 404s
        if (e1?.response?.status === 404) {
          try {
            const res2 = await axios.get(`${API_BASE}/api/cart/${user.id}`);
            if (!mounted) return;
            const data2 = res2.data;
            const list2 = Array.isArray(data2) ? data2 : (data2.items || []);
            setItems(list2);
          } catch (e2) {
            if (!mounted) return;
            console.error("Failed to load cart (fallback)", e2);
            setErr(e2?.response?.data?.error || "Failed to load cart");
            setItems([]);
          }
        } else {
          if (!mounted) return;
          console.error("Failed to load cart", e1);
          setErr(e1?.response?.data?.error || "Failed to load cart");
          setItems([]);
        }
      } finally {
        mounted && setLoading(false);
      }
    };

    fetchCart();
    return () => { mounted = false; };
  }, [user]);

  const setRowUpdating = (cartItemId, val) =>
    setUpdating((prev) => ({ ...prev, [cartItemId]: val }));

  const updateQuantity = async (item, newQty) => {
    if (!user) return;
    if (newQty < 1) return; // guard

    // optimistic UI update
    setRowUpdating(item.id, true);
    const prevItems = items;
    const nextItems = items.map((it) =>
      it.id === item.id ? { ...it, quantity: newQty } : it
    );
    setItems(nextItems);

    try {
      // Your backend's "add or update" endpoint
      // router.post("/", { user_id, product_id, quantity })
      await axios.post(`${API_BASE}/api/cart`, {
        user_id: user.id,
        product_id: item.product_id,
        quantity: newQty,
      });
    } catch (e) {
      console.error("Quantity update failed", e);
      alert(e?.response?.data?.error || "Failed to update quantity");
      // revert on failure
      setItems(prevItems);
    } finally {
      setRowUpdating(item.id, false);
    }
  };

  const incrementQuantity = (item) => updateQuantity(item, Number(item.quantity || 0) + 1);
  const decrementQuantity = (item) => updateQuantity(item, Number(item.quantity || 0) - 1);

  const removeItem = async (cartItemId) => {
    if (!user) return;
    try {
      await axios.delete(`${API_BASE}/api/cart/${user.id}/${cartItemId}`);
      const updated = items.filter((it) => it.id !== cartItemId);
      setItems(updated);
    } catch (e) {
      console.error("Remove item failed", e);
      alert(e?.response?.data?.error || "Failed to remove item");
    }
  };

  const toggleDescription = (productId) => {
    setVisibleDescriptions((prev) => ({ ...prev, [productId]: !prev[productId] }));
  };

  const goToCheckout = () => {
    // Pass cart + total forward so checkout/payment can use them directly
    navigate("/checkout", { state: { items, total } });
  };

  if (!user) return <p className="text-center mt-10">Please log in to view cart.</p>;

  return (
    <div className="max-w-5xl mx-auto mt-12 p-4">
      <h1 className="text-3xl font-bold text-gray-800 mb-6 text-center">🛒 Your Cart</h1>

      {loading ? (
        <p className="text-center text-gray-500">Loading...</p>
      ) : err ? (
        <p className="text-center text-red-600">{err}</p>
      ) : items.length === 0 ? (
        <p className="text-center text-gray-500">Your cart is empty.</p>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table
              id="cart-table"
              aria-label="Shopping cart items"
              className="min-w-full bg-white border border-gray-200 shadow-sm"
            >
              <thead className="bg-gray-100 text-gray-700">
                <tr>
                  <th id="cart-header-product" className="py-3 px-4 text-left">Product</th>
                  <th id="cart-header-price" className="py-3 px-4 text-left">Price</th>
                  <th id="cart-header-quantity" className="py-3 px-4 text-left">Quantity</th>
                  <th id="cart-header-total" className="py-3 px-4 text-left">Total</th>
                  <th id="cart-header-description" className="py-3 px-4 text-left">Description</th>
                  <th id="cart-header-action" className="py-3 px-4 text-left">Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, index) => {
                  const line = Number(item.price || 0) * Number(item.quantity || 0);
                  const isRowUpdating = !!updating[item.id];
                  return (
                    <React.Fragment key={item.id}>
                      <tr
                        id={`cart-row-${index}`}
                        aria-label={`cart row for ${item.name}`}
                        className="border-t border-gray-200"
                      >
                        <td
                          id={`cart-product-${index}`}
                          aria-label="Product name"
                          className="py-3 px-4 font-medium text-gray-900"
                        >
                          {item.name}
                          <button
                            id={`cart-toggle-description-${index}`}
                            aria-label={`Toggle description for ${item.name}`}
                            onClick={() => toggleDescription(item.product_id)}
                            className="ml-2 text-blue-500 hover:text-blue-700 align-middle"
                            title="Toggle description"
                          >
                            <Info size={16} />
                          </button>
                        </td>

                        <td
                          id={`cart-price-${index}`}
                          aria-label="Product price"
                          className="py-3 px-4 text-gray-700"
                        >
                          {formatINR(item.price)}
                        </td>

                        <td
                          id={`cart-quantity-${index}`}
                          aria-label="Product quantity"
                          className="py-3 px-4 text-gray-700"
                        >
                          <div className="inline-flex items-center gap-2">
                            <button
                              id={`cart-decrement-${index}`}
                              aria-label={`Decrease quantity for ${item.name}`}
                              onClick={() => decrementQuantity(item)}
                              disabled={isRowUpdating || Number(item.quantity) <= 1}
                              className={`px-2 py-1 rounded border ${Number(item.quantity) <= 1 ? "opacity-50 cursor-not-allowed" : "hover:bg-gray-100"}`}
                            >
                              –
                            </button>

                            <span
                              id={`cart-qty-value-${index}`}
                              aria-live="polite"
                              className="min-w-[2ch] text-center"
                            >
                              {item.quantity}
                            </span>

                            <button
                              id={`cart-increment-${index}`}
                              aria-label={`Increase quantity for ${item.name}`}
                              onClick={() => incrementQuantity(item)}
                              disabled={isRowUpdating}
                              className="px-2 py-1 rounded border hover:bg-gray-100 disabled:opacity-50"
                            >
                              +
                            </button>
                          </div>
                        </td>

                        <td
                          id={`cart-line-total-${index}`}
                          aria-label="Line total"
                          className="py-3 px-4 text-gray-700"
                        >
                          {formatINR(line)}
                        </td>

                        <td
                          id={`cart-description-${index}`}
                          aria-label="Product description"
                          className="py-3 px-4 text-gray-700"
                        >
                          {visibleDescriptions[item.product_id] ? (
                            item.description ?? <span className="text-gray-400 italic">No description</span>
                          ) : (
                            <span className="text-gray-400 italic">Hidden</span>
                          )}
                        </td>

                        <td
                          id={`cart-action-${index}`}
                          aria-label="Remove product"
                          className="py-3 px-4"
                        >
                          <button
                            id={`cart-remove-${index}`}
                            aria-label={`Remove ${item.name}`}
                            onClick={() => removeItem(item.id)}
                            className="text-red-600 hover:underline text-sm"
                            disabled={isRowUpdating}
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="mt-6 flex justify-between items-center border-t pt-4">
            <p className="text-lg font-semibold text-gray-800" id="cart-grand-total" aria-label="Cart total">
              Total: {formatINR(total)}
            </p>
            <button
              id="cart-checkout"
              aria-label="Proceed to checkout"
              onClick={goToCheckout}
              className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700"
              disabled={loading}
            >
              Proceed to Checkout
            </button>
          </div>
        </>
      )}
    </div>
  );
}
