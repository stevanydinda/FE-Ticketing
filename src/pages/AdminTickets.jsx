// AdminTickets.jsx
// Halaman admin untuk manajemen tiket.
// Filter tiket per konser, CRUD tiket, format harga Rupiah, dropdown nomor kursi.

import { useEffect, useState } from "react";
import AdminLayout from "../layouts/AdminLayout";
import { ticketService, concertService } from "../services/adminService";
import api from "../services/api";
import { Trash2, Edit2, Plus } from "lucide-react";

export default function AdminTickets() {

  const [tickets, setTickets] = useState([]);            // Array tiket konser yang dipilih
  const [concerts, setConcerts] = useState([]);          // Array semua konser (untuk capsule filter)
  const [selectedConcert, setSelectedConcert] = useState(""); // ID konser yang sedang dipilih

  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);      // null = create | ada id = edit

  const [formData, setFormData] = useState({
    seat_number: "",
    price: "",
    status: "available",
  });

  // Generate daftar nomor kursi A1-A10, B1-B10, ..., E1-E10
  // forEach → looping array tanpa return nilai (beda dengan map yang return array baru)
  const seats = [];
  ["A", "B", "C", "D", "E"].forEach((row) => {
    for (let i = 1; i <= 10; i++) {
      seats.push(`${row}${i}`); // Template literal: gabungkan huruf + angka
    }
  });

  // useEffect pertama → fetch semua konser sekali saat komponen muncul
  useEffect(() => {
    fetchConcerts();
  }, []);

  // useEffect kedua → fetch tiket setiap kali selectedConcert berubah
  // [selectedConcert] = dependency array berisi selectedConcert
  // Artinya: "jalankan ulang effect ini kalau selectedConcert berubah"
  useEffect(() => {
    if (selectedConcert) {
      fetchTickets();
    }
  }, [selectedConcert]); // Jalan ulang tiap selectedConcert berubah

  const fetchConcerts = async () => {
    try {
      const res = await concertService.getAll();
      setConcerts(res.data.data || []);
      // Otomatis pilih konser pertama supaya tabel langsung terisi
      if (res.data.data.length > 0) {
        setSelectedConcert(res.data.data[0].id);
      }
    } catch (error) {
      console.log(error);
    }
  };

  // Fetch tiket berdasarkan selectedConcert yang sedang aktif
  const fetchTickets = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/tickets/concert/${selectedConcert}`);
      setTickets(res.data.data || []);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  // Format angka ke Rupiah: 150000 → "150.000"
  // replace(/\B(?=(\d{3})+(?!\d))/g, ".") → regex untuk sisipkan titik setiap 3 digit
  const formatRupiah = (value) => {
    if (!value) return "";
    return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // handlePriceChange → khusus input harga
  // Hapus semua karakter non-digit dari input user
  // Jadi user ketik "150.000" → disimpan "150000" (angka bersih)
  // Tapi ditampilkan "150.000" lewat formatRupiah() di value input
  const handlePriceChange = (e) => {
    const raw = e.target.value.replace(/\D/g, ""); // \D = non-digit, /g = semua kemunculan
    setFormData({ ...formData, price: raw });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await ticketService.update(editingId, { ...formData, concertId: selectedConcert });
        alert("Ticket updated successfully");
      } else {
        await ticketService.create({ ...formData, concertId: selectedConcert });
        alert("Ticket created successfully");
      }
      resetForm();
      fetchTickets();
    } catch (error) {
      alert(error.response?.data?.message || error.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete ticket?")) return;
    try {
      await ticketService.delete(id);
      alert("Ticket deleted");
      fetchTickets();
    } catch (error) {
      alert(error.message);
    }
  };

  const handleEdit = (ticket) => {
    setEditingId(ticket.id);
    setFormData({
      seat_number: ticket.seat_number,
      price: ticket.price,
      status: ticket.status,
    });
    setShowForm(true);
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData({ seat_number: "", price: "", status: "available" });
    setShowForm(false);
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-white">Manage Tickets</h1>
          <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg">
            <Plus size={18} /> Add Ticket
          </button>
        </div>

        {/*
          Capsule filter konser
          concerts.map() → tiap konser jadi satu tombol capsule
          Klik tombol → setSelectedConcert(concert.id) → useEffect ke-2 jalan → fetch tiket baru
        */}
        <div className="flex flex-wrap gap-3">
          {concerts.map((concert) => (
            <button
              key={concert.id}
              onClick={() => setSelectedConcert(concert.id)}
              className={`px-5 py-2 rounded-full transition ${
                selectedConcert === concert.id
                  ? "bg-red-600 text-white"                         // Aktif = merah
                  : "bg-slate-700 text-gray-300 hover:bg-slate-600" // Tidak aktif = abu
              }`}
            >
              {concert.title}
            </button>
          ))}
        </div>

        {showForm && (
          <form onSubmit={handleSubmit} className="bg-slate-800 p-6 rounded-lg border border-slate-700 space-y-4">
            <h2 className="text-xl font-bold text-white">
              {editingId ? "Edit Ticket" : "Create Ticket"}
            </h2>

            <div className="grid md:grid-cols-2 gap-4">
              {/* Dropdown pilihan nomor kursi yang sudah digenerate */}
              <select name="seat_number" value={formData.seat_number} onChange={handleChange} className="bg-slate-700 text-white border border-slate-600 rounded px-4 py-2" required>
                <option value="">Select Seat</option>
                {/*
                  seats.map() → tiap nomor kursi dari array seats jadi satu option
                  key={seat} → wajib ada karena hasil map
                */}
                {seats.map((seat) => (
                  <option key={seat} value={seat}>{seat}</option>
                ))}
              </select>

              {/*
                value={formatRupiah(formData.price)} → tampilkan harga berformat
                onChange={handlePriceChange} → simpan angka bersih ke state
              */}
              <input
                type="text"
                name="price"
                placeholder="Price"
                value={formatRupiah(formData.price)}
                onChange={handlePriceChange}
                className="bg-slate-700 text-white border border-slate-600 rounded px-4 py-2"
                required
              />

              <select name="status" value={formData.status} onChange={handleChange} className="bg-slate-700 text-white border border-slate-600 rounded px-4 py-2">
                <option value="available">available</option>
                <option value="reserved">reserved</option>
                <option value="sold">sold</option>
              </select>
            </div>

            <div className="flex gap-3">
              <button type="submit"  className="bg-green-600 px-6 py-2 rounded text-white">{editingId ? "Update" : "Create"}</button>
              <button type="button" onClick={resetForm} className="bg-gray-600 px-6 py-2 rounded text-white">Cancel</button>
            </div>
          </form>
        )}

        <div className="bg-slate-800 rounded-lg border border-slate-700 overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center text-gray-400">Loading...</div>
          ) : tickets.length === 0 ? (
            <div className="p-8 text-center text-gray-400">No tickets found</div>
          ) : (
            <table className="w-full">
              <thead className="bg-slate-700">
                <tr>
                  <th className="px-6 py-3 text-left text-white">Seat</th>
                  <th className="px-6 py-3 text-left text-white">Price</th>
                  <th className="px-6 py-3 text-left text-white">Status</th>
                  <th className="px-6 py-3 text-left text-white">Actions</th>
                </tr>
              </thead>
              <tbody>
                {/* tickets.map() → tiap tiket jadi satu baris tabel */}
                {tickets.map((ticket) => (
                  <tr key={ticket.id} className="border-t border-slate-700">
                    <td className="px-6 py-4 text-white">{ticket.seat_number}</td>
                    <td className="px-6 py-4 text-gray-300">
                      {/* Number() + toLocaleString → format angka ke Rupiah */}
                      Rp {Number(ticket.price).toLocaleString("id-ID")}
                    </td>
                    <td className="px-6 py-4 text-gray-300">{ticket.status}</td>
                    <td className="px-6 py-4">
                      <div className="flex gap-3">
                        <button onClick={() => handleEdit(ticket)}    className="text-yellow-500"><Edit2  size={18} /></button>
                        <button onClick={() => handleDelete(ticket.id)} className="text-red-500">  <Trash2 size={18} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
