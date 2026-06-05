'use client';

import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import { Announcement } from '@/types/announcement.types';
import { BookOpen, Calendar, Coffee, Library, Clock, User, ChevronRight, Globe } from 'lucide-react';
import clsx from 'clsx';

interface AnnouncementCardProps {
  announcement: Announcement;
  showActions?: boolean;
  onPublish?: (id: number) => void;
  onDelete?: (id: number) => void;
}

const TYPE_CONFIG = {
  EXAM: {
    icon: BookOpen,
    label: 'Exam',
    color: 'text-red-400',
    bg: 'bg-red-500/10 border-red-500/20',
    border: 'border-t-red-500',
  },
  EVENT: {
    icon: Calendar,
    label: 'Event',
    color: 'text-blue-400',
    bg: 'bg-blue-500/10 border-blue-500/20',
    border: 'border-t-blue-500',
  },
  FOOD_MENU: {
    icon: Coffee,
    label: 'Food Menu',
    color: 'text-green-400',
    bg: 'bg-green-500/10 border-green-500/20',
    border: 'border-t-green-500',
  },
  LIBRARY: {
    icon: Library,
    label: 'Library',
    color: 'text-amber-400',
    bg: 'bg-amber-500/10 border-amber-500/20',
    border: 'border-t-amber-500',
  },
};

export default function AnnouncementCard({ announcement, showActions, onPublish, onDelete }: AnnouncementCardProps) {
  const config = TYPE_CONFIG[announcement.type];
  const Icon = config.icon;

  const getExtraInfo = () => {
    const extra = announcement.extraData as Record<string, string> | null;
    if (!extra) return null;

    switch (announcement.type) {
      case 'EXAM':
        return extra.courseCode ? `Course: ${extra.courseCode}` : null;
      case 'EVENT':
        return extra.location ? `Location: ${extra.location}` : null;
      case 'FOOD_MENU':
        return extra.menuDate ? `Menu Date: ${new Date(extra.menuDate).toLocaleDateString()}` : null;
      case 'LIBRARY':
        return extra.effectiveDate ? `Effective: ${new Date(extra.effectiveDate).toLocaleDateString()}` : null;
      default:
        return null;
    }
  };

  return (
    <div className={clsx(
      'glass-dark rounded-2xl border-t-4 card-hover overflow-hidden',
      config.border
    )}>
      <div className="p-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <div className={clsx('p-2 rounded-xl', config.bg)}>
              <Icon className={clsx('w-4 h-4', config.color)} />
            </div>
            <div className="flex-1 min-w-0">
              <span className={clsx('text-xs font-semibold px-2 py-0.5 rounded-full border', config.bg, config.color)}>
                {config.label}
              </span>
            </div>
          </div>
          <span className={clsx(
            'text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0',
            announcement.status === 'PUBLISHED'
              ? 'bg-green-500/15 text-green-400 border border-green-500/30'
              : 'bg-slate-500/15 text-slate-400 border border-slate-500/30'
          )}>
            {announcement.status}
          </span>
        </div>

        {/* Title */}
        <Link href={`/dashboard/announcements/${announcement.id}`}>
          <h3 className="text-white font-semibold text-base mb-2 hover:text-primary-300 transition-colors line-clamp-2 cursor-pointer">
            {announcement.title}
          </h3>
        </Link>

        {/* Description */}
        <p className="text-slate-400 text-sm line-clamp-2 mb-3">{announcement.description}</p>

        {/* Extra info */}
        {getExtraInfo() && (
          <div className="text-xs text-slate-500 mb-3 flex items-center gap-1">
            <Globe className="w-3.5 h-3.5" />
            {getExtraInfo()}
          </div>
        )}

        {/* Meta info */}
        <div className="flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-1">
            <User className="w-3.5 h-3.5" />
            <span>{announcement.createdBy?.name || 'Unknown'}</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            <span>{formatDistanceToNow(new Date(announcement.createdAt), { addSuffix: true })}</span>
          </div>
        </div>

        {/* Affected roles */}
        <div className="flex gap-1 mt-3">
          {(announcement.affectedRoles as string[]).map((role) => (
            <span key={role} className="text-xs px-1.5 py-0.5 rounded bg-surface-800 text-slate-400 border border-slate-700">
              {role}
            </span>
          ))}
        </div>
      </div>

      {/* Actions */}
      {showActions && (
        <div className="border-t border-slate-700/50 px-5 py-3 flex items-center justify-between">
          <Link
            href={`/dashboard/announcements/${announcement.id}`}
            className="text-sm text-primary-400 hover:text-primary-300 flex items-center gap-1 transition-colors"
          >
            View Details <ChevronRight className="w-4 h-4" />
          </Link>

          <div className="flex gap-2">
            {announcement.status === 'DRAFT' && onPublish && (
              <button
                onClick={() => onPublish(announcement.id)}
                className="text-xs px-3 py-1.5 rounded-lg bg-primary-500/20 text-primary-300 border border-primary-500/30
                           hover:bg-primary-500/30 transition-all"
              >
                Publish
              </button>
            )}
            {onDelete && (
              <button
                onClick={() => onDelete(announcement.id)}
                className="text-xs px-3 py-1.5 rounded-lg bg-red-500/20 text-red-400 border border-red-500/30
                           hover:bg-red-500/30 transition-all"
              >
                Delete
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
