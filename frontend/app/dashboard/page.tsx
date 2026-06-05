'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Megaphone, Bell, Users, FileText, TrendingUp, ArrowRight, Plus } from 'lucide-react';
import api from '@/lib/api';
import { getUser } from '@/lib/auth';
import { Announcement } from '@/types/announcement.types';
import { Notification } from '@/types/notification.types';
import { User } from '@/types/user.types';
import AnnouncementCard from '@/components/AnnouncementCard';
import { formatDistanceToNow } from 'date-fns';
import clsx from 'clsx';

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [recentAnnouncements, setRecentAnnouncements] = useState<Announcement[]>([]);
  const [recentNotifications, setRecentNotifications] = useState<Notification[]>([]);
  const [stats, setStats] = useState({
    totalAnnouncements: 0,
    totalNotifications: 0,
    totalUsers: 0,
    draftAnnouncements: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const currentUser = getUser();
    setUser(currentUser);
    fetchDashboardData(currentUser);
  }, []);

  const fetchDashboardData = async (currentUser: User | null) => {
    try {
      const [announcementsRes, notificationsRes] = await Promise.all([
        api.get('/announcements?limit=6&status=PUBLISHED'),
        api.get('/notifications'),
      ]);

      setRecentAnnouncements(announcementsRes.data.data.announcements);
      setRecentNotifications(notificationsRes.data.data.notifications.slice(0, 5));

      const totalA = announcementsRes.data.data.total;
      const totalN = notificationsRes.data.data.total;

      let totalUsers = 0;
      let draftAnnouncements = 0;
      if (currentUser?.role === 'ADMIN') {
        try {
          const [usersRes, draftsRes] = await Promise.all([
            api.get('/users'),
            api.get('/announcements?status=DRAFT&limit=1'),
          ]);
          totalUsers = usersRes.data.data.total;
          draftAnnouncements = draftsRes.data.data.total;
        } catch {}
      }

      setStats({
        totalAnnouncements: totalA,
        totalNotifications: totalN,
        totalUsers,
        draftAnnouncements,
      });
    } catch (err) {
      console.error('Dashboard fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const getChannelIcon = (channel: string) => {
    switch (channel) {
      case 'EMAIL': return '📧';
      case 'SMS': return '📱';
      case 'PUSH': return '🔔';
      default: return '📩';
    }
  };

  const statCards = [
    {
      label: 'Published',
      value: stats.totalAnnouncements,
      icon: Megaphone,
      color: 'text-blue-400',
      bg: 'bg-blue-500/10 border-blue-500/20',
      show: true,
    },
    {
      label: 'Notifications',
      value: stats.totalNotifications,
      icon: Bell,
      color: 'text-purple-400',
      bg: 'bg-purple-500/10 border-purple-500/20',
      show: true,
    },
    {
      label: 'Total Users',
      value: stats.totalUsers,
      icon: Users,
      color: 'text-green-400',
      bg: 'bg-green-500/10 border-green-500/20',
      show: user?.role === 'ADMIN',
    },
    {
      label: 'Drafts',
      value: stats.draftAnnouncements,
      icon: FileText,
      color: 'text-amber-400',
      bg: 'bg-amber-500/10 border-amber-500/20',
      show: user?.role === 'ADMIN' || user?.role === 'TEACHER',
    },
  ].filter((s) => s.show);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full spinner" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Welcome back, <span className="gradient-text">{user?.name?.split(' ')[0]}</span> 👋
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Here&apos;s what&apos;s happening on campus today
          </p>
        </div>
        {(user?.role === 'ADMIN' || user?.role === 'TEACHER') && (
          <Link
            href="/dashboard/announcements/create"
            className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-xl btn-primary text-white text-sm font-medium"
          >
            <Plus className="w-4 h-4" />
            New Announcement
          </Link>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className={clsx('glass-dark rounded-2xl p-5 border', stat.bg)}>
              <div className="flex items-center justify-between mb-3">
                <div className={clsx('p-2 rounded-xl', stat.bg)}>
                  <Icon className={clsx('w-5 h-5', stat.color)} />
                </div>
                <TrendingUp className="w-4 h-4 text-slate-600" />
              </div>
              <p className="text-2xl font-bold text-white">{stat.value}</p>
              <p className="text-slate-400 text-xs mt-1">{stat.label}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Announcements */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-primary-400" />
              Recent Announcements
            </h2>
            <Link
              href="/dashboard/announcements"
              className="text-sm text-primary-400 hover:text-primary-300 flex items-center gap-1 transition-colors"
            >
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {recentAnnouncements.length === 0 ? (
            <div className="glass-dark rounded-2xl p-8 text-center">
              <Megaphone className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <p className="text-slate-400">No announcements yet</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {recentAnnouncements.slice(0, 4).map((announcement) => (
                <AnnouncementCard key={announcement.id} announcement={announcement} />
              ))}
            </div>
          )}
        </div>

        {/* Recent Notifications */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <Bell className="w-5 h-5 text-purple-400" />
              Recent Notifications
            </h2>
            <Link
              href="/dashboard/notifications"
              className="text-sm text-primary-400 hover:text-primary-300 flex items-center gap-1 transition-colors"
            >
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="space-y-3">
            {recentNotifications.length === 0 ? (
              <div className="glass-dark rounded-2xl p-8 text-center">
                <Bell className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                <p className="text-slate-400 text-sm">No notifications yet</p>
              </div>
            ) : (
              recentNotifications.map((notif) => (
                <div key={notif.id} className="glass-dark rounded-xl p-4">
                  <div className="flex items-start gap-3">
                    <span className="text-lg">{getChannelIcon(notif.channel)}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-slate-300 line-clamp-2">{notif.announcement?.title || 'Notification'}</p>
                      <p className="text-xs text-slate-500 mt-1">
                        {formatDistanceToNow(new Date(notif.sentAt), { addSuffix: true })}
                      </p>
                    </div>
                    <span className={clsx(
                      'text-xs px-1.5 py-0.5 rounded font-medium flex-shrink-0',
                      notif.status === 'SENT' ? 'text-green-400 bg-green-500/10' : 'text-red-400 bg-red-500/10'
                    )}>
                      {notif.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
