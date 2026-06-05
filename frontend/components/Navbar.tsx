'use client';

import { useState, useEffect, useRef } from 'react';
import { Menu, LogOut, Bell, Mail, MessageSquare, Clock, Check, CheckCheck } from 'lucide-react';
import Link from 'next/link';
import { User } from '@/types/user.types';
import { Notification } from '@/types/notification.types';
import api from '@/lib/api';
import toast from 'react-hot-toast';

interface NavbarProps {
  user: User;
  onMenuToggle: () => void;
  onLogout: () => void;
}

export default function Navbar({ user, onMenuToggle, onLogout }: NavbarProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data.data.notifications || []);
    } catch {
      // Fail silently for background polling to preserve premium UX
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 10000); // Poll every 10 seconds
    return () => clearInterval(interval);
  }, []);

  // Click outside listener to auto-close dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = notifications.filter(n => !n.isRead).length;
  const latestNotifications = notifications.slice(0, 5);

  const handleMarkAsRead = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications(prev =>
        prev.map(n => (n.id === id ? { ...n, isRead: true } : n))
      );
      toast.success('Notification marked as read');
    } catch {
      toast.error('Failed to update notification');
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await api.post('/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      toast.success('All notifications marked as read');
    } catch {
      toast.error('Failed to update notifications');
    }
  };

  const getChannelIcon = (channel: string) => {
    switch (channel) {
      case 'EMAIL': return <Mail className="w-3.5 h-3.5" />;
      case 'SMS': return <MessageSquare className="w-3.5 h-3.5" />;
      case 'PUSH': return <Bell className="w-3.5 h-3.5" />;
      default: return <Bell className="w-3.5 h-3.5" />;
    }
  };

  const getChannelColor = (channel: string) => {
    switch (channel) {
      case 'EMAIL': return 'text-blue-400 bg-blue-500/10 border-blue-500/20';
      case 'SMS': return 'text-green-400 bg-green-500/10 border-green-500/20';
      case 'PUSH': return 'text-purple-400 bg-purple-500/10 border-purple-500/20';
      default: return 'text-slate-400';
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'ADMIN': return 'text-yellow-400';
      case 'TEACHER': return 'text-blue-400';
      case 'STUDENT': return 'text-green-400';
      default: return 'text-slate-400';
    }
  };

  return (
    <header className="glass-dark border-b border-slate-700/50 sticky top-0 z-20">
      <div className="flex items-center justify-between px-6 py-4">
        {/* Left - Menu toggle */}
        <button
          onClick={onMenuToggle}
          id="menu-toggle"
          className="text-slate-400 hover:text-white p-2 rounded-lg hover:bg-slate-700/50 transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Center - System name */}
        <div className="hidden sm:block">
          <h1 className="text-sm font-semibold text-slate-300">
            Smart Campus Announcement & Notification System
          </h1>
        </div>

        {/* Right - User info & actions */}
        <div className="flex items-center gap-3">
          {/* Notification Bell with Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className={`relative p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-700/50 transition-colors ${
                dropdownOpen ? 'text-white bg-slate-700/50' : ''
              }`}
              title="Notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white animate-pulse">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Dropdown Box */}
            {dropdownOpen && (
              <div className="absolute right-0 mt-3 w-80 glass-dark rounded-2xl border border-slate-700/80 shadow-2xl overflow-hidden animate-fade-in z-50">
                {/* Dropdown Header */}
                <div className="px-4 py-3 border-b border-slate-700/50 flex items-center justify-between bg-slate-800/40">
                  <span className="text-sm font-semibold text-white">Notifications</span>
                  {unreadCount > 0 && (
                    <button
                      onClick={handleMarkAllAsRead}
                      className="text-xs text-primary-400 hover:text-primary-300 flex items-center gap-1 font-medium transition-colors"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      Mark all as read
                    </button>
                  )}
                </div>

                {/* Notifications List */}
                <div className="max-h-72 overflow-y-auto divide-y divide-slate-800/50">
                  {latestNotifications.length === 0 ? (
                    <div className="p-8 text-center text-slate-500 text-sm">
                      No notifications yet
                    </div>
                  ) : (
                    latestNotifications.map((notif) => (
                      <div
                        key={notif.id}
                        className={`p-3.5 hover:bg-slate-800/40 transition-colors flex items-start gap-3 cursor-pointer ${
                          !notif.isRead ? 'bg-slate-500/5 border-l-2 border-primary-500' : ''
                        }`}
                      >
                        {/* Channel Icon */}
                        <div className={`p-1.5 rounded-lg border flex-shrink-0 mt-0.5 ${getChannelColor(notif.channel)}`}>
                          {getChannelIcon(notif.channel)}
                        </div>

                        {/* Details */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[10px] font-semibold text-slate-400 uppercase">
                              {notif.channel}
                            </span>
                            <span className="text-[10px] text-slate-500 flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {new Date(notif.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          {notif.announcement && (
                            <h4 className="text-xs font-semibold text-white truncate mb-0.5">
                              {notif.announcement.title}
                            </h4>
                          )}
                          <p className="text-slate-400 text-xs line-clamp-2 leading-relaxed">
                            {notif.message}
                          </p>
                        </div>

                        {/* Actions */}
                        {!notif.isRead && (
                          <button
                            onClick={(e) => handleMarkAsRead(notif.id, e)}
                            className="p-1 rounded bg-slate-800 border border-slate-700 text-slate-400 hover:text-white hover:border-slate-500 flex-shrink-0"
                            title="Mark as read"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>

                {/* Footer */}
                <Link
                  href="/dashboard/notifications"
                  onClick={() => setDropdownOpen(false)}
                  className="block text-center py-2.5 text-xs font-medium text-slate-400 hover:text-white bg-slate-800/20 border-t border-slate-700/50 hover:bg-slate-800/40 transition-colors"
                >
                  View all notifications
                </Link>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 pl-3 border-l border-slate-700">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold text-white"
                 style={{ background: 'linear-gradient(135deg, #4f46e5, #7c3aed)' }}>
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="hidden md:block">
              <p className="text-sm font-medium text-white">{user.name}</p>
              <p className={`text-xs font-medium ${getRoleColor(user.role)}`}>{user.role}</p>
            </div>
          </div>

          <button
            onClick={onLogout}
            id="logout-btn"
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-slate-400 hover:text-red-400
                       hover:bg-red-500/10 transition-all text-sm"
            title="Logout"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden md:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
