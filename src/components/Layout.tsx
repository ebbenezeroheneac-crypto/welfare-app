import { ReactNode, useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';
import { db } from '../store';
import {
  LayoutDashboard, Users, FileText, CreditCard, MessageSquare, Settings as SettingsIcon,
  LogOut, UserCircle, ClipboardList, Activity, Bell, Heart, BookOpen, Menu, ChevronRight
} from 'lucide-react';

interface NavItem { label: string; icon: ReactNode; key: string }

const memberNav: NavItem[] = [
  { label: 'Dashboard', icon: <LayoutDashboard size={20} />, key: 'dashboard' },
  { label: 'My Profile', icon: <UserCircle size={20} />, key: 'profile' },
  { label: 'Apply for Benefit', icon: <Heart size={20} />, key: 'apply' },
  { label: 'My Applications', icon: <ClipboardList size={20} />, key: 'applications' },
  { label: 'My Payments', icon: <CreditCard size={20} />, key: 'payments' },
  { label: 'Complaints', icon: <MessageSquare size={20} />, key: 'complaints' },
];

const adminNav: NavItem[] = [
  { label: 'Dashboard', icon: <LayoutDashboard size={20} />, key: 'dashboard' },
  { label: 'Members', icon: <Users size={20} />, key: 'members' },
  { label: 'Applications', icon: <FileText size={20} />, key: 'applications' },
  { label: 'Payments & Dues', icon: <CreditCard size={20} />, key: 'payments' },
  { label: 'Complaints', icon: <MessageSquare size={20} />, key: 'complaints' },
  { label: 'Reports', icon: <BookOpen size={20} />, key: 'reports' },
];

const superNav: NavItem[] = [
  { label: 'Dashboard', icon: <LayoutDashboard size={20} />, key: 'dashboard' },
  { label: 'Manage Admins', icon: <Users size={20} />, key: 'admins' },
  { label: 'Members', icon: <Users size={20} />, key: 'members' },
  { label: 'Applications', icon: <FileText size={20} />, key: 'applications' },
  { label: 'Payments & Dues', icon: <CreditCard size={20} />, key: 'payments' },
  { label: 'Complaints', icon: <MessageSquare size={20} />, key: 'complaints' },
  { label: 'Premium Settings', icon: <SettingsIcon size={20} />, key: 'settings' },
  { label: 'Activity Logs', icon: <Activity size={20} />, key: 'logs' },
  { label: 'Reports', icon: <BookOpen size={20} />, key: 'reports' },
];

export default function Layout({ children, active, onChange }: { children: ReactNode; active: string; onChange: (k: string) => void }) {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [settings, setSettings] = useState(db.getSettings());

  useEffect(() => {
    // Refresh settings periodically so logo updates are reflected
    const refresh = () => setSettings(db.getSettings());
    const interval = setInterval(refresh, 2000);
    return () => clearInterval(interval);
  }, []);

  if (!user) return <>{children}</>;

  const nav = user.role === 'superadmin' ? superNav : user.role === 'admin' ? adminNav : memberNav;
  const roleLabel = user.role === 'superadmin' ? 'Super Admin' : user.role === 'admin' ? 'System Admin' : 'Member';
  const roleColor = user.role === 'superadmin' ? 'bg-purple-100 text-purple-700' : user.role === 'admin' ? 'bg-blue-100 text-blue-700' : 'bg-emerald-100 text-emerald-700';
  const activeLabel = nav.find((n) => n.key === active)?.label || 'Dashboard';
  const orgName = settings.organizationName || 'GESHWWA';
  const tagline = settings.tagline || 'Ho West Welfare';

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50/40 via-slate-50 to-emerald-50/30 flex">
      {/* Fixed Sidebar - frozen on the left */}
      <aside
        className={`${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 fixed md:fixed top-0 left-0 z-40 w-72 h-screen bg-white/95 backdrop-blur-xl border-r border-emerald-100/60 transition-transform flex flex-col shadow-xl md:shadow-none overflow-hidden`}
      >
        {/* Brand - stays at top */}
        <div className="p-6 pb-5 shrink-0 border-b border-emerald-50">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-700 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-emerald-600/30 overflow-hidden">
              {settings.logoDataUrl ? (
                <img src={settings.logoDataUrl} alt="Logo" className="w-full h-full object-cover" />
              ) : (
                orgName.charAt(0).toUpperCase()
              )}
            </div>
            <div className="min-w-0">
              <div className="font-bold text-slate-900 text-base leading-tight tracking-tight truncate">{orgName}</div>
              <div className="text-[11px] text-slate-500 truncate">{tagline}</div>
            </div>
          </div>
        </div>

        {/* Nav - scrollable area */}
        <nav className="flex-1 overflow-y-auto px-4 space-y-1 py-4">
          <div className="px-3 py-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Menu</div>
          {nav.map((item) => {
            const isActive = active === item.key;
            return (
              <button
                key={item.key}
                onClick={() => { onChange(item.key); setSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-2xl text-sm font-bold transition-all group relative ${
                  isActive
                    ? 'bg-gradient-to-r from-emerald-600 to-emerald-700 text-white shadow-lg shadow-emerald-600/25'
                    : 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-700'
                }`}
              >
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center transition ${isActive ? 'bg-white/20' : 'bg-slate-100 group-hover:bg-white'}`}>
                  {item.icon}
                </div>
                <span className="flex-1 text-left">{item.label}</span>
                {isActive && <ChevronRight size={16} className="opacity-80" />}
              </button>
            );
          })}
        </nav>

        {/* User card - pinned at bottom */}
        <div className="p-4 border-t border-emerald-50 shrink-0">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-100/60">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center font-bold shadow-md">
                {user.fullName.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-bold text-slate-900 truncate">{user.fullName}</div>
                <span className={`inline-block text-[10px] px-2 py-0.5 rounded-full font-bold mt-1 ${roleColor}`}>{roleLabel}</span>
              </div>
            </div>
          </div>
          <button
            onClick={logout}
            className="mt-2 w-full flex items-center justify-center gap-2 px-3 py-2.5 text-sm text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-2xl font-bold transition"
          >
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>

      {/* Main content area - offset to the right of the fixed sidebar */}
      <main className="flex-1 min-w-0 flex flex-col md:ml-72">
        {/* Top bar - sticky when scrolling */}
        <header className="bg-white/70 backdrop-blur-xl border-b border-emerald-50/60 px-4 md:px-8 py-4 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen((v) => !v)} className="md:hidden w-10 h-10 rounded-2xl bg-white shadow-sm border border-slate-100 flex items-center justify-center">
              <Menu size={18} className="text-slate-700" />
            </button>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-slate-900 tracking-tight">{activeLabel}</h1>
              <p className="text-xs text-slate-500 hidden md:block">{orgName} — {tagline}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-2xl bg-emerald-50 text-emerald-700 text-xs font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Live
            </div>
            <button className="w-10 h-10 rounded-2xl bg-white shadow-sm border border-slate-100 flex items-center justify-center hover:bg-emerald-50 transition relative">
              <Bell size={18} className="text-slate-600" />
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white" />
            </button>
          </div>
        </header>

        <div className="flex-1 p-4 md:p-8 overflow-x-hidden max-w-[1400px] w-full mx-auto">
          {children}
        </div>
      </main>

      {sidebarOpen && <div className="md:hidden fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-30" onClick={() => setSidebarOpen(false)} />}
    </div>
  );
}
