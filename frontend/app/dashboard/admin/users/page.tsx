'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Users, Trash2, Edit2, Shield, BookOpen, GraduationCap, UserCog, Mail, Phone, X, Check } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import api from '@/lib/api';
import { User } from '@/types/user.types';
import clsx from 'clsx';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    role: 'STUDENT' as 'ADMIN' | 'TEACHER' | 'STUDENT',
    phone: '',
  });
  const [submitLoading, setSubmitLoading] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/users');
      setUsers(res.data.data.users);
    } catch {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Delete user "${name}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/users/${id}`);
      toast.success(`User "${name}" deleted`);
      fetchUsers();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: string } } };
      toast.error(error.response?.data?.error || 'Failed to delete user');
    }
  };

  const openEditModal = (user: User) => {
    setSelectedUser(user);
    setForm({
      name: user.name,
      email: user.email,
      role: user.role as 'ADMIN' | 'TEACHER' | 'STUDENT',
      phone: user.phone || '',
    });
    setIsModalOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    if (!form.name || !form.email) {
      toast.error('Name and Email are required');
      return;
    }

    setSubmitLoading(true);
    try {
      await api.patch(`/users/${selectedUser.id}`, {
        name: form.name,
        email: form.email,
        role: form.role,
        phone: form.phone || null,
      });

      toast.success('User updated successfully');
      setIsModalOpen(false);
      fetchUsers();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: string } } };
      toast.error(error.response?.data?.error || 'Failed to update user');
    } finally {
      setSubmitLoading(false);
    }
  };

  const getRoleConfig = (role: string) => {
    switch (role) {
      case 'ADMIN': return { color: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30', icon: Shield };
      case 'TEACHER': return { color: 'text-blue-400 bg-blue-500/10 border-blue-500/30', icon: BookOpen };
      case 'STUDENT': return { color: 'text-green-400 bg-green-500/10 border-green-500/30', icon: GraduationCap };
      default: return { color: 'text-slate-400 bg-slate-500/10 border-slate-500/30', icon: UserCog };
    }
  };

  const roleCount = (role: string) => users.filter((u) => u.role === role).length;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Users className="w-6 h-6 text-primary-400" />
          User Management
        </h1>
        <p className="text-slate-400 text-sm mt-1">{users.length} registered users</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { role: 'ADMIN', icon: Shield, color: 'text-yellow-400 bg-yellow-500/10 border border-yellow-500/20' },
          { role: 'TEACHER', icon: BookOpen, color: 'text-blue-400 bg-blue-500/10 border border-blue-500/20' },
          { role: 'STUDENT', icon: GraduationCap, color: 'text-green-400 bg-green-500/10 border border-green-500/20' },
        ].map(({ role, icon: Icon, color }) => (
          <div key={role} className={clsx('glass-dark rounded-xl p-4', color)}>
            <div className="flex items-center gap-2 mb-1">
              <Icon className="w-4 h-4" />
              <span className="text-xs font-semibold">{role}</span>
            </div>
            <p className="text-2xl font-bold text-white">{roleCount(role)}</p>
          </div>
        ))}
      </div>

      {/* User table */}
      {loading ? (
        <div className="flex items-center justify-center h-40">
          <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full spinner" />
        </div>
      ) : (
        <div className="glass-dark rounded-2xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-700/50">
                <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-6 py-4">User</th>
                <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-6 py-4 hidden md:table-cell">Contact</th>
                <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-6 py-4">Role</th>
                <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-6 py-4 hidden lg:table-cell">Channels</th>
                <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-6 py-4 hidden lg:table-cell">Joined</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/30">
              {users.map((user) => {
                const roleConf = getRoleConfig(user.role);
                const RoleIcon = roleConf.icon;

                return (
                  <tr key={user.id} className="hover:bg-surface-800/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold flex-shrink-0"
                             style={{ background: 'linear-gradient(135deg, #4f46e5, #7c3aed)' }}>
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-white">{user.name}</p>
                          <p className="text-xs text-slate-400">ID: {user.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 hidden md:table-cell">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1 text-xs text-slate-400">
                          <Mail className="w-3.5 h-3.5" />
                          {user.email}
                        </div>
                        {user.phone && (
                          <div className="flex items-center gap-1 text-xs text-slate-500">
                            <Phone className="w-3.5 h-3.5" />
                            {user.phone}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={clsx('inline-flex items-center gap-1.5 text-xs px-2 py-1 rounded-full border font-medium', roleConf.color)}>
                        <RoleIcon className="w-3.5 h-3.5" />
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 hidden lg:table-cell">
                      <div className="flex gap-1 flex-wrap">
                        {user.preferences?.length > 0 ? (
                          user.preferences.map((ch) => (
                            <span key={ch} className="text-xs px-1.5 py-0.5 rounded bg-surface-800 text-slate-400 border border-slate-700">
                              {ch}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-slate-600">None</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 hidden lg:table-cell">
                      <span className="text-xs text-slate-500">
                        {formatDistanceToNow(new Date(user.createdAt), { addSuffix: true })}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEditModal(user)}
                          className="p-2 text-slate-400 hover:text-primary-400 hover:bg-primary-500/10 rounded-lg transition-all"
                          title="Edit user"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        {user.role !== 'ADMIN' && (
                          <button
                            onClick={() => handleDelete(user.id, user.name)}
                            className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
                            title="Delete user"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Edit User Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md glass-dark rounded-2xl p-6 shadow-2xl animate-fade-in border border-slate-700">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <UserCog className="w-5 h-5 text-primary-400" />
                Modify User Details
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-surface-800 transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Full Name"
                  className="w-full px-4 py-3 rounded-xl bg-surface-800 border border-slate-700 text-white placeholder-slate-500
                             focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all"
                  disabled={submitLoading}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="name@campus.edu"
                  className="w-full px-4 py-3 rounded-xl bg-surface-800 border border-slate-700 text-white placeholder-slate-500
                             focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all"
                  disabled={submitLoading}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Role
                </label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value as any })}
                  className="w-full px-4 py-3 rounded-xl bg-surface-800 border border-slate-700 text-white
                             focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all"
                  disabled={submitLoading}
                >
                  <option value="STUDENT">Student</option>
                  <option value="TEACHER">Teacher</option>
                  <option value="ADMIN">Administrator</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Phone Number
                </label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+1-555-0100"
                  className="w-full px-4 py-3 rounded-xl bg-surface-800 border border-slate-700 text-white placeholder-slate-500
                             focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all"
                  disabled={submitLoading}
                />
              </div>

              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-700/50">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-400 hover:text-white hover:bg-surface-800 transition-all"
                  disabled={submitLoading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl font-semibold text-white btn-primary flex items-center gap-1.5 disabled:opacity-50"
                  disabled={submitLoading}
                >
                  {submitLoading ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full spinner" />
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
