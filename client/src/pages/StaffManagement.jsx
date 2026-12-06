import React, { useState, useEffect } from 'react';
import { Users, Plus, X, Trash2, Edit2, Shield, ChefHat, Bell, Receipt, Check } from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';

export default function StaffManagement() {
  const [staffList, setStaffList] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('waiter');
  const [password, setPassword] = useState('password123');
  const { addToast } = useToast();

  const fetchStaff = async () => {
    try {
      const res = await api.get('/staff');
      if (res.data.success) {
        setStaffList(res.data.staff);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name || !email || !password) return;

    try {
      const res = await api.post('/staff', { name, email, phone, role, password });
      if (res.data.success) {
        addToast({ title: 'Staff Member Added', message: `${name} has been given ${role} access.`, type: 'success' });
        setIsModalOpen(false);
        setName('');
        setEmail('');
        setPhone('');
        fetchStaff();
      }
    } catch (err) {
      addToast({ title: 'Error', message: err.response?.data?.message || 'Failed to add staff member.', type: 'error' });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this staff account?')) return;
    try {
      await api.delete(`/staff/${id}`);
      addToast({ title: 'Staff Removed', message: 'Account deactivated.', type: 'info' });
      fetchStaff();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-800">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-black text-white">Staff & Role Permissions</h1>
          </div>
          <p className="text-xs text-zinc-400 mt-0.5">Manage managers, waitstaff, station chefs, and cashiers</p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-3.5 py-1.5 rounded-lg bg-[#d9531e] hover:bg-[#c24413] text-white text-xs font-medium flex items-center gap-1.5 transition active:translate-y-px"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Staff Member</span>
        </button>
      </div>

      <div className="rounded-3xl bg-[#121212] border border-zinc-800 shadow-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-800 text-zinc-400 font-bold uppercase tracking-wider bg-zinc-950/40">
                <th className="py-3.5 px-4">Staff Name</th>
                <th className="py-3.5 px-4">Email</th>
                <th className="py-3.5 px-4">Phone</th>
                <th className="py-3.5 px-4">Role Assigned</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60 font-medium">
              {staffList.map(member => (
                <tr key={member.id} className="hover:bg-zinc-900/40 transition">
                  <td className="py-3.5 px-4 flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-zinc-800 text-white font-bold flex items-center justify-center text-xs">
                      {member.name[0]}
                    </div>
                    <span className="font-bold text-white">{member.name}</span>
                  </td>
                  <td className="py-3.5 px-4 text-zinc-300 font-mono">{member.email}</td>
                  <td className="py-3.5 px-4 text-zinc-400">{member.phone || '—'}</td>
                  <td className="py-3.5 px-4">
                    <span className="capitalize px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#FF642D]/15 text-[#FF8A50] border border-[#FF642D]/30">
                      {member.role}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-emerald-400 font-bold">● Active</td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      onClick={() => handleDelete(member.id)}
                      className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 transition"
                      title="Delete account"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-[#141414] border border-zinc-800 rounded-3xl p-6 shadow-2xl space-y-4 animate-in zoom-in-95">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-white text-base">New Staff Account</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-zinc-400 uppercase mb-1">Full Name</label>
                <input
                  type="text"
                  placeholder="e.g. Rahul Sharma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-[#FF642D]"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-zinc-400 uppercase mb-1">Email Address</label>
                <input
                  type="email"
                  placeholder="rahul@zaika.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-[#FF642D]"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-zinc-400 uppercase mb-1">Phone (Optional)</label>
                <input
                  type="text"
                  placeholder="+91 98765 00000"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-[#FF642D]"
                />
              </div>

              <div>
                <label className="block font-bold text-zinc-400 uppercase mb-1">System Role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-[#FF642D]"
                >
                  <option value="waiter">Waiter / Floor Staff</option>
                  <option value="kitchen">Kitchen Staff (Chef)</option>
                  <option value="cashier">POS Cashier</option>
                  <option value="manager">Restaurant Manager</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-zinc-400 uppercase mb-1">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-[#FF642D]"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-[#d9531e] hover:bg-[#c24413] text-white font-medium text-xs transition active:translate-y-px mt-2"
              >
                Create Staff Account
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
