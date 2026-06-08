import { Navigate } from "react-router-dom";

// allowedRoles → array role yang boleh akses, contoh: ["admin"] atau ["user"]
export default function ProtectedRoute({ children, allowedRoles }) {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  // Belum login → ke halaman login
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // Sudah login tapi role tidak ada di allowedRoles → ke home
  if (!allowedRoles.includes(role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}
