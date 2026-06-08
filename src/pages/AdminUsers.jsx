// AdminUsers.jsx
// Halaman admin untuk melihat daftar semua user. Read-only (tidak ada edit/delete).

import { useEffect, useState } from "react";
import AdminLayout from "../layouts/AdminLayout";
import { userService } from "../services/adminService";
import { Mail, User } from "lucide-react";

export default function AdminUsers() {

  // useState([]) → state array untuk nyimpan daftar user
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // useEffect → fetch user sekali saat komponen pertama muncul
  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await userService.getAll();
      setUsers(res.data.data || []);
    } catch (error) {
      alert("Error fetching users: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-white">Manage Users</h1>
          <p className="text-gray-400 mt-2">View and manage system users</p>
        </div>

        <div className="bg-slate-800 rounded-lg border border-slate-700 overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center text-gray-400">Loading users...</div>
          ) : users.length === 0 ? (
            <div className="p-8 text-center text-gray-400">No users found</div>
          ) : (
            <table className="w-full">
              <thead className="bg-slate-700">
                <tr>
                  <th className="px-6 py-3 text-left text-white font-semibold">ID</th>
                  <th className="px-6 py-3 text-left text-white font-semibold">Name</th>
                  <th className="px-6 py-3 text-left text-white font-semibold">Email</th>
                  <th className="px-6 py-3 text-left text-white font-semibold">Role</th>
                </tr>
              </thead>
              <tbody>
                {/*
                  users.map() → tiap user jadi satu baris tabel
                  user = satu objek user dari array
                  key={user.id} → wajib ada karena hasil map
                */}
                {users.map((user) => (
                  <tr key={user.id} className="border-t border-slate-700 hover:bg-slate-700/50 transition">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <User size={16} className="text-gray-400" />
                        <span className="text-white text-sm">{user.id}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-white">{user.name}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Mail size={16} className="text-gray-400" />
                        <span className="text-gray-300">{user.email}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {/* Badge merah untuk admin, biru untuk user biasa */}
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        user.role === "admin" ? "bg-red-900 text-red-200" : "bg-blue-900 text-blue-200"
                      }`}>
                        {user.role}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Statistik dihitung langsung dari array users di state, bukan request API baru */}
        <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
          <h2 className="text-lg font-bold text-white mb-2">User Statistics</h2>
          {/* users.length → jumlah total semua user */}
          <p className="text-gray-400">Total Users: <span className="text-white font-bold">{users.length}</span></p>
          {/* filter() → hitung user dengan role "admin" */}
          <p className="text-gray-400">Admins: <span className="text-red-400 font-bold">{users.filter(u => u.role === "admin").length}</span></p>
          {/* filter() → hitung user dengan role selain "admin" */}
          <p className="text-gray-400">Regular Users: <span className="text-blue-400 font-bold">{users.filter(u => u.role !== "admin").length}</span></p>
        </div>
      </div>
    </AdminLayout>
  );
}
