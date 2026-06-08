import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import api from "../services/api";
import { decodeToken } from "../utils/tokenUtils";

export default function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: "", password: "" });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await api.post("/auth/login", form);

      const token = res.data.token;
      localStorage.setItem("token", token);

      // Decode JWT untuk ambil role tanpa perlu request ke server lagi
      const decoded = decodeToken(token);
      // Kalau role tidak ada di JWT, default ke "user"
      let userRole = decoded?.role || "user";

      localStorage.setItem("role", userRole);

      alert("Login success");

      // Redirect berdasarkan role
      if (userRole === "admin") {
        navigate("/admin");
      } else {
        navigate("/");
      }
    } catch (error) {
      alert(error.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="bg-slate-950 text-white">
      <Navbar />

      <div className="min-h-screen flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md">
          <div className="mb-12 text-center">
            <p className="uppercase tracking-[6px] text-red-900 mb-4 text-sm">
              Access Your Account
            </p>
            <h1 className="text-5xl font-black mb-3">Login</h1>
            <p className="text-gray-400">Sign in to book your concert tickets</p>
          </div>

          <div className="bg-slate-900 rounded-3xl p-8 border border-slate-800">
            <form onSubmit={handleSubmit} className="space-y-5">
              <input
                type="email"
                name="email"
                placeholder="Email Address"
                onChange={handleChange}
                className="w-full p-4 rounded-xl bg-slate-800 text-white border border-slate-700 focus:border-red-600 focus:outline-none transition placeholder-gray-500"
                required
              />
              <input
                type="password"
                name="password"
                placeholder="Password"
                onChange={handleChange}
                className="w-full p-4 rounded-xl bg-slate-800 text-white border border-slate-700 focus:border-red-600 focus:outline-none transition placeholder-gray-500"
                required
              />
              <button
                type="submit"
                className="w-full bg-red-600 hover:bg-red-700 text-white p-4 rounded-xl font-semibold text-lg transition"
              >
                Login
              </button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-gray-400">
                Don't have an account?{" "}
                <Link to="/register" className="text-red-600 hover:text-red-500 font-semibold transition">
                  Register here
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>

      <footer className="border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-6 py-8 text-center text-gray-500">
          © 2026 Concert Ticketing System
        </div>
      </footer>
    </div>
  );
}
