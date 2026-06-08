// AdminDashboard.jsx
// Halaman utama admin. Tampilkan statistik ringkasan dan bar chart booking.

import { useEffect, useState } from "react";
import AdminLayout from "../layouts/AdminLayout";
import { venueService, concertService, ticketService, userService, bookingService } from "../services/adminService";
import { BarChart3, Users, Music, Ticket, Building2, Calendar } from "lucide-react";

export default function AdminDashboard() {

  // useState → state untuk nyimpan semua angka statistik
  const [stats, setStats] = useState({
    venues: 0,
    concerts: 0,
    tickets: 0,
    users: 0,
    bookings: 0,
    confirmedBookings: 0,
    pendingBookings: 0,
  });

  // useState → state untuk tahu apakah data masih loading
  // true = masih loading (tampilkan "...") | false = sudah selesai
  const [loading, setLoading] = useState(true);

  // useEffect → jalan sekali saat komponen pertama muncul
  // [] = dependency array kosong = hanya jalan SEKALI
  useEffect(() => {
    const fetchStats = async () => {
      try {
        /*
          Promise.all([...]) → jalankan semua request SECARA BERSAMAAN (paralel)
          Bukan satu per satu (sequential), jadi lebih cepat
          Hasilnya array sesuai urutan: [venuesRes, concertsRes, ...]
          Baru lanjut ke baris berikutnya kalau SEMUA request selesai
        */
        const [venuesRes, concertsRes, ticketsRes, usersRes, bookingsRes] = await Promise.all([
          venueService.getAll(),
          concertService.getAll(),
          ticketService.getAll(),
          userService.getAll(),
          bookingService.getAll(),
        ]);

        const bookings = bookingsRes.data.data || [];

        // filter() → buat nyaring array, ambil hanya yang memenuhi kondisi
        const confirmedBookings = bookings.filter(b => b.status === "confirmed").length;
        const pendingBookings = bookings.filter(b => b.status === "pending").length;

        // Update state dengan semua data yang sudah di-fetch
        setStats({
          venues: venuesRes.data.data?.length || 0,
          concerts: concertsRes.data.data?.length || 0,
          tickets: ticketsRes.data.data?.length || 0,
          users: usersRes.data.data?.length || 0,
          bookings: bookings.length,
          confirmedBookings,
          pendingBookings,
        });
      } catch (error) {
        console.error("Error fetching stats:", error);
      } finally {
        // finally → selalu jalan baik try berhasil maupun catch error
        setLoading(false); // Matikan loading apapun hasilnya
      }
    };

    fetchStats();
  }, []);

  /*
    StatCard = komponen kecil yang dibuat di dalam komponen ini
    Bisa terima props: icon, label, value, color
    Ini contoh "komponen reusable" → dipakai 5x di bawah tanpa tulis ulang HTML-nya
  */
  const StatCard = ({ icon: Icon, label, value, color }) => (
    <div className="bg-slate-800 rounded-lg p-6 border border-slate-700 hover:border-slate-600 transition">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-400 text-sm mb-1">{label}</p>
          {/* Kalau loading = true, tampilkan "..." | kalau false, tampilkan angka */}
          <p className="text-3xl font-bold text-white">{loading ? "..." : value}</p>
        </div>
        <Icon className={`text-${color}-500`} size={32} />
      </div>
    </div>
  );

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Welcome to Admin Panel</h1>
          <p className="text-gray-400">Manage your concert ticketing system</p>
        </div>

        {/* Render 5 kartu statistik dengan komponen StatCard yang sama */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          <StatCard icon={Building2} label="Venues"   value={stats.venues}   color="blue"   />
          <StatCard icon={Music}     label="Concerts" value={stats.concerts} color="purple" />
          <StatCard icon={Ticket}    label="Tickets"  value={stats.tickets}  color="green"  />
          <StatCard icon={Users}     label="Users"    value={stats.users}    color="yellow" />
          <StatCard icon={Calendar}  label="Bookings" value={stats.bookings} color="red"    />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Quick Actions */}
          <div className="lg:col-span-2 bg-slate-800 rounded-lg p-6 border border-slate-700 flex flex-col justify-between min-h-[300px]">
            <div>
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <BarChart3 size={24} className="text-red-500" />
                Quick Actions
              </h2>
              <p className="text-gray-400 mb-6">Use the sidebar menu or direct shortcuts below to manage resources.</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              <a href="/admin/venues"   className="bg-blue-600   hover:bg-blue-700   text-white px-4 py-3.5 rounded-xl transition text-center font-semibold text-sm">Manage Venues</a>
              <a href="/admin/concerts" className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-3.5 rounded-xl transition text-center font-semibold text-sm">Manage Concerts</a>
              <a href="/admin/tickets"  className="bg-green-600  hover:bg-green-700  text-white px-4 py-3.5 rounded-xl transition text-center font-semibold text-sm">Manage Tickets</a>
              <a href="/admin/users"    className="bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-3.5 rounded-xl transition text-center font-semibold text-sm">View Users</a>
              <a href="/admin/bookings" className="bg-red-600    hover:bg-red-700    text-white px-4 py-3.5 rounded-xl transition text-center font-semibold text-sm">View Bookings</a>
            </div>
          </div>

          {/* Bar Chart Booking Status */}
          <div className="bg-slate-800 rounded-lg p-6 border border-slate-700 flex flex-col justify-between min-h-[300px]">
            <div>
              <h2 className="text-xl font-bold text-white mb-2">Booking Status Chart</h2>
              <p className="text-gray-400 text-xs mb-6">Overview of ticket bookings status distribution.</p>
            </div>

            <div className="flex items-end justify-center h-36 gap-8 px-4 pb-4 border-b border-slate-700/60">
              {/* Bar hijau untuk Confirmed */}
              <div className="flex flex-col items-center gap-1.5 w-16 group">
                <span className="text-xs text-green-400 font-bold opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  {stats.confirmedBookings}
                </span>
                <div
                  className="bg-green-500 w-full rounded-t-lg transition-all duration-500 hover:bg-green-400"
                  style={{
                    /*
                      Tinggi bar dihitung secara dinamis:
                      (jumlah confirmed / total) * 80 + 10
                      Kalau total = 0, tinggi = 10px (supaya tidak hilang)
                      Ini inline style bukan Tailwind karena nilainya dinamis
                    */
                    height: `${stats.bookings > 0 ? (stats.confirmedBookings / stats.bookings) * 80 + 10 : 10}px`,
                  }}
                ></div>
                <span className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">Confirmed</span>
              </div>

              {/* Bar kuning untuk Pending */}
              <div className="flex flex-col items-center gap-1.5 w-16 group">
                <span className="text-xs text-yellow-400 font-bold opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  {stats.pendingBookings}
                </span>
                <div
                  className="bg-yellow-500 w-full rounded-t-lg transition-all duration-500 hover:bg-yellow-400"
                  style={{
                    height: `${stats.bookings > 0 ? (stats.pendingBookings / stats.bookings) * 80 + 10 : 10}px`,
                  }}
                ></div>
                <span className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">Pending</span>
              </div>
            </div>

            <div className="flex justify-between items-center text-xs text-gray-400 mt-4 px-2">
              <span>Total Bookings: <strong className="text-white">{stats.bookings}</strong></span>
              <span className="flex items-center gap-2">
                <span className="flex items-center gap-1 text-green-400"><span className="w-1.5 h-1.5 rounded-full bg-green-500"></span> {stats.confirmedBookings}</span>
                <span className="flex items-center gap-1 text-yellow-400"><span className="w-1.5 h-1.5 rounded-full bg-yellow-500"></span> {stats.pendingBookings}</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
