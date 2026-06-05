'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { ArrowLeft, Save, Send, BookOpen, Calendar, Coffee, Library } from 'lucide-react';
import api from '@/lib/api';
import { getUser } from '@/lib/auth';
import { AnnouncementType } from '@/types/announcement.types';
import ChannelSelectorModal from '@/components/ChannelSelectorModal';

const TYPES: { key: AnnouncementType; label: string; icon: typeof BookOpen; color: string; fields: string[] }[] = [
  {
    key: 'EXAM',
    label: 'Exam',
    icon: BookOpen,
    color: 'border-red-500/50 bg-red-500/10 text-red-400',
    fields: ['examDate', 'courseCode'],
  },
  {
    key: 'EVENT',
    label: 'Event',
    icon: Calendar,
    color: 'border-blue-500/50 bg-blue-500/10 text-blue-400',
    fields: ['eventDate', 'location'],
  },
  {
    key: 'FOOD_MENU',
    label: 'Food Menu',
    icon: Coffee,
    color: 'border-green-500/50 bg-green-500/10 text-green-400',
    fields: ['menuDate'],
  },
  {
    key: 'LIBRARY',
    label: 'Library',
    icon: Library,
    color: 'border-amber-500/50 bg-amber-500/10 text-amber-400',
    fields: ['effectiveDate'],
  },
];

export default function EditAnnouncementPage() {
  const params = useParams();
  const router = useRouter();
  const [selectedType, setSelectedType] = useState<AnnouncementType | null>(null);
  const [form, setForm] = useState({
    title: '',
    description: '',
    examDate: '',
    courseCode: '',
    eventDate: '',
    location: '',
    menuDate: '',
    effectiveDate: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isPublishModalOpen, setIsPublishModalOpen] = useState(false);
  const [createdById, setCreatedById] = useState<number | null>(null);

  useEffect(() => {
    fetchAnnouncementDetails();
  }, [params.id]);

  const fetchAnnouncementDetails = async () => {
    try {
      const res = await api.get(`/announcements/${params.id}`);
      const a = res.data.data.announcement;
      
      // Verify permissions: only creator or admin
      const currentUser = getUser();
      if (!currentUser || (currentUser.role !== 'ADMIN' && a.createdById !== currentUser.id)) {
        toast.error('Unauthorized to edit this announcement');
        router.push('/dashboard/announcements');
        return;
      }

      setCreatedById(a.createdById);
      setSelectedType(a.type);
      
      const extra = a.extraData || {};
      
      // Load form fields safely
      setForm({
        title: a.title,
        description: a.description,
        examDate: extra.examDate || '',
        courseCode: extra.courseCode || '',
        eventDate: extra.eventDate || '',
        location: extra.location || '',
        menuDate: extra.menuDate || '',
        effectiveDate: extra.effectiveDate || '',
      });
    } catch {
      toast.error('Failed to load announcement details');
      router.push('/dashboard/announcements');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const buildExtraData = () => {
    if (!selectedType) return {};
    switch (selectedType) {
      case 'EXAM':
        return { examDate: form.examDate, courseCode: form.courseCode };
      case 'EVENT':
        return { eventDate: form.eventDate, location: form.location };
      case 'FOOD_MENU':
        return { menuDate: form.menuDate };
      case 'LIBRARY':
        return { effectiveDate: form.effectiveDate };
      default:
        return {};
    }
  };

  const handleUpdate = async (shouldPublish = false) => {
    if (!selectedType) {
      toast.error('Please select an announcement type');
      return;
    }
    if (!form.title || !form.description) {
      toast.error('Title and description are required');
      return;
    }

    setSaving(true);
    try {
      // 1. Save changes to DB
      await api.patch(`/announcements/${params.id}`, {
        title: form.title,
        description: form.description,
        type: selectedType,
        extraData: buildExtraData(),
        status: shouldPublish ? undefined : 'DRAFT', // Revert to draft if saving as draft
      });

      if (shouldPublish) {
        // Trigger delivery modal instead of final toast
        setIsPublishModalOpen(true);
      } else {
        toast.success('Announcement saved as draft successfully!');
        router.push(`/dashboard/announcements/${params.id}`);
      }
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: string } } };
      toast.error(error.response?.data?.error || 'Failed to save changes');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmPublish = async (channels: ('EMAIL' | 'SMS' | 'PUSH')[]) => {
    setSaving(true);
    try {
      await api.post(`/announcements/${params.id}/publish`, { channels });
      toast.success('Announcement updated and republished successfully!');
      setIsPublishModalOpen(false);
      router.push(`/dashboard/announcements/${params.id}`);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: string } } };
      toast.error(error.response?.data?.error || 'Failed to publish');
    } finally {
      setSaving(false);
    }
  };

  const inputClass = `w-full px-4 py-3 rounded-xl bg-surface-800 border border-slate-700 text-white placeholder-slate-500
                       focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all`;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full spinner" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <Link href={`/dashboard/announcements/${params.id}`} className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors">
        <ArrowLeft className="w-4 h-4" />
        Back to Announcement
      </Link>

      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          Update Announcement
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Modify the announcement details, save it as a draft, or republish it to target audiences.
        </p>
      </div>

      {/* Type selection (ReadOnly for published/draft integrity) */}
      <div className="glass-dark rounded-2xl p-6">
        <h2 className="text-sm font-semibold text-slate-350 mb-3 uppercase tracking-wider">
          Announcement Type
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 opacity-60">
          {TYPES.map(({ key, label, icon: Icon, color }) => (
            <div
              key={key}
              className={`p-4 rounded-xl border border-dashed text-center ${
                selectedType === key ? `${color}` : 'border-slate-800 text-slate-500'
              }`}
            >
              <Icon className="w-6 h-6 mx-auto mb-2" />
              <span className="text-xs font-semibold">{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Form */}
      {selectedType && (
        <div className="glass-dark rounded-2xl p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Title <span className="text-red-400">*</span>
            </label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Announcement title..."
              className={inputClass}
              disabled={saving}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Description <span className="text-red-400">*</span>
            </label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Detailed announcement description..."
              rows={4}
              className={`${inputClass} resize-none`}
              disabled={saving}
            />
          </div>

          {/* Type-specific fields */}
          {selectedType === 'EXAM' && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Exam Date</label>
                  <input type="datetime-local" name="examDate" value={form.examDate} onChange={handleChange} className={inputClass} disabled={saving} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Course Code</label>
                  <input type="text" name="courseCode" value={form.courseCode} onChange={handleChange} placeholder="CS301" className={inputClass} disabled={saving} />
                </div>
              </div>
            </>
          )}

          {selectedType === 'EVENT' && (
            <>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Event Date</label>
                <input type="datetime-local" name="eventDate" value={form.eventDate} onChange={handleChange} className={inputClass} disabled={saving} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Location</label>
                <input type="text" name="location" value={form.location} onChange={handleChange} placeholder="Main Campus Auditorium" className={inputClass} disabled={saving} />
              </div>
            </>
          )}

          {selectedType === 'FOOD_MENU' && (
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Menu Date</label>
              <input type="date" name="menuDate" value={form.menuDate} onChange={handleChange} className={inputClass} disabled={saving} />
            </div>
          )}

          {selectedType === 'LIBRARY' && (
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Effective Date</label>
              <input type="date" name="effectiveDate" value={form.effectiveDate} onChange={handleChange} className={inputClass} disabled={saving} />
            </div>
          )}

          <div className="pt-2 flex gap-3 flex-wrap">
            <button
              onClick={() => handleUpdate(false)}
              disabled={saving}
              className="flex-1 min-w-[140px] py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              <Save className="w-5 h-5" />
              Save as Draft
            </button>
            <button
              onClick={() => handleUpdate(true)}
              disabled={saving}
              className="flex-1 min-w-[140px] py-3 rounded-xl btn-primary text-white font-semibold flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              <Send className="w-5 h-5" />
              Save & Publish
            </button>
            <Link href={`/dashboard/announcements/${params.id}`} className="px-5 py-3 rounded-xl border border-slate-700 text-slate-400 hover:text-white hover:border-slate-600 transition-all font-medium text-center">
              Cancel
            </Link>
          </div>
        </div>
      )}

      <ChannelSelectorModal
        isOpen={isPublishModalOpen}
        onClose={() => setIsPublishModalOpen(false)}
        onConfirm={handleConfirmPublish}
        publishing={saving}
      />
    </div>
  );
}
