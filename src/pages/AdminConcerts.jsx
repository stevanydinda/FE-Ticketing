// AdminConcerts.jsx
// Halaman admin untuk manajemen konser. CRUD + upload banner (multipart/form-data).

import { useEffect, useState } from "react";
import AdminLayout from "../layouts/AdminLayout";
import { concertService } from "../services/adminService";
import { Trash2, Edit2, Plus } from "lucide-react";

export default function AdminConcerts() {
  const [concerts, setConcerts] = useState([]); // Array semua konser
  const [previewBanner, setPreviewBanner] = useState(""); // URL preview gambar sebelum diupload
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null); // null = create | ada id = edit

  // State form: banner bisa berupa File object (saat upload) atau null
  const [formData, setFormData] = useState({
    title: "",
    concert_date: "",
    banner: "",
    venueId: "",
  });

  // useEffect → fetch sekali saat komponen pertama muncul
  useEffect(() => {
    fetchConcerts();
  }, []);

  const fetchConcerts = async () => {
    try {
      setLoading(true);
      const res = await concertService.getAll();
      setConcerts(res.data.data || []);
    } catch (error) {
      alert("Error fetching concerts: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // handleSubmit → pakai FormData karena ada upload file (multipart/form-data)
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // FormData → format data khusus untuk kirim file ke server
      // Berbeda dengan JSON biasa, FormData bisa handle binary (gambar)
      const payload = new FormData();
      payload.append("title", formData.title);
      payload.append("concert_date", formData.concert_date);
      payload.append("venueId", formData.venueId);

      // Hanya append banner kalau user pilih file baru
      // instanceof File → cek apakah nilai banner adalah objek File
      if (formData.banner instanceof File) {
        payload.append("banner", formData.banner);
      }

      if (editingId) {
        await concertService.update(editingId, payload);
        alert("Concert updated successfully");
      } else {
        await concertService.create(payload);
        alert("Concert created successfully");
      }

      resetForm();
      fetchConcerts();
    } catch (error) {
      alert("Error: " + (error.response?.data?.message || error.message));
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this concert?")) {
      try {
        await concertService.delete(id);
        alert("Concert deleted successfully");
        fetchConcerts();
      } catch (error) {
        alert("Error: " + (error.response?.data?.message || error.message));
      }
    }
  };

  const handleEdit = (concert) => {
    setEditingId(concert.id);
    setFormData({
      title: concert.title,
      concert_date: concert.concert_date?.split("T")[0], // Ambil hanya bagian tanggal (YYYY-MM-DD)
      venueId: concert.venueId,
      banner: null, // Reset supaya tidak kirim ulang banner lama kalau tidak diubah
    });
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({ title: "", concert_date: "", venueId: "", banner: null });
    setPreviewBanner("");
    setEditingId(null);
    setShowForm(false);
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-white">Manage Concerts</h1>
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition"
          >
            <Plus size={20} /> Add Concert
          </button>
        </div>

        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="bg-slate-800 rounded-lg p-6 border border-slate-700 space-y-4"
          >
            <h2 className="text-xl font-bold text-white">
              {editingId ? "Edit Concert" : "Create New Concert"}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                name="title"
                placeholder="Concert Title"
                value={formData.title}
                onChange={handleChange}
                className="bg-slate-700 text-white border border-slate-600 rounded px-4 py-2 focus:outline-none focus:border-purple-500"
                required
              />
              <input
                type="text"
                name="venueId"
                placeholder="Venue ID"
                value={formData.venueId}
                onChange={handleChange}
                className="bg-slate-700 text-white border border-slate-600 rounded px-4 py-2 focus:outline-none focus:border-purple-500"
                required
              />
              <input
                type="date"
                name="concert_date"
                value={formData.concert_date}
                onChange={handleChange}
                className="bg-slate-700 text-white border border-slate-600 rounded px-4 py-2 focus:outline-none focus:border-purple-500"
                required
              />

              {/*
                Input file untuk upload banner
                e.target.files[0] → ambil file pertama yang dipilih user
                URL.createObjectURL(file) → buat URL sementara di browser untuk preview
                URL ini tidak perlu upload ke server dulu, langsung bisa ditampilkan di img src
              */}
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files[0];
                  setFormData({ ...formData, banner: file }); // Simpan File object ke state
                  if (file) {
                    setPreviewBanner(URL.createObjectURL(file)); // Buat URL preview
                  }
                }}
                className="bg-slate-700 text-white border border-slate-600 rounded px-4 py-2"
              />
            </div>

            {/* Preview gambar hanya tampil kalau previewBanner tidak kosong */}
            {previewBanner && (
              <img
                src={previewBanner}
                alt="Preview"
                className="w-48 rounded border border-slate-600"
              />
            )}

            <div className="flex gap-3">
              <button
                type="submit"
                className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded transition"
              >
                {editingId ? "Update" : "Create"}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-2 rounded transition"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <div className="bg-slate-800 rounded-lg border border-slate-700 overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center text-gray-400">
              Loading concerts...
            </div>
          ) : concerts.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              No concerts found
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-slate-700">
                <tr>
                  <th className="px-6 py-3 text-left text-white font-semibold">
                    Title
                  </th>
                  <th className="px-6 py-3 text-left text-white font-semibold">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-white font-semibold">
                    Banner
                  </th>
                  <th className="px-6 py-3 text-left text-white font-semibold">
                    Venue ID
                  </th>
                  <th className="px-6 py-3 text-left text-white font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {/* concerts.map() → tiap konser jadi satu baris tabel */}
                {concerts.map((concert) => (
                  <tr
                    key={concert.id}
                    className="border-t border-slate-700 hover:bg-slate-700/50 transition"
                  >
                    <td className="px-6 py-4 text-white">{concert.title}</td>
                    <td className="px-6 py-4 text-gray-300">
                      {/* .toISOString().split("T")[0] → ambil hanya bagian tanggal */}
                      {
                        new Date(concert.concert_date)
                          .toISOString()
                          .split("T")[0]
                      }
                    </td>
                    <td className="px-6 py-4">
                      {concert.banner ? (
                        <img
                          src={concert.banner}
                          alt={concert.title}
                          className="w-40 h-24 object-cover rounded"
                          onError={(e) => {
                            console.log("Image failed:", concert.banner);
                          }}
                        />
                      ) : (
                        <span className="text-gray-400">No Image</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-white">{concert.venueId}</td>
                    <td className="px-6 py-4">
                      <div className="flex gap-3">
                        <button
                          onClick={() => handleEdit(concert)}
                          className="text-yellow-500 hover:text-yellow-400 transition"
                        >
                          <Edit2 size={18} />
                        </button>
                        <button
                          onClick={() => handleDelete(concert.id)}
                          className="text-red-500 hover:text-red-400 transition"
                        >
                          {" "}
                          <Trash2 size={18} />
                        </button>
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
