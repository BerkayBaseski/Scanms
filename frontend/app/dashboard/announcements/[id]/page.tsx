'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { ArrowLeft, BookOpen, Calendar, Coffee, Library, Clock, User, Globe, Send, Trash2, Edit } from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';
import api from '@/lib/api';
import { getUser } from '@/lib/auth';
import { Announcement } from '@/types/announcement.types';
import { User as UserType } from '@/types/user.types';
import clsx from 'clsx';
import ChannelSelectorModal from '@/components/ChannelSelectorModal';

const TYPE_CONFIG = {
  EXAM: { icon: BookOpen, label: 'Exam Announcement', color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/20', border: 'border-red-500' },
  EVENT: { icon: Calendar, label: 'Event Announcement', color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20', border: 'border-blue-500' },
  FOOD_MENU: { icon: Coffee, label: 'Food Menu', color: 'text-green-400', bg: 'bg-green-500/10 border-green-500/20', border: 'border-green-500' },
  LIBRARY: { icon: Library, label: 'Library Notice', color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20', border: 'border-amber-500' },
};

export default function AnnouncementDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [user, setUser] = useState<UserType | null>(null);
  const [announcement, setAnnouncement] = useState<Announcement | null>(null);
  const [loading, setLoading] = useState(true);
  const [publishing, setPublishing] = useState(false);
  const [isPublishModalOpen, setIsPublishModalOpen] = useState(false);

  useEffect(() => {
    setUser(getUser());
    fetchAnnouncement();
  }, [params.id]);

  const fetchAnnouncement = async () => {
    try {
      const res = await api.get(`/announcements/${params.id}`);
      setAnnouncement(res.data.data.announcement);
    } catch {
      toast.error('Failed to load announcement');
      router.push('/dashboard/announcements');
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = () => {
    setIsPublishModalOpen(true);
  };

  const handleConfirmPublish = async (channels: ('EMAIL' | 'SMS' | 'PUSH')[]) => {
    setPublishing(true);
    try {
      await api.post(`/announcements/${params.id}/publish`, { channels });
      toast.success('Announcement published! Notifications are being dispatched.');
      setIsPublishModalOpen(false);
      fetchAnnouncement();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: string } } };
      toast.error(error.response?.data?.error || 'Failed to publish');
    } finally {
      setPublishing(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this announcement?')) return;
    try {
      await api.delete(`/announcements/${params.id}`);
      toast.success('Announcement deleted');
      router.push('/dashboard/announcements');
    } catch {
      toast.error('Failed to delete');
    }
  };

  if (loading || !announcement) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full spinner" />
      </div>
    );
  }

  const config = TYPE_CONFIG[announcement.type];
  const Icon = config.icon;
  const canManage = user?.role === 'ADMIN' || user?.role === 'TEACHER';
  const extra = announcement.extraData as Record<string, string> | null;

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      {/* Back button */}
      <Link
        href="/dashboard/announcements"
        className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Announcements
      </Link>

      {/* Main card */}
      <div className={clsx('glass-dark rounded-2xl border-t-4 overflow-hidden', config.border)}>
        <div className="p-8">
          {/* Type badge & status */}
          <div className="flex items-center justify-between mb-6">
            <div className={clsx('flex items-center gap-2 px-3 py-1.5 rounded-xl border', config.bg)}>
              <Icon className={clsx('w-5 h-5', config.color)} />
              <span className={clsx('font-semibold text-sm', config.color)}>{config.label}</span>
            </div>
            <span className={clsx(
              'text-sm px-3 py-1 rounded-full font-medium border',
              announcement.status === 'PUBLISHED'
                ? 'bg-green-500/15 text-green-400 border-green-500/30'
                : 'bg-slate-500/15 text-slate-400 border-slate-500/30'
            )}>
              {announcement.status}
            </span>
          </div>

          {/* Title */}
          <h1 className="text-2xl font-bold text-white mb-4">{announcement.title}</h1>

          {/* Description */}
          <p className="text-slate-300 leading-relaxed mb-6">{announcement.description}</p>

          {/* Extra data */}
          {extra && Object.keys(extra).length > 0 && (
            <div className={clsx('rounded-xl p-4 border mb-6', config.bg)}>
              <h3 className="text-sm font-semibold text-slate-300 mb-3 flex items-center gap-2">
                <Globe className="w-4 h-4" />
                Additional Details
              </h3>
              <dl className="space-y-2">
                {extra.examDate && (
                  <div className="flex gap-2 text-sm">
                    <dt className="text-slate-400 w-28 flex-shrink-0">Exam Date:</dt>
                    <dd className="text-white">{format(new Date(extra.examDate), 'PPP p')}</dd>
                  </div>
                )}
                {extra.courseCode && (
                  <div className="flex gap-2 text-sm">
                    <dt className="text-slate-400 w-28 flex-shrink-0">Course Code:</dt>
                    <dd className="text-white font-mono">{extra.courseCode}</dd>
                  </div>
                )}
                {extra.eventDate && (
                  <div className="flex gap-2 text-sm">
                    <dt className="text-slate-400 w-28 flex-shrink-0">Event Date:</dt>
                    <dd className="text-white">{format(new Date(extra.eventDate), 'PPP p')}</dd>
                  </div>
                )}
                {extra.location && (
                  <div className="flex gap-2 text-sm">
                    <dt className="text-slate-400 w-28 flex-shrink-0">Location:</dt>
                    <dd className="text-white">{extra.location}</dd>
                  </div>
                )}
                {extra.menuDate && (
                  <div className="flex gap-2 text-sm">
                    <dt className="text-slate-400 w-28 flex-shrink-0">Menu Date:</dt>
                    <dd className="text-white">{format(new Date(extra.menuDate), 'PPP')}</dd>
                  </div>
                )}
                {extra.effectiveDate && (
                  <div className="flex gap-2 text-sm">
                    <dt className="text-slate-400 w-28 flex-shrink-0">Effective Date:</dt>
                    <dd className="text-white">{format(new Date(extra.effectiveDate), 'PPP')}</dd>
                  </div>
                )}
              </dl>
            </div>
          )}

          {/* Meta */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-2 text-slate-400">
              <User className="w-4 h-4" />
              <span>Created by <span className="text-white">{announcement.createdBy?.name}</span></span>
            </div>
            <div className="flex items-center gap-2 text-slate-400">
              <Clock className="w-4 h-4" />
              <span>{formatDistanceToNow(new Date(announcement.createdAt), { addSuffix: true })}</span>
            </div>
            {announcement.publishedAt && (
              <div className="flex items-center gap-2 text-slate-400">
                <Send className="w-4 h-4" />
                <span>Published {format(new Date(announcement.publishedAt), 'PPP p')}</span>
              </div>
            )}
          </div>

          {/* Affected roles */}
          <div className="flex gap-2 mt-4">
            <span className="text-xs text-slate-500">Targets:</span>
            {(announcement.affectedRoles as string[]).map((role) => (
              <span key={role} className="text-xs px-2 py-0.5 rounded bg-surface-800 text-slate-300 border border-slate-700">
                {role}
              </span>
            ))}
          </div>
        </div>

        {/* Actions */}
        {canManage && (
          <div className="border-t border-slate-700/50 px-8 py-4 flex items-center gap-3">
            {announcement.status === 'DRAFT' && (
              <button
                onClick={handlePublish}
                disabled={publishing}
                className="flex items-center gap-2 px-5 py-2 rounded-xl btn-primary text-white text-sm font-medium disabled:opacity-50"
              >
                {publishing ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full spinner" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                Publish & Notify
              </button>
            )}
            {canManage && (announcement.createdById === user?.id || user?.role === 'ADMIN') && (
              <Link
                href={`/dashboard/announcements/${announcement.id}/edit`}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-blue-400 border border-blue-500/30
                           hover:bg-blue-500/10 transition-all text-sm font-medium"
              >
                <Edit className="w-4 h-4" />
                Edit
              </Link>
            )}
            <button
              onClick={handleDelete}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-red-400 border border-red-500/30
                         hover:bg-red-500/10 transition-all text-sm font-medium"
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </button>
          </div>
        )}
      </div>

      <ChannelSelectorModal
        isOpen={isPublishModalOpen}
        onClose={() => setIsPublishModalOpen(false)}
        onConfirm={handleConfirmPublish}
        publishing={publishing}
      />
    </div>
  );
}
