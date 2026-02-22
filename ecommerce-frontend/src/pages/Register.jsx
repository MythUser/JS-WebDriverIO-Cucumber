import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function Register() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [errorMsg, setErrorMsg] = useState("");
    const [successMsg, setSuccessMsg] = useState("");
    const navigate = useNavigate();

    const handleRegister = async () => {
        setErrorMsg("");
        setSuccessMsg("");

        if (!name || !email || !password) {
            setErrorMsg("All fields are required.");
            return;
        }
        if (!name) {
            setErrorMsg("Name is required.");
            return;
        }

        if (!email.trim()) {
            setErrorMsg("Email is required.");
            return;
        }
        if (!validateEmail(email)) {
            setErrorMsg("Please enter a valid email address.");
            return;
        }

        if (password.length < 6) {
            setErrorMsg("Password must be at least 6 characters long.");
            return;
        }
        try {
            await axios.post("http://localhost:3001/api/auth/register", {
                name: name.trim(),
                email: email.trim(),
                password: password.trim(),
            });
            setSuccessMsg("Registration successful!");
            setTimeout(() => navigate("/"), 1500);
        } catch (err) {
            const msg = err.response?.data?.error || "Registration failed.";
            setErrorMsg(msg);
        }
    };

    return (
        <div className="max-w-md mx-auto mt-20 p-6 bg-white rounded shadow">
            <h1 className="text-2xl font-bold mb-4">Register</h1>
            {errorMsg && <p className="text-red-600 mb-4 text-sm">{errorMsg}</p>}
            {successMsg && <p className="text-green-600 mb-4 text-sm">{successMsg}</p>}
            <input
                className="border p-2 mb-4 w-full"
                placeholder="Name"
                value={name}
                onChange={(e) => {
                    setName(e.target.value);
                    setErrorMsg("");
                }}
            />
            <input
                className="border p-2 mb-4 w-full"
                placeholder="Email"
                value={email}
                onChange={(e) => {
                    setEmail(e.target.value);
                    setErrorMsg("");
                }}
            />
            <input
                className="border p-2 mb-4 w-full"
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => {
                    setPassword(e.target.value);
                    setErrorMsg("");
                }}
            />
            <button
                className="w-full bg-green-600 text-white p-2 rounded"
                onClick={handleRegister}
            >
                Register
            </button>
        </div>
    );
}
