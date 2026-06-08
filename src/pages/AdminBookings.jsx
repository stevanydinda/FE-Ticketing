

import { useEffect, useState } from "react";
import AdminLayout from "../layouts/AdminLayout";
import { bookingService } from "../services/adminService";
import { Download, Calendar } from "lucide-react";

export default function AdminBookings() {

  // useState([]) → state array untuk nyimpan semua booking
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  // useEffect → fetch semua booking sekali saat komponen pertama muncul
  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const res = await bookingService.getAll();
      setBookings(res.data.data || []);
    } catch (error) {
      alert("Error fetching bookings: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  // Export data booking ke file Excel
  const handleExport = async () => {
    try {
      // bookingService.export() → response bertipe blob (binary file)
      const res = await bookingService.export();

      // URL.createObjectURL → buat URL sementara dari blob untuk didownload
      const url = window.URL.createObjectURL(new Blob([res.data]));

      // Buat elemen <a> secara programatik dan trigger klik → browser mulai download
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "bookings.xlsx"); // Nama file yang akan didownload
      document.body.appendChild(link);
      link.click();   // Trigger download
      link.remove();  // Bersihkan elemen setelah dipakai

      // Bebaskan memori URL objek
      window.URL.revokeObjectURL(url);
    } catch (error) {
      alert(error.response?.data?.message || error.message);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-white">Manage Bookings</h1>
            <p className="text-gray-400 mt-2">View all concert ticket bookings</p>
          </div>
          <button onClick={handleExport} className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition">
            <Download size={20} /> Export
          </button>
        </div>

        <div className="bg-slate-800 rounded-lg border border-slate-700 overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center text-gray-400">Loading bookings...</div>
          ) : bookings.length === 0 ? (
            <div className="p-8 text-center text-gray-400">No bookings found</div>
          ) : (
            <table className="w-full">
              <thead className="bg-slate-700">
                <tr>
                  <th className="px-6 py-3 text-left text-white font-semibold">ID</th>
                  <th className="px-6 py-3 text-left text-white font-semibold">User</th>
                  <th className="px-6 py-3 text-left text-white font-semibold">Concert</th>
                  <th className="px-6 py-3 text-left text-white font-semibold">Seat</th>
                  <th className="px-6 py-3 text-left text-white font-semibold">Price</th>
                  <th className="px-6 py-3 text-left text-white font-semibold">Status</th>
                  <th className="px-6 py-3 text-left text-white font-semibold">Booking Date</th>
                </tr>
              </thead>
              <tbody>
                {/*
                  bookings.map() → tiap booking jadi satu baris tabel
                  booking = satu objek booking
                  key={booking.id} → wajib ada karena hasil map
                */}
                {bookings.map((booking) => (
                  <tr key={booking.id} className="border-t border-slate-700 hover:bg-slate-700/50 transition">
                    <td className="px-6 py-4 text-white font-semibold">{booking.id}</td>
                    <td className="px-6 py-4 text-gray-300">
                      <div>
                        {/* Optional chaining ?. → tidak error kalau booking.user null */}
                        <div className="font-semibold text-white">{booking.user?.name || `User #${booking.userId}`}</div>
                        <div className="text-xs text-gray-400">{booking.user?.email || ""}</div>
                      </div>
                    </td>
                    {/* Akses data bersarang: ticket → concert → title */}
                    <td className="px-6 py-4 text-gray-300">{booking.ticket?.concert?.title || "N/A"}</td>
                    <td className="px-6 py-4 text-gray-300 font-mono">{booking.ticket?.seat_number || "N/A"}</td>
                    <td className="px-6 py-4 text-gray-300">
                      Rp {booking.ticket?.price ? Number(booking.ticket.price).toLocaleString("id-ID") : "0"}
                    </td>
                    <td className="px-6 py-4">
                      {/* Badge warna berbeda sesuai status */}
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        booking.status === "confirmed" ? "bg-green-900 text-green-200"
                        : booking.status === "pending" ? "bg-yellow-900 text-yellow-200"
                        : "bg-red-900 text-red-200"
                      }`}>
                        {booking.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-300">
                      <div className="flex items-center gap-2">
                        <Calendar size={16} className="text-gray-400" />
                        {/* new Date().toLocaleDateString → format tanggal ke teks lokal */}
                        {new Date(booking.createdAt).toLocaleDateString("id-ID")}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Kartu ringkasan statistik */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
            <h3 className="text-sm text-gray-400 mb-2">Total Bookings</h3>
            {/* bookings.length → panjang array = jumlah total booking */}
            <p className="text-3xl font-bold text-white">{bookings.length}</p>
          </div>
          <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
            <h3 className="text-sm text-gray-400 mb-2">Confirmed</h3>
            {/* filter() → ambil hanya booking dengan status confirmed, hitung .length nya */}
            <p className="text-3xl font-bold text-green-400">
              {bookings.filter(b => b.status === "confirmed").length}
            </p>
          </div>
          <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
            <h3 className="text-sm text-gray-400 mb-2">Pending</h3>
            <p className="text-3xl font-bold text-yellow-400">
              {bookings.filter(b => b.status === "pending").length}
            </p>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
