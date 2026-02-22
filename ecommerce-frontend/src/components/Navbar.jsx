import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { User } from "lucide-react";
import { useEffect, useState } from "react";
import axios from "axios";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    if (user) {
      axios.get(`http://localhost:3001/api/cart/${user.id}`).then((res) => {
        const total = res.data.reduce((sum, item) => sum + item.quantity, 0);
        setCartCount(total);
      });
    }
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate("/auth");
  };

  // 🔹 If no user and not already on auth page → redirect to login
  if (!user && location.pathname !== "/auth") {
    navigate("/auth");
    return null;
  }

  // 🔹 Hide navbar on /auth page
  if (location.pathname === "/auth") return null;

  return (
    <nav
      className="bg-gray-800 p-4 text-white flex justify-between"
      role="navigation"
      aria-label="Main navigation"
    >
      <div className="space-x-4" data-testid="navbar-links">
        {user?.role === "admin" ? (
          <>
            <Link to="/dashboard" id="link-dashboard">Dashboard</Link>
            <Link to="/manage-products" id="link-manage-products">Manage Products</Link>
            <Link to="/all-orders" id="link-all-orders">All Orders</Link>
          </>
        ) : (
          <>
            <Link to="/home" id="link-home">Home</Link>
            <Link to="/products" id="link-products">Products</Link>
            <Link to="/orders" id="link-orders">My Orders</Link>
          </>
        )}
      </div>
      <div className="flex items-center space-x-6">
        <Link
          to="/cart"
          className="relative bg-blue-500 px-3 py-1 rounded"
          title="Go to cart"
        >
          My Basket
          {cartCount > 0 && (
            <span
              className="absolute -top-2 -right-4 bg-red-500 text-white text-xs rounded-full px-2"
              id="cart-count"
            >
              {cartCount}
            </span>
          )}
        </Link>
        {user && (
          <Link to="/user" className="hover:text-gray-300" aria-label="User Profile">
            <User className="w-6 h-10" />
          </Link>
        )}
        <button
          onClick={handleLogout}
          className="bg-red-500 px-3 py-1 rounded"
          data-testid="logout-button"
        >
          Logout
        </button>
      </div>
    </nav>
  );
}
