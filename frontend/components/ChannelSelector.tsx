'use client';

import { NotificationChannel } from '@/types/user.types';
import { Mail, MessageSquare, Bell, Check } from 'lucide-react';
import clsx from 'clsx';

interface ChannelSelectorProps {
  selected: NotificationChannel[];
  onChange: (channels: NotificationChannel[]) => void;
  disabled?: boolean;
}

const CHANNELS: { key: NotificationChannel; label: string; icon: typeof Mail; description: string; color: string }[] = [
  {
    key: 'EMAIL',
    label: 'Email',
    icon: Mail,
    description: 'Receive notifications via email',
    color: 'border-blue-500/50 bg-blue-500/10 text-blue-400',
  },
  {
    key: 'SMS',
    label: 'SMS',
    icon: MessageSquare,
    description: 'Receive SMS on your phone',
    color: 'border-green-500/50 bg-green-500/10 text-green-400',
  },
  {
    key: 'PUSH',
    label: 'Push',
    icon: Bell,
    description: 'Receive push notifications',
    color: 'border-purple-500/50 bg-purple-500/10 text-purple-400',
  },
];

export default function ChannelSelector({ selected, onChange, disabled }: ChannelSelectorProps) {
  const toggle = (channel: NotificationChannel) => {
    if (disabled) return;
    if (selected.includes(channel)) {
      // Don't allow deselecting if it's the last one
      if (selected.length === 1) return;
      onChange(selected.filter((c) => c !== channel));
    } else {
      onChange([...selected, channel]);
    }
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      {CHANNELS.map(({ key, label, icon: Icon, description, color }) => {
        const isSelected = selected.includes(key);
        return (
          <button
            key={key}
            type="button"
            onClick={() => toggle(key)}
            disabled={disabled}
            className={clsx(
              'relative p-4 rounded-xl border-2 transition-all text-left',
              isSelected
                ? `${color} shadow-lg`
                : 'border-slate-700 bg-surface-800/50 text-slate-400 hover:border-slate-600',
              disabled && 'opacity-50 cursor-not-allowed',
              !disabled && 'cursor-pointer'
            )}
          >
            <div className="flex items-start justify-between mb-2">
              <Icon className="w-5 h-5" />
              {isSelected && (
                <div className="w-5 h-5 rounded-full bg-primary-500 flex items-center justify-center">
                  <Check className="w-3 h-3 text-white" />
                </div>
              )}
            </div>
            <p className="font-semibold text-sm text-white">{label}</p>
            <p className="text-xs text-slate-400 mt-0.5">{description}</p>
          </button>
        );
      })}
    </div>
  );
}
