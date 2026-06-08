import { Link, useNavigate } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();

  const token = localStorage.getItem("token");
  const userRole = localStorage.getItem("role");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/login");
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-slate-950 shadow-md border-b border-yellow-600/30">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        <h1 className="text-xl font-bold text-yellow-600">HAE.ID</h1>

        <div className="flex gap-4 text-sm text-white font-medium">
          <Link to="/" className="hover:text-yellow-600 transition">Home</Link>
          <Link to="/concerts" className="hover:text-yellow-600 transition">Concerts</Link>

          {/* My Booking hanya muncul kalau sudah login */}
          {token && (
            <Link to="/my-bookings" className="hover:text-yellow-600 transition">
              My Booking
            </Link>
          )}

          {/* Tampilkan Login kalau belum login, Logout kalau sudah */}
          {!token ? (
            <Link to="/login" className="text-[#d4af37] hover:text-yellow-400 transition">
              Login
            </Link>
          ) : (
            <button onClick={handleLogout} className="text-red-500 hover:text-red-400 transition">
              Logout
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}
