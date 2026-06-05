'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { ArrowLeft, PlusCircle, BookOpen, Calendar, Coffee, Library } from 'lucide-react';
import api from '@/lib/api';
import { AnnouncementType } from '@/types/announcement.types';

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

export default function CreateAnnouncementPage() {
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
  const [loading, setLoading] = useState(false);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedType) {
      toast.error('Please select an announcement type');
      return;
    }
    if (!form.title || !form.description) {
      toast.error('Title and description are required');
      return;
    }

    setLoading(true);
    try {
      await api.post('/announcements', {
        title: form.title,
        description: form.description,
        type: selectedType,
        extraData: buildExtraData(),
      });
      toast.success('Announcement created as draft! You can publish it anytime.');
      router.push('/dashboard/announcements');
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: string } } };
      toast.error(error.response?.data?.error || 'Failed to create announcement');
    } finally {
      setLoading(false);
    }
  };

  const inputClass = `w-full px-4 py-3 rounded-xl bg-surface-800 border border-slate-700 text-white placeholder-slate-500
                       focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all`;

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <Link href="/dashboard/announcements" className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors">
        <ArrowLeft className="w-4 h-4" />
        Back to Announcements
      </Link>

      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <PlusCircle className="w-6 h-6 text-primary-400" />
          Create Announcement
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Create an announcement using the AnnouncementFactory — it will be saved as a draft.
        </p>
      </div>

      {/* Type selection */}
      <div className="glass-dark rounded-2xl p-6">
        <h2 className="text-sm font-semibold text-slate-300 mb-4 uppercase tracking-wider">
          1. Select Announcement Type
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {TYPES.map(({ key, label, icon: Icon, color }) => (
            <button
              key={key}
              type="button"
              onClick={() => setSelectedType(key)}
              className={`p-4 rounded-xl border-2 transition-all text-center ${
                selectedType === key ? `${color} shadow-lg scale-105` : 'border-slate-700 text-slate-400 hover:border-slate-600'
              }`}
            >
              <Icon className="w-6 h-6 mx-auto mb-2" />
              <span className="text-xs font-semibold">{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Form */}
      {selectedType && (
        <form onSubmit={handleSubmit} className="glass-dark rounded-2xl p-6 space-y-5">
          <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
            2. Fill in Details
          </h2>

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
              disabled={loading}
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
              disabled={loading}
            />
          </div>

          {/* Type-specific fields */}
          {selectedType === 'EXAM' && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Exam Date</label>
                  <input type="datetime-local" name="examDate" value={form.examDate} onChange={handleChange} className={inputClass} disabled={loading} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Course Code</label>
                  <input type="text" name="courseCode" value={form.courseCode} onChange={handleChange} placeholder="CS301" className={inputClass} disabled={loading} />
                </div>
              </div>
            </>
          )}

          {selectedType === 'EVENT' && (
            <>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Event Date</label>
                <input type="datetime-local" name="eventDate" value={form.eventDate} onChange={handleChange} className={inputClass} disabled={loading} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Location</label>
                <input type="text" name="location" value={form.location} onChange={handleChange} placeholder="Main Campus Auditorium" className={inputClass} disabled={loading} />
              </div>
            </>
          )}

          {selectedType === 'FOOD_MENU' && (
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Menu Date</label>
              <input type="date" name="menuDate" value={form.menuDate} onChange={handleChange} className={inputClass} disabled={loading} />
            </div>
          )}

          {selectedType === 'LIBRARY' && (
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Effective Date</label>
              <input type="date" name="effectiveDate" value={form.effectiveDate} onChange={handleChange} className={inputClass} disabled={loading} />
            </div>
          )}

          <div className="pt-2 flex gap-3">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3 rounded-xl btn-primary text-white font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full spinner" /> : <PlusCircle className="w-5 h-5" />}
              Create Draft
            </button>
            <Link href="/dashboard/announcements" className="px-5 py-3 rounded-xl border border-slate-700 text-slate-400 hover:text-white hover:border-slate-600 transition-all font-medium text-center">
              Cancel
            </Link>
          </div>
        </form>
      )}
    </div>
  );
}
