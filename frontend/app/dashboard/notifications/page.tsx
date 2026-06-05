'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Bell, Mail, MessageSquare, Clock, CheckCircle, XCircle, Filter } from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';
import api from '@/lib/api';
import { Notification } from '@/types/notification.types';
import clsx from 'clsx';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'ALL' | 'EMAIL' | 'SMS' | 'PUSH'>('ALL');
  const [showUnreadOnly, setShowUnreadOnly] = useState(false);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data.data.notifications || []);
    } catch {
      toast.error('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id: number) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications(prev =>
        prev.map(n => (n.id === id ? { ...n, isRead: true } : n))
      );
      toast.success('Notification marked as read');
    } catch {
      toast.error('Failed to mark as read');
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await api.post('/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      toast.success('All notifications marked as read');
    } catch {
      toast.error('Failed to mark all as read');
    }
  };

  const baseFiltered = filter === 'ALL' ? notifications : notifications.filter((n) => n.channel === filter);
  const filtered = showUnreadOnly ? baseFiltered.filter(n => !n.isRead) : baseFiltered;

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const getChannelIcon = (channel: string) => {
    switch (channel) {
      case 'EMAIL': return <Mail className="w-4 h-4" />;
      case 'SMS': return <MessageSquare className="w-4 h-4" />;
      case 'PUSH': return <Bell className="w-4 h-4" />;
      default: return <Bell className="w-4 h-4" />;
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

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Bell className="w-6 h-6 text-purple-400" />
            My Notifications
          </h1>
          <p className="text-slate-400 text-sm mt-1">{unreadCount} unread / {notifications.length} total notifications</p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllAsRead}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold border border-primary-500/30 bg-primary-500/10 text-primary-400 hover:bg-primary-500 hover:text-white transition-all shadow-lg"
          >
            <CheckCircle className="w-4 h-4" />
            Mark all as read
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <Filter className="w-4 h-4 text-slate-400" />
          {(['ALL', 'EMAIL', 'SMS', 'PUSH'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center gap-1 ${
                filter === f
                  ? 'bg-primary-500 text-white'
                  : 'bg-surface-800 text-slate-400 hover:text-white border border-slate-700'
              }`}
            >
              {f !== 'ALL' && getChannelIcon(f)}
              {f}
            </button>
          ))}
        </div>
        <button
          onClick={() => setShowUnreadOnly(!showUnreadOnly)}
          className={`px-4 py-1.5 rounded-lg text-sm font-medium border transition-all ${
            showUnreadOnly
              ? 'bg-red-500/20 text-red-400 border-red-500/30'
              : 'bg-surface-800 text-slate-400 border-slate-700 hover:text-white'
          }`}
        >
          Unread Only
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {['EMAIL', 'SMS', 'PUSH'].map((ch) => (
          <div key={ch} className={clsx('glass-dark rounded-xl p-4 border', getChannelColor(ch))}>
            <div className="flex items-center gap-2 mb-1">
              {getChannelIcon(ch)}
              <span className="text-xs font-semibold">{ch}</span>
            </div>
            <p className="text-xl font-bold text-white">
              {notifications.filter((n) => n.channel === ch).length}
            </p>
          </div>
        ))}
      </div>

      {/* Notification list */}
      {loading ? (
        <div className="flex items-center justify-center h-40">
          <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full spinner" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-dark rounded-2xl p-16 text-center">
          <Bell className="w-16 h-16 text-slate-700 mx-auto mb-4" />
          <p className="text-white font-semibold mb-1">No notifications</p>
          <p className="text-slate-400 text-sm">You haven&apos;t received any notifications matching your filters</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((notif) => (
            <div
              key={notif.id}
              className={clsx(
                'glass-dark rounded-xl p-4 animate-slide-up border transition-all',
                !notif.isRead ? 'border-primary-500 bg-slate-500/5 shadow-md' : 'border-slate-800'
              )}
            >
              <div className="flex items-start gap-4">
                {/* Channel icon */}
                <div className={clsx('p-2.5 rounded-xl border flex-shrink-0', getChannelColor(notif.channel))}>
                  {getChannelIcon(notif.channel)}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <div className="flex items-center gap-2">
                      <span className={clsx('text-xs font-semibold px-2 py-0.5 rounded-full border', getChannelColor(notif.channel))}>
                        {notif.channel}
                      </span>
                      {!notif.isRead && (
                        <span className="text-[10px] bg-primary-500 text-white font-bold px-2 py-0.5 rounded-full uppercase tracking-wider animate-pulse">
                          Unread
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1 text-xs text-slate-500">
                      <Clock className="w-3.5 h-3.5" />
                      {formatDistanceToNow(new Date(notif.sentAt), { addSuffix: true })}
                    </div>
                  </div>

                  {notif.announcement && (
                    <p className="text-slate-300 text-sm font-medium mb-1">
                      📢 {notif.announcement.title}
                    </p>
                  )}

                  <p className="text-slate-400 text-sm mb-2">{notif.message}</p>

                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-800/40">
                    <div className="flex items-center gap-3">
                      {notif.status === 'SENT' ? (
                        <span className="flex items-center gap-1 text-xs text-green-400">
                          <CheckCircle className="w-3.5 h-3.5" />
                          Delivered
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-xs text-red-400">
                          <XCircle className="w-3.5 h-3.5" />
                          Failed
                        </span>
                      )}
                      <span className="text-xs text-slate-600">
                        {format(new Date(notif.sentAt), 'MMM d, yyyy HH:mm')}
                      </span>
                    </div>

                    {!notif.isRead && (
                      <button
                        onClick={() => handleMarkAsRead(notif.id)}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-primary-500/20 text-primary-400 border border-primary-500/30 hover:bg-primary-500 hover:text-white transition-all"
                      >
                        <CheckCircle className="w-3.5 h-3.5" />
                        Mark as read
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
