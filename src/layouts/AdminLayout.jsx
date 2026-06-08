import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Menu, X, LogOut, LayoutDashboard, Building2, Music, Ticket, Users, Calendar } from "lucide-react";

export default function AdminLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/login");
  };

  const menuItems = [
    { icon: LayoutDashboard, label: "Dashboard", path: "/admin" },
    { icon: Building2, label: "Venues", path: "/admin/venues" },
    { icon: Music, label: "Concerts", path: "/admin/concerts" },
    { icon: Ticket, label: "Tickets", path: "/admin/tickets" },
    { icon: Users, label: "Users", path: "/admin/users" },
    { icon: Calendar, label: "Bookings", path: "/admin/bookings" },
  ];

  return (
    <div className="flex h-screen bg-slate-950">
      {/* Sidebar — lebar berubah antara 256px (terbuka) dan 80px (collapsed) */}
      <div className={`${sidebarOpen ? "w-64" : "w-20"} bg-slate-900 border-r border-slate-800 transition-all duration-300 flex flex-col`}>
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          {sidebarOpen && <h1 className="text-2xl font-bold text-red-600">HAE Admin</h1>}
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-gray-400 hover:text-white transition">
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className="flex items-center gap-4 px-4 py-3 text-gray-400 hover:text-white hover:bg-slate-800 rounded-lg transition"
            >
              <item.icon size={20} />
              {sidebarOpen && <span className="text-sm font-medium">{item.label}</span>}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button onClick={handleLogout} className="w-full flex items-center gap-4 px-4 py-3 text-red-500 hover:text-red-400 hover:bg-red-950/20 rounded-lg transition">
            <LogOut size={20} />
            {sidebarOpen && <span className="text-sm font-medium">Logout</span>}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <div className="bg-slate-900 border-b border-slate-800 p-6">
          <h2 className="text-2xl font-bold text-white">Admin Dashboard</h2>
        </div>
        <div className="p-8">{children}</div>
      </div>
    </div>
  );
}
