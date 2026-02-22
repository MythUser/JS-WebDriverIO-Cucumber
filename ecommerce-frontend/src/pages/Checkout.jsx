import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

const API_BASE = "http://localhost:3001";

export default function Checkout() {
  const navigate = useNavigate();
  const { user } = useAuth();

  // Address book from DB
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  // Selection + form
  const [selectedId, setSelectedId] = useState(null);
  const [mode, setMode] = useState("select"); // 'select' | 'new' | 'edit'
  const [address, setAddress] = useState({
    street: "",
    city: "",
    state: "",
    zip: "",
  });

  const isAddressComplete = useMemo(
    () => Object.values(address).every((v) => String(v || "").trim() !== ""),
    [address]
  );

  // Normalize backend rows to UI shape
  const normalize = (rows = []) =>
    rows.map((r) => ({
      id: r.id,
      full_name: r.full_name,
      street: r.line1,              // <- map from DB field
      street2: r.line2 || "",
      city: r.city,
      state: r.state,
      zip: r.postal_code,           // <- map from DB field
      country: r.country,
      phone: r.phone,
      is_default: !!r.is_default,
    }));

  // Load saved addresses for the user
  useEffect(() => {
    if (!user?.id) return;
    (async () => {
      try {
        setLoading(true);
        setErr("");
        const res = await axios.get(`${API_BASE}/api/users/${user.id}/addresses`);
        const list = normalize(Array.isArray(res.data) ? res.data : []);
        setAddresses(list);

        if (list.length) {
          const def = list.find((a) => a.is_default) || list[0];
          setSelectedId(def.id);
          setMode("select");
          // Preload form if editing later
          setAddress({
            street: def.street || "",
            city: def.city || "",
            state: def.state || "",
            zip: def.zip || "",
          });
        } else {
          setMode("new");
        }
      } catch (e) {
        setErr(e?.response?.data?.error || "Failed to load addresses.");
      } finally {
        setLoading(false);
      }
    })();
  }, [user?.id]);

  // When switching selection, sync form for 'edit'
  useEffect(() => {
    if (mode === "edit" && selectedId) {
      const found = addresses.find((a) => a.id === selectedId);
      if (found) {
        setAddress({
          street: found.street || "",
          city: found.city || "",
          state: found.state || "",
          zip: found.zip || "",
        });
      }
    }
  }, [mode, selectedId, addresses]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setAddress((prev) => ({ ...prev, [name]: value }));
  };

  const refreshAddresses = async () => {
    const res = await axios.get(`${API_BASE}/api/users/${user.id}/addresses`);
    const list = normalize(Array.isArray(res.data) ? res.data : []);
    setAddresses(list);
    if (list.length && !selectedId) setSelectedId((list.find(a => a.is_default) || list[0]).id);
  };

  const saveNewAddress = async () => {
    try {
      setLoading(true);
      setErr("");
      // Backend accepts alias keys (street, zip) or DB keys (line1, postal_code)
      await axios.post(`${API_BASE}/api/users/${user.id}/addresses`, {
        full_name: user?.name || "",
        street: address.street,
        city: address.city,
        state: address.state,
        zip: address.zip,
        // Optionally set as default on save:
        // is_default: true,
      });
      await refreshAddresses();
      setMode("select");
    } catch (e) {
      setErr(e?.response?.data?.error || "Failed to save address.");
    } finally {
      setLoading(false);
    }
  };

  const updateAddress = async () => {
    if (!selectedId) return;
    try {
      setLoading(true);
      setErr("");
      await axios.put(`${API_BASE}/api/addresses/${selectedId}`, {
        street: address.street,
        city: address.city,
        state: address.state,
        zip: address.zip,
      });
      await refreshAddresses();
      setMode("select");
    } catch (e) {
      setErr(e?.response?.data?.error || "Failed to update address.");
    } finally {
      setLoading(false);
    }
  };

  const chosenAddress =
    mode === "select"
      ? addresses.find((a) => a.id === selectedId) || null
      : mode === "edit"
      ? { id: selectedId, ...address }
      : isAddressComplete
      ? { ...address }
      : null;

  const handlePayment = () => {
    if (!chosenAddress) return;
    navigate("/payment", { state: { address: chosenAddress } });
  };

  return (
    <div className="max-w-lg mx-auto mt-20 p-6 bg-white rounded shadow">
      <h1 className="text-2xl font-bold mb-4 text-center">Delivery Details</h1>

      {err && (
        <div className="mb-4 rounded border border-red-200 bg-red-50 p-3 text-sm">
          {err}
        </div>
      )}

      {/* Address picker */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-semibold">Choose a saved address</h2>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setMode("new")}
              className={`text-sm underline ${mode === "new" ? "font-semibold" : ""}`}
            >
              + Add new
            </button>
            {addresses.length > 0 && (
              <button
                type="button"
                onClick={() => setMode(mode === "edit" ? "select" : "edit")}
                className="text-sm underline"
              >
                {mode === "edit" ? "Cancel edit" : "Edit selected"}
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <p className="text-sm text-gray-600">Loading addresses…</p>
        ) : addresses.length > 0 ? (
          <ul className="divide-y rounded border" role="listbox" aria-label="Saved addresses">
            {addresses.map((a) => (
              <li key={a.id} className="p-3 flex items-start gap-3">
                <input
                  id={`addr-${a.id}`}
                  type="radio"
                  name="selectedAddress"
                  checked={selectedId === a.id}
                  onChange={() => {
                    setSelectedId(a.id);
                    if (mode !== "edit") {
                      setAddress({
                        street: a.street || "",
                        city: a.city || "",
                        state: a.state || "",
                        zip: a.zip || "",
                      });
                    }
                  }}
                  className="mt-1 h-4 w-4"
                  aria-labelledby={`addr-label-${a.id}`}
                />
                <label id={`addr-label-${a.id}`} htmlFor={`addr-${a.id}`} className="cursor-pointer flex-1">
                  <div className="font-medium">
                    {a.street}{" "}
                    {a.is_default && (
                      <span className="ml-2 text-xs px-2 py-0.5 rounded bg-green-100 text-green-700">
                        Default
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-gray-600">
                    {a.city}, {a.state} {a.zip}
                  </div>
                </label>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-gray-600">No saved addresses yet — add one below.</p>
        )}
      </div>

      {/* Address form (NEW or EDIT) */}
      {(mode === "new" || mode === "edit") && (
        <form className="space-y-3 mb-6" onSubmit={(e) => e.preventDefault()} aria-label={mode === "new" ? "Add new address" : "Edit address"}>
          <input
            type="text"
            name="street"
            placeholder="Street Address"
            value={address.street}
            onChange={handleChange}
            className="w-full border rounded px-4 py-2"
            autoComplete="address-line1"
          />
          <input
            type="text"
            name="city"
            placeholder="City"
            value={address.city}
            onChange={handleChange}
            className="w-full border rounded px-4 py-2"
            autoComplete="address-level2"
          />
          <input
            type="text"
            name="state"
            placeholder="State"
            value={address.state}
            onChange={handleChange}
            className="w-full border rounded px-4 py-2"
            autoComplete="address-level1"
          />
          <input
            type="text"
            name="zip"
            placeholder="ZIP Code"
            value={address.zip}
            onChange={handleChange}
            className="w-full border rounded px-4 py-2"
            autoComplete="postal-code"
            inputMode="numeric"
          />

          <div className="flex gap-2">
            {mode === "new" ? (
              <button
                type="button"
                onClick={saveNewAddress}
                disabled={!isAddressComplete || loading}
                className={`px-4 py-2 rounded text-white ${
                  isAddressComplete && !loading ? "bg-green-600 hover:bg-green-700" : "bg-gray-400 cursor-not-allowed"
                }`}
              >
                Save Address
              </button>
            ) : (
              <button
                type="button"
                onClick={updateAddress}
                disabled={!isAddressComplete || loading || !selectedId}
                className={`px-4 py-2 rounded text-white ${
                  isAddressComplete && !loading && selectedId ? "bg-blue-600 hover:bg-blue-700" : "bg-gray-400 cursor-not-allowed"
                }`}
              >
                Update Address
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setMode("select");
                if (selectedId) {
                  const sel = addresses.find((a) => a.id === selectedId);
                  if (sel) {
                    setAddress({
                      street: sel.street || "",
                      city: sel.city || "",
                      state: sel.state || "",
                      zip: sel.zip || "",
                    });
                  }
                } else {
                  setAddress({ street: "", city: "", state: "", zip: "" });
                }
              }}
              className="px-4 py-2 rounded border"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Payment CTA */}
      <button
        type="button"
        disabled={!chosenAddress}
        onClick={handlePayment}
        className={`w-full px-6 py-2 rounded text-white ${
          chosenAddress ? "bg-green-600 hover:bg-green-700" : "bg-gray-400 cursor-not-allowed"
        }`}
        aria-label="Proceed to payment"
      >
        Make Payment
      </button>
    </div>
  );
}
