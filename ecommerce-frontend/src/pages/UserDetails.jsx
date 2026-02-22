import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import axios from "axios";

export default function UserDetails() {
  const { user, login } = useAuth();
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({ name: user?.name || "", email: user?.email || "" });
  const [message, setMessage] = useState("");

  // Address state
  const [addresses, setAddresses] = useState([]);
  const [addrFormOpen, setAddrFormOpen] = useState(false);
  const [addrSaving, setAddrSaving] = useState(false);
  const [addrEditingId, setAddrEditingId] = useState(null);
  const emptyAddr = {
    full_name: user?.name || "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    postal_code: "",
    country: "India",
    phone: "",
  };
  const [addrForm, setAddrForm] = useState(emptyAddr);

  useEffect(() => {
    if (!user) return;
    // Load addresses for this user
    axios
      .get(`http://localhost:3001/api/users/${user.id}/addresses`)
      .then((res) => setAddresses(res.data || []))
      .catch((err) => {
        console.error("Failed to load addresses", err);
        setAddresses([]);
      });
  }, [user]);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.put(`http://localhost:3001/api/users/${user.id}`, formData);
      login(res.data); // update context with new user
      setMessage("Profile updated successfully.");
      setEditMode(false);
    } catch (err) {
      console.error("Update failed", err);
      setMessage("Failed to update profile.");
    }
  };

  // ----- Address helpers -----
  const openAddAddress = () => {
    setAddrEditingId(null);
    setAddrForm(emptyAddr);
    setAddrFormOpen(true);
  };

  const openEditAddress = (addr) => {
    setAddrEditingId(addr.id);
    setAddrForm({
      full_name: addr.full_name || user?.name || "",
      line1: addr.line1 || "",
      line2: addr.line2 || "",
      city: addr.city || "",
      state: addr.state || "",
      postal_code: addr.postal_code || "",
      country: addr.country || "India",
      phone: addr.phone || "",
    });
    setAddrFormOpen(true);
  };

  const cancelAddrForm = () => {
    setAddrFormOpen(false);
    setAddrEditingId(null);
    setAddrForm(emptyAddr);
  };

  const saveAddress = async (e) => {
    e.preventDefault();
    setAddrSaving(true);
    try {
      if (addrEditingId) {
        await axios.put(`http://localhost:3001/api/addresses/${addrEditingId}`, addrForm);
      } else {
        await axios.post(`http://localhost:3001/api/users/${user.id}/addresses`, addrForm);
      }
      // Refresh list
      const res = await axios.get(`http://localhost:3001/api/users/${user.id}/addresses`);
      setAddresses(res.data || []);
      setMessage(addrEditingId ? "Address updated." : "Address added.");
      cancelAddrForm();
    } catch (err) {
      console.error("Save address failed", err);
      setMessage("Failed to save address.");
    } finally {
      setAddrSaving(false);
    }
  };

  const deleteAddress = async (id) => {
    if (!window.confirm("Delete this address?")) return;
    try {
      await axios.delete(`http://localhost:3001/api/addresses/${id}`);
      setAddresses((prev) => prev.filter((a) => a.id !== id));
      setMessage("Address deleted.");
    } catch (err) {
      console.error("Delete address failed", err);
      setMessage("Failed to delete address.");
    }
  };

  const setDefaultAddress = async (id) => {
    try {
      await axios.put(`http://localhost:3001/api/users/${user.id}/default-address`, { address_id: id });
      // Update UI
      setAddresses((prev) => prev.map((a) => ({ ...a, is_default: a.id === id })));
      setMessage("Default address updated.");
    } catch (err) {
      console.error("Set default failed", err);
      setMessage("Failed to set default address.");
    }
  };

  if (!user) {
    return <p className="text-center mt-10">Please log in to view your details.</p>;
  }

  return (
    <div className="max-w-3xl mx-auto mt-12 p-4">
      <h1 className="text-2xl font-bold text-gray-800 mb-6 text-center">👤 My Profile</h1>
      <div className="bg-white rounded shadow p-6 space-y-6">
        {message && <p className="text-green-600" role="status">{message}</p>}

        {/* Personal Details */}
        {!editMode ? (
          <>
            <div aria-label="personal-details" data-testid="personal-details">
              <h2 className="text-lg font-semibold text-gray-700 mb-2">Personal Details</h2>
              <p><span className="font-medium">Name:</span> {user.name}</p>
              <p><span className="font-medium">Email:</span> {user.email}</p>
            </div>
            <button
              onClick={() => setEditMode(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
              aria-label="edit-profile"
              data-testid="btn-edit-profile"
            >
              Edit Profile
            </button>
          </>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" aria-label="edit-profile-form" data-testid="form-edit-profile">
            <div>
              <label className="block text-sm font-medium">Name</label>
              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full border rounded p-2"
                required
                aria-label="input-name"
                data-testid="input-name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium">Email</label>
              <input
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full border rounded p-2"
                required
                aria-label="input-email"
                data-testid="input-email"
              />
            </div>
            <div className="flex justify-between">
              <button
                type="submit"
                className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                aria-label="save-profile"
                data-testid="btn-save-profile"
              >
                Save Changes
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditMode(false);
                  setFormData({ name: user.name, email: user.email });
                  setMessage("");
                }}
                className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500"
                aria-label="cancel-edit-profile"
                data-testid="btn-cancel-edit-profile"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Addresses */}
        <section aria-label="saved-addresses" data-testid="section-addresses" className="pt-4 border-t">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-lg font-semibold text-gray-700">Saved Addresses</h2>
            {!addrFormOpen && (
              <button
                onClick={openAddAddress}
                className="bg-indigo-600 text-white px-3 py-2 rounded hover:bg-indigo-700"
                aria-label="add-new-address"
                data-testid="btn-add-address"
              >
                + Add Address
              </button>
            )}
          </div>

          {/* List */}
          <ul className="space-y-3" aria-label="address-list" data-testid="address-list">
            {addresses.length === 0 && (
              <li className="text-gray-500">No addresses saved yet.</li>
            )}
            {addresses.map((addr) => (
              <li
                key={addr.id}
                className="border rounded p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                aria-label={`address-${addr.id}`}
                data-testid={`address-${addr.id}`}
              >
                <div>
                  <div className="font-medium">
                    {addr.full_name} {addr.is_default && <span className="ml-2 text-xs px-2 py-0.5 rounded bg-green-100 text-green-700">Default</span>}
                  </div>
                  <div className="text-sm text-gray-700">
                    {addr.line1}{addr.line2 ? `, ${addr.line2}` : ""}, {addr.city}, {addr.state} {addr.postal_code}, {addr.country}
                  </div>
                  {addr.phone && <div className="text-sm text-gray-700">📞 {addr.phone}</div>}
                </div>
                <div className="flex gap-2">
                  {!addr.is_default && (
                    <button
                      onClick={() => setDefaultAddress(addr.id)}
                      className="px-3 py-1 rounded border hover:bg-gray-50"
                      aria-label={`set-default-${addr.id}`}
                      data-testid={`btn-set-default-${addr.id}`}
                    >
                      Set Default
                    </button>
                  )}
                  <button
                    onClick={() => openEditAddress(addr)}
                    className="px-3 py-1 rounded border hover:bg-gray-50"
                    aria-label={`edit-address-${addr.id}`}
                    data-testid={`btn-edit-address-${addr.id}`}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => deleteAddress(addr.id)}
                    className="px-3 py-1 rounded border text-red-600 hover:bg-red-50"
                    aria-label={`delete-address-${addr.id}`}
                    data-testid={`btn-delete-address-${addr.id}`}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>

          {/* Add/Edit Form */}
          {addrFormOpen && (
            <form
              onSubmit={saveAddress}
              className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 border rounded p-4"
              aria-label="address-form"
              data-testid="form-address"
            >
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium">Full Name</label>
                <input
                  className="w-full border rounded p-2"
                  value={addrForm.full_name}
                  onChange={(e) => setAddrForm((p) => ({ ...p, full_name: e.target.value }))}
                  required
                  aria-label="addr-full_name"
                  data-testid="addr-full_name"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium">Address Line 1</label>
                <input
                  className="w-full border rounded p-2"
                  value={addrForm.line1}
                  onChange={(e) => setAddrForm((p) => ({ ...p, line1: e.target.value }))}
                  required
                  aria-label="addr-line1"
                  data-testid="addr-line1"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium">Address Line 2 (Optional)</label>
                <input
                  className="w-full border rounded p-2"
                  value={addrForm.line2}
                  onChange={(e) => setAddrForm((p) => ({ ...p, line2: e.target.value }))}
                  aria-label="addr-line2"
                  data-testid="addr-line2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium">City</label>
                <input
                  className="w-full border rounded p-2"
                  value={addrForm.city}
                  onChange={(e) => setAddrForm((p) => ({ ...p, city: e.target.value }))}
                  required
                  aria-label="addr-city"
                  data-testid="addr-city"
                />
              </div>
              <div>
                <label className="block text-sm font-medium">State</label>
                <input
                  className="w-full border rounded p-2"
                  value={addrForm.state}
                  onChange={(e) => setAddrForm((p) => ({ ...p, state: e.target.value }))}
                  required
                  aria-label="addr-state"
                  data-testid="addr-state"
                />
              </div>
              <div>
                <label className="block text-sm font-medium">Postal Code</label>
                <input
                  className="w-full border rounded p-2"
                  value={addrForm.postal_code}
                  onChange={(e) => setAddrForm((p) => ({ ...p, postal_code: e.target.value }))}
                  required
                  aria-label="addr-postal"
                  data-testid="addr-postal"
                />
              </div>
              <div>
                <label className="block text-sm font-medium">Country</label>
                <input
                  className="w-full border rounded p-2"
                  value={addrForm.country}
                  onChange={(e) => setAddrForm((p) => ({ ...p, country: e.target.value }))}
                  required
                  aria-label="addr-country"
                  data-testid="addr-country"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium">Phone (Optional)</label>
                <input
                  className="w-full border rounded p-2"
                  value={addrForm.phone}
                  onChange={(e) => setAddrForm((p) => ({ ...p, phone: e.target.value }))}
                  aria-label="addr-phone"
                  data-testid="addr-phone"
                />
              </div>

              <div className="sm:col-span-2 flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={cancelAddrForm}
                  className="px-4 py-2 rounded border hover:bg-gray-50"
                  aria-label="cancel-address-form"
                  data-testid="btn-cancel-address"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-green-600 text-white hover:bg-green-700 disabled:opacity-60"
                  disabled={addrSaving}
                  aria-label="save-address"
                  data-testid="btn-save-address"
                >
                  {addrEditingId ? "Update Address" : "Save Address"}
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
