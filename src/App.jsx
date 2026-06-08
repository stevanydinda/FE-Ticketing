import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import ConcertList from "./pages/ConcertList";
import ConcertDetail from "./pages/ConcertDetail";
import Login from "./pages/Login";
import Register from "./pages/Register";
import MyBooking from "./pages/MyBooking";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminDashboard from "./pages/AdminDashboard";
import AdminVenues from "./pages/AdminVenues";
import AdminConcerts from "./pages/AdminConcerts";
import AdminTickets from "./pages/AdminTickets";
import AdminUsers from "./pages/AdminUsers";
import AdminBookings from "./pages/AdminBookings";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Home />} />
        <Route path="/concerts" element={<ConcertList />} />
        <Route path="/concerts/:id" element={<ConcertDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Hanya role "user" yang boleh akses */}
        <Route
          path="/my-bookings"
          element={
            <ProtectedRoute allowedRoles={["user"]}>
              <MyBooking />
            </ProtectedRoute>
          }
        />

        {/* Hanya role "admin" yang boleh akses */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/venues"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminVenues />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/concerts"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminConcerts />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/tickets"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminTickets />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminUsers />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/bookings"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminBookings />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

function NotFound() {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-6xl font-black mb-4">404</h1>
        <p className="text-gray-400 mb-6">Page not found</p>
        <a href="/" className="bg-red-900 hover:bg-red-800 px-6 py-2 rounded transition">
          Go Home
        </a>
      </div>
    </div>
  );
}

export default App;
