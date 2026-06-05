'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Bell,
  LayoutDashboard,
  Megaphone,
  Users,
  Settings,
  FileText,
  X,
  PlusCircle,
  ScrollText,
  ChevronRight,
} from 'lucide-react';
import { User } from '@/types/user.types';
import clsx from 'clsx';

interface SidebarProps {
  user: User;
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ user, isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();

  const navItems = [
    {
      label: 'Dashboard',
      href: '/dashboard',
      icon: LayoutDashboard,
      roles: ['ADMIN', 'STUDENT', 'TEACHER'],
    },
    {
      label: 'Announcements',
      href: '/dashboard/announcements',
      icon: Megaphone,
      roles: ['ADMIN', 'STUDENT', 'TEACHER'],
    },
    {
      label: 'Create Announcement',
      href: '/dashboard/announcements/create',
      icon: PlusCircle,
      roles: ['ADMIN', 'TEACHER'],
    },
    {
      label: 'My Notifications',
      href: '/dashboard/notifications',
      icon: Bell,
      roles: ['ADMIN', 'STUDENT', 'TEACHER'],
    },
    {
      label: 'Profile & Preferences',
      href: '/dashboard/profile',
      icon: Settings,
      roles: ['STUDENT', 'TEACHER'],
    },
    {
      label: 'Manage Users',
      href: '/dashboard/admin/users',
      icon: Users,
      roles: ['ADMIN'],
    },
    {
      label: 'All Notifications',
      href: '/dashboard/admin/notifications',
      icon: ScrollText,
      roles: ['ADMIN'],
    },
    {
      label: 'System Logs',
      href: '/dashboard/admin/logs',
      icon: FileText,
      roles: ['ADMIN'],
    },
  ];

  const visibleItems = navItems.filter((item) => item.roles.includes(user.role));

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'ADMIN': return 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30';
      case 'TEACHER': return 'bg-blue-500/20 text-blue-300 border border-blue-500/30';
      case 'STUDENT': return 'bg-green-500/20 text-green-300 border border-green-500/30';
      default: return 'bg-slate-500/20 text-slate-300';
    }
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-20 md:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={clsx(
          'fixed left-0 top-0 h-full w-64 z-30 transition-transform duration-300',
          'flex flex-col glass-dark border-r border-slate-700/50',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-700/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                   style={{ background: 'linear-gradient(135deg, #4f46e5, #7c3aed)' }}>
                <Bell className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-bold text-white text-sm">SCANMS</p>
                <p className="text-slate-500 text-xs">Campus Notification</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="md:hidden text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-700/50 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* User info */}
        <div className="p-4 border-b border-slate-700/50">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-surface-800/50">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg font-bold"
                 style={{ background: 'linear-gradient(135deg, #4f46e5, #7c3aed)' }}>
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-medium truncate">{user.name}</p>
              <span className={clsx('text-xs px-2 py-0.5 rounded-full font-medium', getRoleBadgeColor(user.role))}>
                {user.role}
              </span>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {visibleItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={clsx(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all group',
                  isActive
                    ? 'sidebar-link-active font-medium'
                    : 'text-slate-400 hover:text-white hover:bg-surface-700/50'
                )}
              >
                <Icon className={clsx(
                  'w-5 h-5 flex-shrink-0',
                  isActive ? 'text-primary-400' : 'text-slate-500 group-hover:text-slate-300'
                )} />
                <span className="flex-1">{item.label}</span>
                {isActive && <ChevronRight className="w-4 h-4 text-primary-400" />}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-slate-700/50">
          <p className="text-xs text-slate-600 text-center">
            SCANMS v1.0 · BIL 3204
          </p>
        </div>
      </aside>
    </>
  );
}
