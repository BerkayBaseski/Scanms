'use client';

import { useState } from 'react';
import { Mail, MessageSquare, Bell, X } from 'lucide-react';

interface ChannelSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (channels: ('EMAIL' | 'SMS' | 'PUSH')[]) => void;
  publishing: boolean;
}

export default function ChannelSelectorModal({ isOpen, onClose, onConfirm, publishing }: ChannelSelectorModalProps) {
  const [channels, setChannels] = useState<{ EMAIL: boolean; SMS: boolean; PUSH: boolean }>({
    EMAIL: true,
    SMS: true,
    PUSH: true,
  });

  if (!isOpen) return null;

  const handleToggle = (key: 'EMAIL' | 'SMS' | 'PUSH') => {
    setChannels((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleConfirm = () => {
    const selected = Object.entries(channels)
      .filter(([_, enabled]) => enabled)
      .map(([key]) => key as 'EMAIL' | 'SMS' | 'PUSH');
    onConfirm(selected);
  };

  const hasSelection = Object.values(channels).some(Boolean);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal Card */}
      <div className="relative w-full max-w-md glass-dark rounded-2xl border border-slate-700/80 shadow-2xl p-6 animate-scale-up overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Bell className="w-5 h-5 text-primary-400" />
            Select Delivery Channels
          </h3>
          <button 
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/50 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-slate-400 text-sm mb-5 leading-relaxed">
          Choose the channels to broadcast this announcement. Notifications will only be delivered through the selected channels.
        </p>

        {/* Options List */}
        <div className="space-y-3 mb-6">
          {/* EMAIL Option */}
          <div 
            onClick={() => handleToggle('EMAIL')}
            className={`flex items-center justify-between p-3.5 rounded-xl border-2 cursor-pointer transition-all ${
              channels.EMAIL 
                ? 'border-blue-500/50 bg-blue-500/5 text-white' 
                : 'border-slate-800 bg-slate-900/20 text-slate-400 hover:border-slate-700'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${channels.EMAIL ? 'text-blue-400 bg-blue-500/10' : 'text-slate-500 bg-slate-800'}`}>
                <Mail className="w-5 h-5" />
              </div>
              <div className="text-left">
                <p className="font-semibold text-sm">Email Broadcast</p>
                <p className="text-xs text-slate-500">Sends formal academic emails</p>
              </div>
            </div>
            <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${
              channels.EMAIL ? 'bg-blue-500 border-blue-500' : 'border-slate-600'
            }`}>
              {channels.EMAIL && <div className="w-2 h-2 bg-white rounded-full" />}
            </div>
          </div>

          {/* SMS Option */}
          <div 
            onClick={() => handleToggle('SMS')}
            className={`flex items-center justify-between p-3.5 rounded-xl border-2 cursor-pointer transition-all ${
              channels.SMS 
                ? 'border-green-500/50 bg-green-500/5 text-white' 
                : 'border-slate-800 bg-slate-900/20 text-slate-400 hover:border-slate-700'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${channels.SMS ? 'text-green-400 bg-green-500/10' : 'text-slate-500 bg-slate-800'}`}>
                <MessageSquare className="w-5 h-5" />
              </div>
              <div className="text-left">
                <p className="font-semibold text-sm">SMS Notification</p>
                <p className="text-xs text-slate-500">Sends urgent text notifications</p>
              </div>
            </div>
            <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${
              channels.SMS ? 'bg-green-500 border-green-500' : 'border-slate-600'
            }`}>
              {channels.SMS && <div className="w-2 h-2 bg-white rounded-full" />}
            </div>
          </div>

          {/* PUSH Option */}
          <div 
            onClick={() => handleToggle('PUSH')}
            className={`flex items-center justify-between p-3.5 rounded-xl border-2 cursor-pointer transition-all ${
              channels.PUSH 
                ? 'border-purple-500/50 bg-purple-500/5 text-white' 
                : 'border-slate-800 bg-slate-900/20 text-slate-400 hover:border-slate-700'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${channels.PUSH ? 'text-purple-400 bg-purple-500/10' : 'text-slate-500 bg-slate-800'}`}>
                <Bell className="w-5 h-5" />
              </div>
              <div className="text-left">
                <p className="font-semibold text-sm">Push Notification</p>
                <p className="text-xs text-slate-500">Dispatches in-app dynamic alerts</p>
              </div>
            </div>
            <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${
              channels.PUSH ? 'bg-purple-500 border-purple-500' : 'border-slate-600'
            }`}>
              {channels.PUSH && <div className="w-2 h-2 bg-white rounded-full" />}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={handleConfirm}
            disabled={publishing}
            className="flex-1 py-3 rounded-xl btn-primary text-white font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {publishing ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full spinner" />
            ) : (
              'Confirm Publish'
            )}
          </button>
          <button
            onClick={onClose}
            disabled={publishing}
            className="px-5 py-3 rounded-xl border border-slate-700 text-slate-400 hover:text-white hover:border-slate-600 transition-all font-medium"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
