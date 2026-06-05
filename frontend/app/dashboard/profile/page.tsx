'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { User as UserIcon, Settings, Save, Mail, Phone, Bell, Lock, Shield } from 'lucide-react';
import api from '@/lib/api';
import { getUser, setAuth } from '@/lib/auth';
import { User } from '@/types/user.types';
import { NotificationChannel } from '@/types/user.types';
import ChannelSelector from '@/components/ChannelSelector';

export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const [channels, setChannels] = useState<NotificationChannel[]>([]);
  const [savingPrefs, setSavingPrefs] = useState(false);
  
  // Profile edit states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    const u = getUser();
    if (u) {
      setUser(u);
      setChannels(u.preferences || ['EMAIL']);
      setName(u.name);
      setEmail(u.email);
      setPhone(u.phone || '');
    }
  }, []);

  const handleSavePreferences = async () => {
    if (!user) return;
    if (channels.length === 0) {
      toast.error('Please select at least one notification channel');
      return;
    }

    setSavingPrefs(true);
    try {
      await api.patch(`/users/${user.id}/preferences`, { channels });
      const updatedUser = { ...user, preferences: channels };
      setUser(updatedUser);
      const token = localStorage.getItem('scanms_token');
      if (token) setAuth(token, updatedUser);
      toast.success('Notification preferences updated');
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: string } } };
      toast.error(error.response?.data?.error || 'Failed to update preferences');
    } finally {
      setSavingPrefs(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!name || !email) {
      toast.error('Name and Email are required');
      return;
    }

    setSavingProfile(true);
    try {
      const updateData: any = {
        name,
        email,
        phone: phone || null,
      };

      if (password) {
        if (password.length < 6) {
          toast.error('Password must be at least 6 characters');
          return;
        }
        updateData.password = password;
      }

      const res = await api.patch(`/users/${user.id}`, updateData);
      const updatedUser = res.data.data.user;
      
      setUser(updatedUser);
      // Sync local auth storage
      const token = localStorage.getItem('scanms_token');
      if (token) setAuth(token, updatedUser);

      toast.success('Profile details updated successfully');
      setPassword(''); // clear password field
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: string } } };
      toast.error(error.response?.data?.error || 'Failed to update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'ADMIN': return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30';
      case 'TEACHER': return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
      case 'STUDENT': return 'bg-green-500/20 text-green-300 border-green-500/30';
      default: return '';
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <UserIcon className="w-6 h-6 text-primary-400" />
          Profile & Preferences
        </h1>
        <p className="text-slate-400 text-sm mt-1">Manage your account and notification settings</p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {/* Account Summary Card */}
        <div className="glass-dark rounded-2xl p-6">
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-3xl font-bold flex-shrink-0"
                 style={{ background: 'linear-gradient(135deg, #4f46e5, #7c3aed)' }}>
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">{user.name}</h3>
              <span className={`inline-block text-xs px-2.5 py-1 rounded-full border font-medium mt-1 ${getRoleBadge(user.role)}`}>
                {user.role}
              </span>
              <p className="text-xs text-slate-500 mt-2">
                Member Since: {new Date(user.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </div>
          </div>
        </div>

        {/* Edit Profile Form */}
        <div className="glass-dark rounded-2xl p-6">
          <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-5 flex items-center gap-2">
            <Settings className="w-4 h-4 text-primary-400" />
            Edit Profile Details
          </h2>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Full Name
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
                  <UserIcon className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-surface-800 border border-slate-700 text-white placeholder-slate-500
                             focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all text-sm"
                  disabled={savingProfile}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Email Address
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@campus.edu"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-surface-800 border border-slate-700 text-white placeholder-slate-500
                             focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all text-sm"
                  disabled={savingProfile}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Phone Number
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
                  <Phone className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1-555-0100"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-surface-800 border border-slate-700 text-white placeholder-slate-500
                             focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all text-sm"
                  disabled={savingProfile}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Change Password
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="New Password (leave blank to keep current)"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-surface-800 border border-slate-700 text-white placeholder-slate-500
                             focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all text-sm"
                  disabled={savingProfile}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="w-full py-3 mt-4 rounded-xl btn-primary text-white font-semibold flex items-center justify-center gap-2 disabled:opacity-50 text-sm"
            >
              {savingProfile ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full spinner" />
              ) : (
                <Save className="w-5 h-5" />
              )}
              Save Profile Details
            </button>
          </form>
        </div>

        {/* Notification Preferences Card */}
        {user.role !== 'ADMIN' && (
          <div className="glass-dark rounded-2xl p-6">
            <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-2">
              <Bell className="w-4 h-4 text-primary-400" />
              Notification Preferences
            </h2>
            <p className="text-slate-500 text-xs mb-5">
              Choose how you want to receive campus announcements. At least one channel must be selected.
            </p>

            <ChannelSelector selected={channels} onChange={setChannels} disabled={savingPrefs} />

            <button
              onClick={handleSavePreferences}
              disabled={savingPrefs || channels.length === 0}
              className="mt-5 w-full py-3 rounded-xl btn-primary text-white font-semibold flex items-center justify-center gap-2 disabled:opacity-50 text-sm"
            >
              {savingPrefs ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full spinner" />
              ) : (
                <Save className="w-5 h-5" />
              )}
              Save Preferences
            </button>
          </div>
        )}

        {/* Admin Account Alert */}
        {user.role === 'ADMIN' && (
          <div className="glass-dark rounded-2xl p-6 border border-yellow-500/20">
            <div className="flex items-center gap-3">
              <Shield className="w-5 h-5 text-yellow-400" />
              <div>
                <p className="text-sm font-semibold text-white">Administrator Account</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  Administrators have full system access but do not receive notifications.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
