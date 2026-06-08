// AdminVenues.jsx
// Halaman admin untuk manajemen venue. CRUD: lihat, tambah, edit, hapus.

import { useEffect, useState } from "react";
import AdminLayout from "../layouts/AdminLayout";
import { venueService } from "../services/adminService";
import { Trash2, Edit2, Plus } from "lucide-react";

export default function AdminVenues() {

  // useState([]) → state array untuk nyimpan daftar venue dari API
  const [venues, setVenues] = useState([]);

  // useState(true) → awalnya true karena langsung fetch saat komponen muncul
  const [loading, setLoading] = useState(true);

  // useState(false) → kontrol apakah form ditampilkan atau tidak
  const [showForm, setShowForm] = useState(false);

  // useState(null) → null = mode create | diisi id = mode edit
  const [editingId, setEditingId] = useState(null);

  // useState → state untuk nilai input form
  const [formData, setFormData] = useState({
    name: "",
    location: "",
    capacity: "",
  });

  // useEffect → fetch venue sekali saat komponen pertama muncul
  useEffect(() => {
    fetchVenues();
  }, []);

  const fetchVenues = async () => {
    try {
      setLoading(true);
      const res = await venueService.getAll();
      // res.data.data = array venue dari backend
      // || [] = fallback kalau datanya null/undefined
      setVenues(res.data.data || []);
    } catch (error) {
      alert("Error fetching venues: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  // handleChange → satu fungsi untuk semua input form
  // Spread ...formData supaya properti yang tidak berubah tetap tersimpan
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // handleSubmit → create atau update tergantung editingId
  const handleSubmit = async (e) => {
    e.preventDefault(); // Cegah reload
    try {
      if (editingId) {
        // editingId ada → mode edit → kirim PUT
        await venueService.update(editingId, formData);
        alert("Venue updated successfully");
      } else {
        // editingId null → mode create → kirim POST
        await venueService.create(formData);
        alert("Venue created successfully");
      }
      resetForm();
      fetchVenues(); // Refresh tabel
    } catch (error) {
      alert("Error: " + (error.response?.data?.message || error.message));
    }
  };

  // handleDelete → hapus venue setelah konfirmasi
  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this venue?")) {
      try {
        await venueService.delete(id);
        alert("Venue deleted successfully");
        fetchVenues();
      } catch (error) {
        alert("Error: " + (error.response?.data?.message || error.message));
      }
    }
  };

  // handleEdit → isi form dengan data venue yang dipilih, set editingId
  const handleEdit = (venue) => {
    setEditingId(venue.id); // Tandai sedang edit id ini
    setFormData({           // Isi form dengan data yang ada
      name: venue.name,
      location: venue.location,
      capacity: venue.capacity,
    });
    setShowForm(true); // Tampilkan form
  };

  // resetForm → bersihkan form, kembali ke mode create
  const resetForm = () => {
    setFormData({ name: "", location: "", capacity: "" });
    setEditingId(null);  // null = kembali ke mode create
    setShowForm(false);  // Sembunyikan form
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-white">Manage Venues</h1>
          {/* Toggle form: kalau showForm true → false, kalau false → true */}
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
          >
            <Plus size={20} />
            Add Venue
          </button>
        </div>

        {/* Form hanya render kalau showForm = true */}
        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="bg-slate-800 rounded-lg p-6 border border-slate-700 space-y-4"
          >
            <h2 className="text-xl font-bold text-white">
              {/* Judul form berubah sesuai mode */}
              {editingId ? "Edit Venue" : "Create New Venue"}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input type="text"   name="name"     placeholder="Venue Name" value={formData.name}     onChange={handleChange} className="bg-slate-700 text-white border border-slate-600 rounded px-4 py-2 focus:outline-none focus:border-blue-500" required />
              <input type="text"   name="location" placeholder="Location"   value={formData.location} onChange={handleChange} className="bg-slate-700 text-white border border-slate-600 rounded px-4 py-2 focus:outline-none focus:border-blue-500" required />
              <input type="number" name="capacity" placeholder="Capacity"   value={formData.capacity} onChange={handleChange} className="bg-slate-700 text-white border border-slate-600 rounded px-4 py-2 focus:outline-none focus:border-blue-500" required />
            </div>
            <div className="flex gap-3">
              <button type="submit"  className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded transition">{editingId ? "Update" : "Create"}</button>
              <button type="button" onClick={resetForm} className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-2 rounded transition">Cancel</button>
            </div>
          </form>
        )}

        <div className="bg-slate-800 rounded-lg border border-slate-700 overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-gray-400">Loading venues...</div>
          ) : venues.length === 0 ? (
            <div className="p-8 text-center text-gray-400">No venues found</div>
          ) : (
            <table className="w-full">
              <thead className="bg-slate-700">
                <tr>
                  <th className="px-6 py-3 text-left text-white font-semibold">Name</th>
                  <th className="px-6 py-3 text-left text-white font-semibold">Location</th>
                  <th className="px-6 py-3 text-left text-white font-semibold">Capacity</th>
                  <th className="px-6 py-3 text-left text-white font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {/*
                  venues.map() → looping array venues, tiap item jadi satu baris tabel
                  venue = satu objek venue
                  key={venue.id} → wajib ada untuk performa React
                */}
                {venues.map((venue) => (
                  <tr key={venue.id} className="border-t border-slate-700 hover:bg-slate-700/50 transition">
                    <td className="px-6 py-4 text-white">{venue.name}</td>
                    <td className="px-6 py-4 text-gray-300">{venue.location}</td>
                    <td className="px-6 py-4 text-gray-300">{venue.capacity}</td>
                    <td className="px-6 py-4">
                      <div className="flex gap-3">
                        {/* Kirim seluruh objek venue ke handleEdit supaya form langsung terisi */}
                        <button onClick={() => handleEdit(venue)}      className="text-yellow-500 hover:text-yellow-400 transition"><Edit2  size={18} /></button>
                        {/* Kirim hanya id ke handleDelete */}
                        <button onClick={() => handleDelete(venue.id)} className="text-red-500 hover:text-red-400 transition">  <Trash2 size={18} /></button>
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
