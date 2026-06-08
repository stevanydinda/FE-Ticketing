import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import api from "../services/api";

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: "", email: "", password: "" });

  // [e.target.name] = computed property key — satu fungsi untuk semua input
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await api.post("/auth/register", form);
      alert("Register success");
      navigate("/login");
    } catch (error) {
      alert(error.response?.data?.message || "Register failed");
    }
  };

  return (
    <div className="bg-slate-950 text-white">
      <Navbar />

      <div className="min-h-screen flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md">
          <div className="mb-12 text-center">
            <p className="uppercase tracking-[6px] text-red-900 mb-4 text-sm">Join Us</p>
            <h1 className="text-5xl font-black mb-3">Create Account</h1>
            <p className="text-gray-400">Sign up to start booking concert tickets</p>
          </div>

          <div className="bg-slate-900 rounded-3xl p-8 border border-slate-800">
            <form onSubmit={handleSubmit} className="space-y-5">
              <input type="text"     name="name"     placeholder="Full Name"      onChange={handleChange} className="w-full p-4 rounded-xl bg-slate-800 text-white border border-slate-700 focus:border-red-600 focus:outline-none transition placeholder-gray-500" required />
              <input type="email"    name="email"    placeholder="Email Address"  onChange={handleChange} className="w-full p-4 rounded-xl bg-slate-800 text-white border border-slate-700 focus:border-red-600 focus:outline-none transition placeholder-gray-500" required />
              <input type="password" name="password" placeholder="Password"       onChange={handleChange} className="w-full p-4 rounded-xl bg-slate-800 text-white border border-slate-700 focus:border-red-600 focus:outline-none transition placeholder-gray-500" required />

              <button type="submit" className="w-full bg-red-600 hover:bg-red-700 text-white p-4 rounded-xl font-semibold text-lg transition">
                Register
              </button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-gray-400">
                Already have an account?{" "}
                <Link to="/login" className="text-red-600 hover:text-red-500 font-semibold transition">
                  Login here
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
