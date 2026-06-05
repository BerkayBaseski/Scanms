'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { Megaphone, Plus, Filter, RefreshCw } from 'lucide-react';
import api from '@/lib/api';
import { getUser } from '@/lib/auth';
import { Announcement, AnnouncementsResponse } from '@/types/announcement.types';
import { User } from '@/types/user.types';
import AnnouncementCard from '@/components/AnnouncementCard';
import ChannelSelectorModal from '@/components/ChannelSelectorModal';

export default function AnnouncementsPage() {
  const [user, setUser] = useState<User | null>(null);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'ALL' | 'PUBLISHED' | 'DRAFT'>('ALL');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [selectedPublishId, setSelectedPublishId] = useState<number | null>(null);
  const [publishing, setPublishing] = useState(false);

  useEffect(() => {
    setUser(getUser());
  }, []);

  useEffect(() => {
    fetchAnnouncements();
  }, [filter, page]);

  const fetchAnnouncements = async () => {
    setLoading(true);
    try {
      const status = filter === 'ALL' ? '' : `&status=${filter}`;
      const res = await api.get<{ success: boolean; data: AnnouncementsResponse }>(
        `/announcements?page=${page}&limit=9${status}`
      );
      setAnnouncements(res.data.data.announcements);
      setTotalPages(res.data.data.totalPages);
      setTotal(res.data.data.total);
    } catch {
      toast.error('Failed to load announcements');
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = (id: number) => {
    setSelectedPublishId(id);
  };

  const handleConfirmPublish = async (channels: ('EMAIL' | 'SMS' | 'PUSH')[]) => {
    if (!selectedPublishId) return;
    setPublishing(true);
    try {
      await api.post(`/announcements/${selectedPublishId}/publish`, { channels });
      toast.success('Announcement published! Notifications are being dispatched.');
      setSelectedPublishId(null);
      fetchAnnouncements();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: string } } };
      toast.error(error.response?.data?.error || 'Failed to publish');
    } finally {
      setPublishing(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this announcement?')) return;
    try {
      await api.delete(`/announcements/${id}`);
      toast.success('Announcement deleted');
      fetchAnnouncements();
    } catch {
      toast.error('Failed to delete announcement');
    }
  };

  const canManage = user?.role === 'ADMIN' || user?.role === 'TEACHER';

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Megaphone className="w-6 h-6 text-primary-400" />
            Announcements
          </h1>
          <p className="text-slate-400 text-sm mt-1">{total} total announcements</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchAnnouncements}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-surface-700/50 transition-colors"
            title="Refresh"
          >
            <RefreshCw className="w-5 h-5" />
          </button>
          {canManage && (
            <Link
              href="/dashboard/announcements/create"
              className="flex items-center gap-2 px-4 py-2 rounded-xl btn-primary text-white text-sm font-medium"
            >
              <Plus className="w-4 h-4" />
              New
            </Link>
          )}
        </div>
      </div>

      {/* Filters */}
      {canManage && (
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          {(['ALL', 'PUBLISHED', 'DRAFT'] as const).map((f) => (
            <button
              key={f}
              onClick={() => { setFilter(f); setPage(1); }}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                filter === f
                  ? 'bg-primary-500 text-white'
                  : 'bg-surface-800 text-slate-400 hover:text-white border border-slate-700'
              }`}
            >
              {f === 'ALL' ? 'All' : f.charAt(0) + f.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      )}

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full spinner" />
        </div>
      ) : announcements.length === 0 ? (
        <div className="glass-dark rounded-2xl p-16 text-center">
          <Megaphone className="w-16 h-16 text-slate-700 mx-auto mb-4" />
          <h3 className="text-white font-semibold mb-2">No announcements found</h3>
          <p className="text-slate-400 text-sm">
            {canManage ? 'Create the first announcement' : 'No announcements have been published yet'}
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {announcements.map((a) => (
              <AnnouncementCard
                key={a.id}
                announcement={a}
                showActions={canManage}
                onPublish={handlePublish}
                onDelete={handleDelete}
              />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-4 py-2 rounded-lg bg-surface-800 text-slate-400 border border-slate-700
                           hover:text-white hover:border-primary-500 disabled:opacity-50 transition-all text-sm"
              >
                Previous
              </button>
              <span className="text-slate-400 text-sm">Page {page} of {totalPages}</span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-4 py-2 rounded-lg bg-surface-800 text-slate-400 border border-slate-700
                           hover:text-white hover:border-primary-500 disabled:opacity-50 transition-all text-sm"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      <ChannelSelectorModal
        isOpen={selectedPublishId !== null}
        onClose={() => setSelectedPublishId(null)}
        onConfirm={handleConfirmPublish}
        publishing={publishing}
      />
    </div>
  );
}
