'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { 
  FileText, AlertCircle, Info, AlertTriangle, Clock, RefreshCw, 
  ChevronLeft, ChevronRight, Database, Server, User, LogIn, 
  Settings, Bell, Terminal, ChevronDown, ChevronUp, SlidersHorizontal
} from 'lucide-react';
import { format } from 'date-fns';
import api from '@/lib/api';
import { SystemLog, SystemLogsResponse } from '@/types/notification.types';
import clsx from 'clsx';

interface BeautifiedLog {
  action: string;
  details: string;
  category: string;
  color: string;
}

function beautifyLogMessage(message: string): BeautifiedLog {
  // Database connection logs
  if (message.includes('Database connection established successfully')) {
    return {
      action: 'Veritabanı Bağlantısı',
      details: 'Sistem veritabanına başarıyla bağlandı.',
      category: 'DB',
      color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
    };
  }
  if (message.includes('Database connection closed')) {
    return {
      action: 'Veritabanı Bağlantısı Kesildi',
      details: 'Veritabanı bağlantısı güvenli bir şekilde kapatıldı.',
      category: 'DB',
      color: 'text-amber-400 bg-amber-500/10 border-amber-500/20'
    };
  }

  // Server startup/shutdown logs
  let match = message.match(/SCANMS Backend Server started on port (\d+)/);
  if (match) {
    return {
      action: 'Sunucu Başlatıldı',
      details: `SCANMS backend sunucusu ${match[1]} portunda başarıyla çalışmaya başladı.`,
      category: 'SYSTEM',
      color: 'text-purple-400 bg-purple-500/10 border-purple-500/20'
    };
  }

  match = message.match(/Environment: (.+)/);
  if (match) {
    return {
      action: 'Çalışma Ortamı',
      details: `Aktif çalışma ortamı: ${match[1]}`,
      category: 'SYSTEM',
      color: 'text-slate-400 bg-slate-500/10 border-slate-500/20'
    };
  }

  match = message.match(/API Base URL: (.+)/);
  if (match) {
    return {
      action: 'API Temel Adresi',
      details: `API temel erişim adresi: ${match[1]}`,
      category: 'SYSTEM',
      color: 'text-slate-400 bg-slate-500/10 border-slate-500/20'
    };
  }

  match = message.match(/Design Patterns: (.+)/);
  if (match) {
    return {
      action: 'Mimarî Desenler',
      details: `Aktif tasarım desenleri: ${match[1]}`,
      category: 'SYSTEM',
      color: 'text-teal-400 bg-teal-500/10 border-teal-500/20'
    };
  }

  match = message.match(/Received (.+)\. Shutting down gracefully/);
  if (match) {
    return {
      action: 'Kapatma Sinyali',
      details: `Sunucu kapatma sinyali (${match[1]}) aldı. Sistem güvenli bir şekilde kapatılıyor.`,
      category: 'SYSTEM',
      color: 'text-rose-400 bg-rose-500/10 border-rose-500/20'
    };
  }

  match = message.match(/Failed to start server: (.+)/);
  if (match) {
    return {
      action: 'Başlatma Hatası',
      details: `Sunucu başlatılamadı: ${match[1]}`,
      category: 'ERROR',
      color: 'text-rose-400 bg-rose-500/10 border-rose-500/20'
    };
  }

  // UserService logs
  match = message.match(/UserService: New user registered - ([^\s]+) \((.+)\)/);
  if (match) {
    const roleTurkish = translateRole(match[2]);
    return {
      action: 'Yeni Kullanıcı Kaydı',
      details: `Yeni bir ${roleTurkish} sisteme kaydoldu: ${match[1]}`,
      category: 'USER',
      color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20'
    };
  }

  match = message.match(/UserService: User logged in - ([^\s]+) \((.+)\)/);
  if (match) {
    const roleTurkish = translateRole(match[2]);
    return {
      action: 'Kullanıcı Girişi',
      details: `${match[1]} (${roleTurkish}) başarıyla giriş yaptı.`,
      category: 'AUTH',
      color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
    };
  }

  match = message.match(/UserService: Notification preferences updated for user ([^\s]+): \[(.+)\]/);
  if (match) {
    const channels = match[2].split(', ').map(translateChannel).join(', ');
    return {
      action: 'Tercih Güncelleme',
      details: `${match[1]} kullanıcısı bildirim kanalı tercihlerini güncelledi: [${channels}]`,
      category: 'USER',
      color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20'
    };
  }

  match = message.match(/UserService: User deleted - ([^\s]+)/);
  if (match) {
    return {
      action: 'Kullanıcı Silindi',
      details: `${match[1]} e-posta adresine sahip kullanıcı hesabı kalıcı olarak silindi.`,
      category: 'USER',
      color: 'text-rose-400 bg-rose-500/10 border-rose-500/20'
    };
  }

  match = message.match(/UserService: User updated by Admin - ID: (\d+), Email: ([^\s]+)/);
  if (match) {
    return {
      action: 'Kullanıcı Bilgileri Güncellendi',
      details: `Yönetici, ${match[2]} (ID: ${match[1]}) kullanıcısının bilgilerini güncelledi.`,
      category: 'ADMIN',
      color: 'text-amber-400 bg-amber-500/10 border-amber-500/20'
    };
  }

  match = message.match(/UserService: User profile updated by self - ID: (\d+), Email: ([^\s]+)/);
  if (match) {
    return {
      action: 'Profil Güncellendi',
      details: `Kullanıcı kendi profil bilgilerini güncelledi: ${match[2]} (ID: ${match[1]})`,
      category: 'USER',
      color: 'text-amber-400 bg-amber-500/10 border-amber-500/20'
    };
  }

  // NotificationService logs
  match = message.match(/NotificationService: Fetching notifications for user ID: (\d+)/);
  if (match) {
    return {
      action: 'Bildirimler Çekildi',
      details: `Kullanıcı ID: ${match[1]} için sistem bildirim listesi sorgulandı.`,
      category: 'NOTIFICATION',
      color: 'text-purple-400 bg-purple-500/10 border-purple-500/20'
    };
  }

  match = message.match(/NotificationService: Marking notification (\d+) as read for user (\d+)/);
  if (match) {
    return {
      action: 'Bildirim Okundu',
      details: `Bildirim (ID: ${match[1]}) kullanıcı (ID: ${match[2]}) tarafından okundu olarak işaretlendi.`,
      category: 'NOTIFICATION',
      color: 'text-blue-400 bg-blue-500/10 border-blue-500/20'
    };
  }

  match = message.match(/NotificationService: Marking all notifications as read for user (\d+)/);
  if (match) {
    return {
      action: 'Tüm Bildirimler Okundu',
      details: `Kullanıcı (ID: ${match[1]}) tüm bildirimlerini okundu olarak işaretledi.`,
      category: 'NOTIFICATION',
      color: 'text-blue-400 bg-blue-500/10 border-blue-500/20'
    };
  }

  if (message.includes('NotificationService: Fetching all system notifications')) {
    return {
      action: 'Tüm Bildirimler Listelendi',
      details: 'Sistemdeki tüm bildirim kayıtları görüntülendi.',
      category: 'NOTIFICATION',
      color: 'text-purple-400 bg-purple-500/10 border-purple-500/20'
    };
  }

  if (message.includes('NotificationService: Fetching system logs')) {
    return {
      action: 'Sistem Logları Çekildi',
      details: 'Yönetici paneli için sistem logları veritabanından çekildi.',
      category: 'ADMIN',
      color: 'text-slate-400 bg-slate-500/10 border-slate-500/20'
    };
  }

  // Observers logs
  match = message.match(/(TeacherObserver|StudentObserver): Processing notification for (teacher|student) "(.+)" - announcement "(.+)"/);
  if (match) {
    const type = match[2] === 'teacher' ? 'Öğretmen' : 'Öğrenci';
    return {
      action: `${type} Bildirim İşleme`,
      details: `"${match[3]}" e-postasına sahip ${type.toLowerCase()} için "${match[4]}" duyurusu bildirim süreci başladı.`,
      category: 'OBSERVER',
      color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20'
    };
  }

  match = message.match(/(TeacherObserver|StudentObserver): No notification preferences found for (teacher|student) "(.+)"/);
  if (match) {
    const type = match[2] === 'teacher' ? 'Öğretmen' : 'Öğrenci';
    return {
      action: 'Tercih Bulunamadı',
      details: `"${match[3]}" ${type.toLowerCase()} kullanıcısının bildirim alımı için ayarlanmış tercihi bulunamadı.`,
      category: 'OBSERVER',
      color: 'text-amber-400 bg-amber-500/10 border-amber-500/20'
    };
  }

  match = message.match(/(TeacherObserver|StudentObserver): No overlapping channels found for (teacher|student) "(.+)" - Announcement: "(.+)"/);
  if (match) {
    const type = match[2] === 'teacher' ? 'Öğretmen' : 'Öğrenci';
    return {
      action: 'Ortak Kanal Yok',
      details: `"${match[3]}" ${type.toLowerCase()} kullanıcısının tercihleri ile "${match[4]}" duyurusunun gönderim kanalları eşleşmedi.`,
      category: 'OBSERVER',
      color: 'text-amber-400 bg-amber-500/10 border-amber-500/20'
    };
  }

  match = message.match(/(TeacherObserver|StudentObserver): Notification SENT via ([^\s]+) to (teacher|student) "(.+)" for announcement "(.+)"/);
  if (match) {
    const type = match[3] === 'teacher' ? 'Öğretmen' : 'Öğrenci';
    const channel = translateChannel(match[2]);
    return {
      action: `Bildirim Gönderildi (${channel})`,
      details: `"${match[4]}" ${type.toLowerCase()} kullanıcısına "${match[5]}" duyurusu ${channel} kanalıyla ulaştırıldı.`,
      category: 'OBSERVER',
      color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
    };
  }

  match = message.match(/(TeacherObserver|StudentObserver): Notification FAILED via ([^\s]+) for (teacher|student) "(.+)" - (.+)/);
  if (match) {
    const type = match[3] === 'teacher' ? 'Öğretmen' : 'Öğrenci';
    const channel = translateChannel(match[2]);
    return {
      action: `Bildirim Hatası (${channel})`,
      details: `"${match[4]}" ${type.toLowerCase()} kullanıcısına ${channel} kanalıyla gönderim başarısız: ${match[5]}`,
      category: 'ERROR',
      color: 'text-rose-400 bg-rose-500/10 border-rose-500/20'
    };
  }

  // API Requests
  match = message.match(/(GET|POST|PUT|DELETE|PATCH) \/api\/([a-zA-Z0-9_\-]+)/);
  if (match) {
    const method = match[1];
    const resource = match[2];
    const resourceTurkish = translateResource(resource);
    const methodTurkish = translateMethod(method);
    return {
      action: `API İsteği (${method})`,
      details: `Sistem API'si üzerinden ${resourceTurkish} için ${methodTurkish} işlemi yapıldı.`,
      category: 'API',
      color: 'text-blue-400 bg-blue-500/10 border-blue-500/20'
    };
  }

  // Error Handler logs
  match = message.match(/ErrorHandler: (.+) - (GET|POST|PUT|DELETE|PATCH) (.+)/);
  if (match) {
    return {
      action: 'Sistem Hatası',
      details: `Sunucu Hatası: ${match[1]} (${match[2]} ${match[3]})`,
      category: 'ERROR',
      color: 'text-rose-400 bg-rose-500/10 border-rose-500/20'
    };
  }

  return {
    action: 'Sistem Olayı',
    details: message,
    category: 'SYSTEM',
    color: 'text-slate-400 bg-slate-500/10 border-slate-500/20'
  };
}

function translateRole(role: string): string {
  switch (role.toUpperCase()) {
    case 'ADMIN': return 'Yönetici';
    case 'TEACHER': return 'Öğretmen';
    case 'STUDENT': return 'Öğrenci';
    default: return role;
  }
}

function translateChannel(channel: string): string {
  switch (channel.toUpperCase()) {
    case 'EMAIL': return 'E-Posta';
    case 'SMS': return 'SMS';
    case 'PUSH': return 'Push (Sistem İçi)';
    default: return channel;
  }
}

function translateResource(resource: string): string {
  switch (resource.toLowerCase()) {
    case 'users': return 'kullanıcı işlemleri';
    case 'announcements': return 'duyuru işlemleri';
    case 'notifications': return 'bildirim işlemleri';
    case 'logs': return 'sistem günlükleri';
    case 'auth': return 'kimlik doğrulama';
    default: return resource;
  }
}

function translateMethod(method: string): string {
  switch (method.toUpperCase()) {
    case 'GET': return 'listeleme';
    case 'POST': return 'yeni kayıt ekleme';
    case 'PUT': case 'PATCH': return 'güncelleme';
    case 'DELETE': return 'silme';
    default: return 'erişim';
  }
}

function getCategoryIcon(category: string) {
  switch (category) {
    case 'DB': return Database;
    case 'SYSTEM': return Server;
    case 'USER': return User;
    case 'AUTH': return LogIn;
    case 'ADMIN': return Settings;
    case 'NOTIFICATION': return Bell;
    case 'OBSERVER': return RefreshCw;
    case 'API': return Terminal;
    case 'ERROR': return AlertCircle;
    default: return Info;
  }
}

export default function AdminLogsPage() {
  const [logs, setLogs] = useState<SystemLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [filter, setFilter] = useState<'ALL' | 'INFO' | 'WARN' | 'ERROR'>('ALL');
  const [viewMode, setViewMode] = useState<'friendly' | 'raw'>('friendly');
  const [expandedLogs, setExpandedLogs] = useState<Record<number, boolean>>({});
  const [limit, setLimit] = useState(50);
  const [counts, setCounts] = useState<{ INFO: number; WARN: number; ERROR: number }>({
    INFO: 0,
    WARN: 0,
    ERROR: 0,
  });

  useEffect(() => {
    fetchLogs();
  }, [page, limit, filter]);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await api.get<{ success: boolean; data: SystemLogsResponse }>(
        `/logs?page=${page}&limit=${limit}${filter !== 'ALL' ? `&level=${filter}` : ''}`
      );
      setLogs(res.data.data.logs);
      setTotalPages(res.data.data.totalPages);
      setTotal(res.data.data.total);
      if (res.data.data.counts) {
        setCounts(res.data.data.counts);
      }
    } catch {
      toast.error('Failed to load system logs');
    } finally {
      setLoading(false);
    }
  };

  const handleLimitChange = (newLimit: number) => {
    setLimit(newLimit);
    setPage(1);
  };

  const handleFilterChange = (newFilter: 'ALL' | 'INFO' | 'WARN' | 'ERROR') => {
    setFilter(newFilter);
    setPage(1);
  };

  const toggleExpandLog = (id: number) => {
    setExpandedLogs((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const getLevelConfig = (level: string) => {
    switch (level) {
      case 'INFO': return { color: 'text-blue-400 bg-blue-500/10 border-blue-500/20', icon: Info };
      case 'WARN': return { color: 'text-amber-400 bg-amber-500/10 border-amber-500/20', icon: AlertTriangle };
      case 'ERROR': return { color: 'text-red-400 bg-red-500/10 border-red-500/20', icon: AlertCircle };
      default: return { color: 'text-slate-400', icon: Info };
    }
  };

  const filtered = logs;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <FileText className="w-6 h-6 text-primary-400" />
            Sistem Günlükleri (Logs)
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            {total} log kaydı bulundu — Singleton Logger Yapısı
          </p>
        </div>
        <button
          onClick={fetchLogs}
          className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-surface-700/50 transition-colors"
          title="Yenile"
        >
          <RefreshCw className="w-5 h-5" />
        </button>
      </div>

      {/* Level stats */}
      <div className="grid grid-cols-3 gap-4">
        {['INFO', 'WARN', 'ERROR'].map((level) => {
          const conf = getLevelConfig(level);
          const Icon = conf.icon;
          const displayCount = counts[level as keyof typeof counts] || 0;
          return (
            <div key={level} className={clsx('glass-dark rounded-xl p-4 border', conf.color)}>
              <div className="flex items-center gap-2 mb-1">
                <Icon className="w-4 h-4" />
                <span className="text-xs font-semibold">{level === 'INFO' ? 'BİLGİ' : level === 'WARN' ? 'UYARI' : 'HATA'}</span>
              </div>
              <p className="text-2xl font-bold text-white">{displayCount}</p>
            </div>
          );
        })}
      </div>

      {/* Controls: Filter & View Mode */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        {/* Filter */}
        <div className="flex items-center gap-2">
          {(['ALL', 'INFO', 'WARN', 'ERROR'] as const).map((f) => {
            return (
              <button
                key={f}
                onClick={() => handleFilterChange(f)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  filter === f
                    ? 'bg-primary-500 text-white shadow-md shadow-primary-500/20'
                    : 'bg-surface-805/40 text-slate-400 hover:text-white border border-slate-700/50 hover:border-slate-600'
                }`}
              >
                {f === 'ALL' ? 'HEPSİ' : f === 'INFO' ? 'BİLGİ' : f === 'WARN' ? 'UYARI' : 'HATA'}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-4 flex-wrap">
          {/* Limit Selector */}
          <div className="flex items-center gap-2 bg-surface-900/80 px-3 py-1.5 rounded-xl border border-slate-700/50 text-xs font-medium text-slate-400 font-sans">
            <span>Sayfa Başına:</span>
            <select
              value={limit}
              onChange={(e) => handleLimitChange(Number(e.target.value))}
              className="bg-transparent text-white font-semibold focus:outline-none cursor-pointer"
            >
              <option value="20" className="bg-surface-900">20</option>
              <option value="50" className="bg-surface-900">50</option>
              <option value="100" className="bg-surface-900">100</option>
              <option value="200" className="bg-surface-900">200</option>
            </select>
          </div>

          {/* View Mode Toggle */}
          <div className="flex items-center bg-surface-900/80 p-1 rounded-xl border border-slate-700/50 font-sans">
            <button
              onClick={() => setViewMode('friendly')}
              className={clsx(
                'px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5',
                viewMode === 'friendly'
                  ? 'bg-primary-500 text-white shadow-md shadow-primary-500/20'
                  : 'text-slate-400 hover:text-white'
              )}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Kullanıcı Dostu
            </button>
            <button
              onClick={() => setViewMode('raw')}
              className={clsx(
                'px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5',
                viewMode === 'raw'
                  ? 'bg-primary-500 text-white shadow-md shadow-primary-500/20'
                  : 'text-slate-400 hover:text-white'
              )}
            >
              <Terminal className="w-3.5 h-3.5" />
              Geliştirici (Raw)
            </button>
          </div>
        </div>
      </div>

      {/* Log entries */}
      {loading ? (
        <div className="flex items-center justify-center h-40">
          <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full spinner" />
        </div>
      ) : (
        <>
          <div className="glass-dark rounded-2xl overflow-hidden text-sm">
            <div className="border-b border-slate-700/50 px-6 py-3 bg-surface-900/50 flex items-center justify-between">
              <span className="text-xs text-slate-500 font-mono">Logger.getInstance() — app.log</span>
              <span className="text-xs text-slate-400 font-medium">
                Görünüm: {viewMode === 'friendly' ? 'Kullanıcı Dostu Türkçe' : 'Geliştirici (Raw)'} (Sayfada {logs.length} adet)
              </span>
            </div>
            <div className="divide-y divide-slate-700/20 max-h-[600px] overflow-y-auto">
              {filtered.length === 0 ? (
                <div className="px-6 py-12 text-center text-slate-500">Log kaydı bulunamadı</div>
              ) : (
                filtered.map((log) => {
                  const conf = getLevelConfig(log.level);
                  const Icon = conf.icon;

                  if (viewMode === 'raw') {
                    // Original raw developer look
                    return (
                      <div key={log.id} className="px-6 py-3 hover:bg-surface-800/30 transition-colors flex items-start gap-4 font-mono text-xs">
                        <div className="flex-shrink-0 flex items-center gap-2 mt-0.5">
                          <span className={clsx('inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded border', conf.color)}>
                            <Icon className="w-3 h-3" />
                            {log.level}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-slate-300">{log.message}</p>
                          <div className="flex items-center gap-1 mt-1 text-[10px] text-slate-600">
                            <Clock className="w-3 h-3" />
                            {format(new Date(log.createdAt), 'yyyy-MM-dd HH:mm:ss')}
                          </div>
                        </div>
                      </div>
                    );
                  }

                  // Friendly, Translated Mode
                  const beautified = beautifyLogMessage(log.message);
                  const CategoryIcon = getCategoryIcon(beautified.category);
                  const isExpanded = !!expandedLogs[log.id];

                  return (
                    <div key={log.id} className="px-6 py-4 hover:bg-surface-800/20 transition-colors flex flex-col border-b border-slate-700/10">
                      <div className="flex items-start gap-4">
                        {/* Category Badge Icon */}
                        <div className={clsx('p-2 rounded-xl flex-shrink-0 border', beautified.color)}>
                          <CategoryIcon className="w-4 h-4" />
                        </div>

                        {/* Log Details */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-white text-sm">
                              {beautified.action}
                            </span>
                            <span className={clsx('inline-flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.5 rounded border uppercase tracking-wider', conf.color)}>
                              <Icon className="w-2.5 h-2.5" />
                              {log.level === 'INFO' ? 'BİLGİ' : log.level === 'WARN' ? 'UYARI' : 'HATA'}
                            </span>
                          </div>
                          <p className="text-slate-300 text-sm mt-1.5 leading-relaxed font-sans">
                            {beautified.details}
                          </p>
                          <div className="flex items-center gap-4 mt-2.5 text-xs text-slate-500 font-sans">
                            <div className="flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" />
                              {format(new Date(log.createdAt), 'yyyy-MM-dd HH:mm:ss')}
                            </div>
                            <button
                              onClick={() => toggleExpandLog(log.id)}
                              className="text-primary-400 hover:text-primary-300 transition-colors flex items-center gap-1 font-semibold text-xs ml-auto sm:ml-0"
                            >
                              {isExpanded ? (
                                <>
                                  <ChevronUp className="w-3.5 h-3.5" />
                                  Detayları Gizle
                                </>
                              ) : (
                                <>
                                  <ChevronDown className="w-3.5 h-3.5" />
                                  Teknik Detay (Raw)
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Collapsible raw log block */}
                      {isExpanded && (
                        <div className="mt-3 ml-12 p-3 bg-surface-950/60 rounded-xl border border-slate-800/80 font-mono text-xs text-slate-400 animate-slide-down">
                          <div className="text-[10px] text-slate-600 mb-1.5 uppercase tracking-wider font-semibold">Ham Log Çıktısı:</div>
                          {log.message}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-2 rounded-lg bg-surface-800 text-slate-400 border border-slate-700 hover:text-white disabled:opacity-50 transition-all"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-slate-400 text-sm">Sayfa {page} / {totalPages}</span>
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
