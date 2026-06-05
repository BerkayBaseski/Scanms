'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { ScrollText, Mail, MessageSquare, Bell, CheckCircle, XCircle, Clock, ChevronLeft, ChevronRight } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import api from '@/lib/api';
import { Notification, NotificationsResponse } from '@/types/notification.types';
import clsx from 'clsx';

export default function AdminNotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    fetchNotifications();
  }, [page]);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await api.get<{ success: boolean; data: NotificationsResponse }>(
        `/notifications/all?page=${page}&limit=20`
      );
      setNotifications(res.data.data.notifications);
      setTotalPages(res.data.data.totalPages);
      setTotal(res.data.data.total);
    } catch {
      toast.error('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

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
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <ScrollText className="w-6 h-6 text-primary-400" />
          All Notifications
        </h1>
        <p className="text-slate-400 text-sm mt-1">{total} total notifications dispatched system-wide</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-40">
          <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full spinner" />
        </div>
      ) : (
        <>
          <div className="glass-dark rounded-2xl overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-700/50">
                  <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-6 py-4">Recipient</th>
                  <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-6 py-4 hidden md:table-cell">Announcement</th>
                  <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-6 py-4">Channel</th>
                  <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-6 py-4">Status</th>
                  <th className="text-left text-xs font-semibold text-slate-400 uppercase tracking-wider px-6 py-4 hidden lg:table-cell">Sent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/30">
                {notifications.map((notif) => (
                  <tr key={notif.id} className="hover:bg-surface-800/30 transition-colors">
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0"
                             style={{ background: 'linear-gradient(135deg, #4f46e5, #7c3aed)' }}>
                          {notif.user?.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm text-white">{notif.user?.name}</p>
                          <p className="text-xs text-slate-500">{notif.user?.role}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-3 hidden md:table-cell">
                      <p className="text-sm text-slate-300 max-w-xs truncate">{notif.announcement?.title}</p>
                      <p className="text-xs text-slate-500">{notif.announcement?.type}</p>
                    </td>
                    <td className="px-6 py-3">
                      <span className={clsx('inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full border font-medium', getChannelColor(notif.channel))}>
                        {getChannelIcon(notif.channel)}
                        {notif.channel}
                      </span>
                    </td>
                    <td className="px-6 py-3">
                      {notif.status === 'SENT' ? (
                        <span className="flex items-center gap-1 text-xs text-green-400">
                          <CheckCircle className="w-3.5 h-3.5" />
                          Sent
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-xs text-red-400">
                          <XCircle className="w-3.5 h-3.5" />
                          Failed
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-3 hidden lg:table-cell">
                      <span className="text-xs text-slate-500 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatDistanceToNow(new Date(notif.sentAt), { addSuffix: true })}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-2 rounded-lg bg-surface-800 text-slate-400 border border-slate-700 hover:text-white disabled:opacity-50 transition-all"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-slate-400 text-sm">Page {page} of {totalPages}</span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="p-2 rounded-lg bg-surface-800 text-slate-400 border border-slate-700 hover:text-white disabled:opacity-50 transition-all"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
