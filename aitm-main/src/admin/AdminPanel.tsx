import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Settings,
  FileEdit,
  Newspaper,
  BookOpen,
  Images,
  Handshake,
  Users,
  FileText,
  Building2,
  Inbox,
  DatabaseBackup,
  LogOut,
  ExternalLink,
  Save,
  Undo2,
  AlertTriangle,
  CheckCircle2,
  Menu,
  X,
} from 'lucide-react';
import { useContent } from '../store/contentStore';
import { BrandLogo } from '../components/BrandMotifs';
import { AdminLockScreen } from './AdminLockScreen';
import { AdminPagesEditor } from './AdminPagesEditor';
import { AdminGalleryManager } from './AdminGalleryManager';
import { AdminNewsManager, AdminProgramsManager } from './AdminNewsPrograms';
import {
  AdminPartnersManager,
  AdminDocumentsManager,
  AdminOfficesManager,
  AdminInstitutionalCollections,
} from './AdminCollections';
import {
  AdminSiteSettings,
  AdminEnquiriesInbox,
  AdminBackupManager,
} from './AdminSettingsInboxBackup';
import { formatDisplayDate } from '../utils/crypto';

const SESSION_KEY = 'aitm_admin_session_active';
const SESSION_LAST_ACTIVE_KEY = 'aitm_admin_last_active';
const INACTIVITY_TIMEOUT_MS = 60 * 60 * 1000; // 60 minutes

type AdminTab =
  | 'dashboard'
  | 'settings'
  | 'pages'
  | 'news'
  | 'programs'
  | 'gallery'
  | 'partners'
  | 'collections'
  | 'documents'
  | 'offices'
  | 'enquiries'
  | 'backup';

const NAV_ITEMS: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'settings', label: 'Site Settings', icon: Settings },
  { id: 'pages', label: 'Pages Editor', icon: FileEdit },
  { id: 'news', label: 'News & Programs', icon: Newspaper },
  { id: 'programs', label: 'Courses / Programs', icon: BookOpen },
  { id: 'gallery', label: 'Gallery Manager', icon: Images },
  { id: 'partners', label: 'Partners & Logos', icon: Handshake },
  { id: 'collections', label: 'Hero, Team & Proof', icon: Users },
  { id: 'documents', label: 'Documents & PDFs', icon: FileText },
  { id: 'offices', label: 'Offices & Branches', icon: Building2 },
  { id: 'enquiries', label: 'Enquiries Inbox', icon: Inbox },
  { id: 'backup', label: 'Backup & Restore', icon: DatabaseBackup },
];

export const AdminPanel: React.FC = () => {
  const {
    content,
    storageMode,
    publishContent,
    saveDraft,
    undoStack,
    undoLastDelete,
    updateContent,
    showToast,
  } = useContent();

  const [authenticated, setAuthenticated] = useState<boolean>(() => {
    const active = sessionStorage.getItem(SESSION_KEY) === '1';
    const last = Number(sessionStorage.getItem(SESSION_LAST_ACTIVE_KEY) || '0');
    if (active && Date.now() - last < INACTIVITY_TIMEOUT_MS) {
      return true;
    }
    sessionStorage.removeItem(SESSION_KEY);
    return false;
  });

  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = useCallback(() => {
    sessionStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_LAST_ACTIVE_KEY);
    setAuthenticated(false);
    showToast('Logged out of Admin CMS', 'info');
  }, [showToast]);

  // 60-minute inactivity auto-logout tracker
  useEffect(() => {
    if (!authenticated) return;
    const touch = () => sessionStorage.setItem(SESSION_LAST_ACTIVE_KEY, String(Date.now()));
    touch();
    const events = ['mousemove', 'keydown', 'click', 'scroll'];
    events.forEach((ev) => window.addEventListener(ev, touch, { passive: true }));
    const checker = window.setInterval(() => {
      const last = Number(sessionStorage.getItem(SESSION_LAST_ACTIVE_KEY) || '0');
      if (Date.now() - last >= INACTIVITY_TIMEOUT_MS) {
        handleLogout();
      }
    }, 30000);
    return () => {
      events.forEach((ev) => window.removeEventListener(ev, touch));
      window.clearInterval(checker);
    };
  }, [authenticated, handleLogout]);

  // Autosave draft whenever content changes while authenticated
  useEffect(() => {
    if (!authenticated) return;
    const timer = window.setTimeout(() => {
      saveDraft(content);
    }, 800);
    return () => window.clearTimeout(timer);
  }, [authenticated, content, saveDraft]);

  if (!authenticated) {
    return (
      <AdminLockScreen
        onAuthenticated={() => {
          sessionStorage.setItem(SESSION_KEY, '1');
          sessionStorage.setItem(SESSION_LAST_ACTIVE_KEY, String(Date.now()));
          setAuthenticated(true);
        }}
      />
    );
  }

  const unreadEnquiries = content.enquiries.filter((e) => !e.read).length;
  const unresolvedFlags = content.verificationFlags.filter((f) => !f.resolved).length;

  return (
    <div className="min-h-screen bg-[#F8F7F5] text-[#1C1C1A] flex">
      {/* Left Navy Sidebar (Desktop) */}
      <aside className="hidden lg:flex lg:flex-col w-64 bg-[#111B36] text-white shrink-0 sticky top-0 h-screen">
        <div className="p-5 border-b border-white/10">
          <BrandLogo settings={content.settings} reversed />
          <p className="mt-2 font-label text-[9px] tracking-[0.24em] text-[#E1601C]">
            INSTITUTIONAL CMS
          </p>
        </div>

        <nav className="flex-1 overflow-y-auto py-3 px-2.5 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-[3px] text-xs font-medium tracking-[0.06em] transition-colors ${
                  active
                    ? 'bg-[#E1601C] text-white'
                    : 'text-white/75 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.id === 'enquiries' && unreadEnquiries > 0 && (
                  <span className="px-1.5 py-0.5 text-[10px] bg-white text-[#1A2545] font-bold rounded-[2px] tabular-nums">
                    {unreadEnquiries}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2">
          <div className="text-[10px] font-label tracking-[0.18em] text-white/60">
            STORAGE: {storageMode === 'firebase' ? 'FIREBASE CLOUD' : 'LOCAL PREVIEW'}
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 border border-white/20 hover:border-[#E1601C] text-xs uppercase tracking-[0.14em] rounded-[3px] text-white"
          >
            <LogOut className="w-4 h-4 text-[#E1601C]" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-[130] bg-[#111B36]/80 lg:hidden flex"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            className="w-72 bg-[#111B36] text-white h-full flex flex-col p-4 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <BrandLogo settings={content.settings} reversed />
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="w-9 h-9 border border-white/20 rounded-[3px] flex items-center justify-center text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <nav className="flex-1 py-4 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setSidebarOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-[3px] text-xs font-medium ${
                      active ? 'bg-[#E1601C] text-white' : 'text-white/80 hover:bg-white/10'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 px-3 py-2.5 border border-white/20 text-xs uppercase rounded-[3px]"
            >
              <LogOut className="w-4 h-4 text-[#E1601C]" />
              <span>Logout</span>
            </button>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Admin Bar */}
        <header className="sticky top-0 z-30 bg-white border-b border-[#1A2545]/12 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden w-10 h-10 border border-[#1A2545]/20 rounded-[3px] flex items-center justify-center text-[#1A2545]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="font-display text-2xl font-bold text-[#1A2545] leading-none">
                {NAV_ITEMS.find((i) => i.id === activeTab)?.label}
              </h1>
              <p className="text-[11px] text-[#6B7080] mt-0.5">
                Autosave active · Last updated {formatDisplayDate(content.updatedAt)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {undoStack && (
              <button
                type="button"
                onClick={undoLastDelete}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#F8F7F5] border border-[#E1601C] text-[#1A2545] text-xs font-medium uppercase tracking-[0.1em] rounded-[3px]"
              >
                <Undo2 className="w-3.5 h-3.5 text-[#E1601C]" />
                <span>Undo Delete</span>
              </button>
            )}
            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#1A2545] text-[#1A2545] hover:bg-[#1A2545] hover:text-white text-xs font-medium uppercase tracking-[0.12em] rounded-[3px] transition-colors"
            >
              <span>View Live Site</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => publishContent(content, 'Published site changes', activeTab)}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#E1601C] hover:bg-[#C95214] text-white text-xs font-medium uppercase tracking-[0.12em] rounded-[3px]"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save & Publish</span>
            </button>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8 flex-1 max-w-7xl w-full mx-auto">
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              {/* Summary Metrics */}
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                {[
                  { label: 'Managed Pages', value: Object.keys(content.pages).length, tab: 'pages' as AdminTab },
                  { label: 'Skill Programs', value: content.programs.length, tab: 'programs' as AdminTab },
                  { label: 'News & Events', value: content.news.length, tab: 'news' as AdminTab },
                  { label: 'Gallery Photos', value: content.gallery.length, tab: 'gallery' as AdminTab },
                  { label: 'New Enquiries', value: unreadEnquiries, tab: 'enquiries' as AdminTab },
                ].map((m) => (
                  <button
                    key={m.label}
                    type="button"
                    onClick={() => setActiveTab(m.tab)}
                    className="bg-white border border-[#1A2545]/12 hover:border-[#E1601C] p-5 rounded-[3px] text-left transition-colors"
                  >
                    <span className="font-display text-4xl font-extrabold text-[#E1601C] tabular-nums block">
                      {m.value}
                    </span>
                    <span className="font-label text-[10px] tracking-[0.2em] text-[#1A2545] mt-1 block">
                      {m.label}
                    </span>
                  </button>
                ))}
              </div>

              {/* Mandatory "Needs Verification" Conflicts Card (Section 7.11) */}
              <div className="bg-white border border-[#E1601C]/40 rounded-[3px] p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#1A2545]/10">
                  <div className="flex items-center gap-2.5">
                    <AlertTriangle className="w-5 h-5 text-[#E1601C]" />
                    <div>
                      <h2 className="font-display text-2xl font-bold text-[#1A2545]">
                        NEEDS VERIFICATION ({unresolvedFlags} OPEN)
                      </h2>
                      <p className="text-xs text-[#6B7080]">
                        Content discrepancies detected in legacy abhinavinst.com seed data. Review and verify manually.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {content.verificationFlags.map((flag) => (
                    <div
                      key={flag.id}
                      className={`p-4 rounded-[3px] border flex items-start justify-between gap-3 ${
                        flag.resolved
                          ? 'bg-[#F8F7F5] border-[#1A2545]/10 opacity-65'
                          : 'bg-[#F8F7F5] border-[#E1601C]/35'
                      }`}
                    >
                      <div className="space-y-1">
                        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#1A2545]">
                          {flag.topic}
                        </p>
                        <p className="text-xs text-[#1C1C1A] leading-relaxed">{flag.detail}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          updateContent((prev) => ({
                            ...prev,
                            verificationFlags: prev.verificationFlags.map((x) =>
                              x.id === flag.id ? { ...x, resolved: !x.resolved } : x
                            ),
                          }))
                        }
                        title={flag.resolved ? 'Reopen flag' : 'Mark verified'}
                        className="shrink-0 p-1.5 text-[#1A2545] hover:text-[#E1601C]"
                      >
                        <CheckCircle2
                          className={`w-5 h-5 ${flag.resolved ? 'text-[#1A2545]' : 'text-[#6B7080]/40'}`}
                        />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Actions & Activity Log */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 bg-white border border-[#1A2545]/12 p-6 rounded-[3px] space-y-4">
                  <h3 className="font-display text-xl font-bold text-[#1A2545]">QUICK ACTIONS</h3>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setActiveTab('pages')}
                      className="p-3 bg-[#F8F7F5] hover:bg-[#1A2545] hover:text-white text-xs font-medium text-[#1A2545] rounded-[3px] text-left transition-colors"
                    >
                      Edit Home Page
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('gallery')}
                      className="p-3 bg-[#F8F7F5] hover:bg-[#1A2545] hover:text-white text-xs font-medium text-[#1A2545] rounded-[3px] text-left transition-colors"
                    >
                      Upload Gallery Photos
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('news')}
                      className="p-3 bg-[#F8F7F5] hover:bg-[#1A2545] hover:text-white text-xs font-medium text-[#1A2545] rounded-[3px] text-left transition-colors"
                    >
                      Post News / Batch
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('enquiries')}
                      className="p-3 bg-[#F8F7F5] hover:bg-[#1A2545] hover:text-white text-xs font-medium text-[#1A2545] rounded-[3px] text-left transition-colors"
                    >
                      View Enquiries Inbox
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-7 bg-white border border-[#1A2545]/12 p-6 rounded-[3px] space-y-4">
                  <h3 className="font-display text-xl font-bold text-[#1A2545]">RECENT ACTIVITY</h3>
                  <ul className="divide-y divide-[#1A2545]/10 text-xs">
                    {content.activityLog.slice(0, 8).map((act) => (
                      <li key={act.id} className="py-2.5 flex items-center justify-between gap-4">
                        <div>
                          <span className="font-label text-[9px] text-[#E1601C] tracking-[0.18em] mr-2">
                            {act.section}
                          </span>
                          <span className="text-[#1C1C1A]">{act.action}</span>
                        </div>
                        <span className="text-[#6B7080] shrink-0 tabular-nums">
                          {new Date(act.timestamp).toLocaleDateString('en-IN')}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'settings' && <AdminSiteSettings />}
          {activeTab === 'pages' && <AdminPagesEditor />}
          {activeTab === 'news' && <AdminNewsManager />}
          {activeTab === 'programs' && <AdminProgramsManager />}
          {activeTab === 'gallery' && <AdminGalleryManager />}
          {activeTab === 'partners' && <AdminPartnersManager />}
          {activeTab === 'collections' && <AdminInstitutionalCollections />}
          {activeTab === 'documents' && <AdminDocumentsManager />}
          {activeTab === 'offices' && <AdminOfficesManager />}
          {activeTab === 'enquiries' && <AdminEnquiriesInbox />}
          {activeTab === 'backup' && <AdminBackupManager />}
        </main>
      </div>
    </div>
  );
};
