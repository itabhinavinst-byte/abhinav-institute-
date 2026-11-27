import React, { useState, useRef } from 'react';
import {
  Download,
  Upload,
  RotateCcw,
  Trash2,
  CheckCircle2,
  MailOpen,
  ChevronUp,
  ChevronDown,
  Eye,
  EyeOff,
  KeyRound,
} from 'lucide-react';
import { useContent } from '../store/contentStore';
import { ImageUploadField, ConfirmModal } from './AdminInputs';
import { downloadCsv, downloadJson, sha256Hex, formatDisplayDate } from '../utils/crypto';
import type { SiteContent } from '../types/content';

/* ---------------- SITE SETTINGS ---------------- */
export const AdminSiteSettings: React.FC = () => {
  const { content, updateContent, showToast } = useContent();
  const { settings } = content;
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');

  const patchSettings = (patch: Partial<typeof settings>) => {
    updateContent((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }), { silent: true });
  };

  const handlePinChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{8}$/.test(newPin)) {
      showToast('Access code must be exactly 8 numeric digits.', 'error');
      return;
    }
    if (newPin !== confirmPin) {
      showToast('Access codes do not match.', 'error');
      return;
    }
    /**
     * SECURITY NOTE:
     * Currently stores SHA-256 hash of the 8-digit PIN in SiteSettings.
     * For production enterprise hardening, replace with Firebase Authentication
     * (email/password or SSO) paired with Firestore Security Rules.
     */
    const hash = await sha256Hex(newPin);
    await updateContent(
      (prev) => ({
        ...prev,
        settings: { ...prev.settings, accessCodeHash: hash },
      }),
      { actionLabel: 'Updated admin access PIN (SHA-256 hash)', section: 'Settings' }
    );
    setNewPin('');
    setConfirmPin('');
  };

  return (
    <div className="space-y-6">
      {/* Brand Identity & Logos */}
      <div className="bg-white border border-[#1A2545]/12 p-6 rounded-[3px] space-y-5">
        <h3 className="font-display text-2xl font-bold text-[#1A2545]">INSTITUTIONAL IDENTITY & LOGOS</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs uppercase text-[#6B7080] mb-1">Organization Full Name</label>
            <input
              type="text"
              value={settings.orgName}
              onChange={(e) => patchSettings({ orgName: e.target.value })}
              className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs uppercase text-[#6B7080] mb-1">Short Wordmark</label>
            <input
              type="text"
              value={settings.shortName}
              onChange={(e) => patchSettings({ shortName: e.target.value })}
              className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs uppercase text-[#6B7080] mb-1">Primary Tagline</label>
            <input
              type="text"
              value={settings.primaryTagline}
              onChange={(e) => patchSettings({ primaryTagline: e.target.value })}
              className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs uppercase text-[#6B7080] mb-1">Top Bar Credential Label</label>
            <input
              type="text"
              value={settings.topBarLabel}
              onChange={(e) => patchSettings({ topBarLabel: e.target.value })}
              className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <ImageUploadField
            label="Logo — Normal (for White / Off-White)"
            value={settings.logoNormal}
            onChange={(logoNormal) => patchSettings({ logoNormal })}
            folder="brand"
            helperText="Use clean logo without ISO line per Brand Guidelines v2.1."
          />
          <ImageUploadField
            label="Logo — Reversed (for Navy / Dark)"
            value={settings.logoReversed}
            onChange={(logoReversed) => patchSettings({ logoReversed })}
            folder="brand"
          />
        </div>

        <div className="bg-[#F8F7F5] p-4 rounded-[3px] border border-[#1A2545]/10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex-1 min-w-[220px]">
            <label className="block text-xs uppercase text-[#6B7080] mb-1">
              Legacy Logo Sub-line (Hidden by Default per Brand Guidelines)
            </label>
            <input
              type="text"
              value={settings.logoSubline}
              onChange={(e) => patchSettings({ logoSubline: e.target.value })}
              className="w-full px-3 py-1.5 bg-white border border-[#1A2545]/20 rounded-[3px] text-xs"
            />
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#1A2545] cursor-pointer">
            <input
              type="checkbox"
              checked={settings.showLogoSubline}
              onChange={(e) => patchSettings({ showLogoSubline: e.target.checked })}
              className="accent-[#E1601C]"
            />
            <span>Show sub-line under logo</span>
          </label>
        </div>
      </div>

      {/* Contact, Social & Footer */}
      <div className="bg-white border border-[#1A2545]/12 p-6 rounded-[3px] space-y-5">
        <h3 className="font-display text-2xl font-bold text-[#1A2545]">CONTACT, SOCIAL & FOOTER</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs uppercase text-[#6B7080] mb-1">Phone</label>
            <input
              type="text"
              value={settings.phone}
              onChange={(e) => patchSettings({ phone: e.target.value })}
              className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs uppercase text-[#6B7080] mb-1">Email</label>
            <input
              type="email"
              value={settings.email}
              onChange={(e) => patchSettings({ email: e.target.value })}
              className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs uppercase text-[#6B7080] mb-1">WhatsApp Number</label>
            <input
              type="text"
              value={settings.whatsappNumber}
              onChange={(e) => patchSettings({ whatsappNumber: e.target.value })}
              className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs uppercase text-[#6B7080] mb-1">Working Hours</label>
            <input
              type="text"
              value={settings.hours}
              onChange={(e) => patchSettings({ hours: e.target.value })}
              className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs uppercase text-[#6B7080] mb-1">Footer About Text</label>
            <textarea
              rows={2}
              value={settings.footerAbout}
              onChange={(e) => patchSettings({ footerAbout: e.target.value })}
              className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-xs"
            />
          </div>
          <div>
            <label className="block text-xs uppercase text-[#6B7080] mb-1">Copyright Line</label>
            <input
              type="text"
              value={settings.copyright}
              onChange={(e) => patchSettings({ copyright: e.target.value })}
              className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-xs"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-xs uppercase text-[#6B7080]">Social Links</label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {settings.socialLinks.map((soc) => (
              <div key={soc.id} className="flex items-center gap-2 bg-[#F8F7F5] p-2.5 rounded-[3px] border border-[#1A2545]/10">
                <span className="text-xs font-medium uppercase w-20 text-[#1A2545]">{soc.platform}</span>
                <input
                  type="url"
                  value={soc.url}
                  onChange={(e) =>
                    patchSettings({
                      socialLinks: settings.socialLinks.map((s) =>
                        s.id === soc.id ? { ...s, url: e.target.value } : s
                      ),
                    })
                  }
                  className="flex-1 px-2 py-1 bg-white border border-[#1A2545]/20 rounded-[2px] text-xs"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Navigation Menu Editor */}
        <div className="space-y-2 pt-3 border-t border-[#1A2545]/10">
          <label className="block text-xs uppercase text-[#6B7080]">Header Navigation Items (Reorder / Rename / Show-Hide)</label>
          <div className="space-y-2">
            {settings.navItems.map((nav, idx) => (
              <div key={nav.id} className="flex flex-wrap items-center gap-2 bg-[#F8F7F5] p-2.5 rounded-[3px] border border-[#1A2545]/10">
                <input
                  type="text"
                  value={nav.label}
                  onChange={(e) =>
                    patchSettings({
                      navItems: settings.navItems.map((x) => (x.id === nav.id ? { ...x, label: e.target.value } : x)),
                    })
                  }
                  className="px-2.5 py-1.5 bg-white border border-[#1A2545]/20 rounded-[2px] text-xs font-medium w-44"
                />
                <input
                  type="text"
                  value={nav.path}
                  onChange={(e) =>
                    patchSettings({
                      navItems: settings.navItems.map((x) => (x.id === nav.id ? { ...x, path: e.target.value } : x)),
                    })
                  }
                  className="px-2.5 py-1.5 bg-white border border-[#1A2545]/20 rounded-[2px] text-xs font-mono flex-1 min-w-[140px]"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (idx === 0) return;
                    const copy = [...settings.navItems];
                    const [m] = copy.splice(idx, 1);
                    copy.splice(idx - 1, 0, m);
                    patchSettings({ navItems: copy });
                  }}
                  className="p-1.5 text-[#1A2545]"
                >
                  <ChevronUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (idx === settings.navItems.length - 1) return;
                    const copy = [...settings.navItems];
                    const [m] = copy.splice(idx, 1);
                    copy.splice(idx + 1, 0, m);
                    patchSettings({ navItems: copy });
                  }}
                  className="p-1.5 text-[#1A2545]"
                >
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    patchSettings({
                      navItems: settings.navItems.map((x) => (x.id === nav.id ? { ...x, visible: !x.visible } : x)),
                    })
                  }
                  className="p-1.5 text-[#1A2545]"
                >
                  {nav.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4 text-[#E1601C]" />}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Vision & Mission Quick Brand Book Toggle */}
      <div className="bg-white border border-[#1A2545]/12 p-6 rounded-[3px] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-2xl font-bold text-[#1A2545]">VISION & MISSION STATEMENT</h3>
          <button
            type="button"
            onClick={() => {
              patchSettings({
                visionText: settings.brandBookVision,
                missionText: settings.brandBookMission,
              });
              showToast('Applied Brand Guidelines v2.1 Mission & Vision', 'info');
            }}
            className="px-3.5 py-2 border border-[#1A2545] text-[#1A2545] hover:bg-[#1A2545] hover:text-white text-xs uppercase rounded-[3px]"
          >
            Apply Brand Book Alternate
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs uppercase text-[#6B7080] mb-1">Vision</label>
            <textarea
              rows={3}
              value={settings.visionText}
              onChange={(e) => patchSettings({ visionText: e.target.value })}
              className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-xs"
            />
          </div>
          <div>
            <label className="block text-xs uppercase text-[#6B7080] mb-1">Mission</label>
            <textarea
              rows={3}
              value={settings.missionText}
              onChange={(e) => patchSettings({ missionText: e.target.value })}
              className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-xs"
            />
          </div>
        </div>
      </div>

      {/* Change Admin Access Code */}
      <form onSubmit={handlePinChange} className="bg-white border border-[#1A2545]/12 p-6 rounded-[3px] space-y-4">
        <div className="flex items-center gap-2">
          <KeyRound className="w-5 h-5 text-[#E1601C]" />
          <h3 className="font-display text-2xl font-bold text-[#1A2545]">CHANGE ADMIN ACCESS CODE (8 DIGITS)</h3>
        </div>
        <p className="text-xs text-[#6B7080]">
          Stored as a SHA-256 digest (never plain text). For production security, migrate authentication to Firebase Auth + Firestore security rules.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          <div>
            <label className="block text-xs uppercase text-[#6B7080] mb-1">New 8-Digit PIN</label>
            <input
              type="password"
              inputMode="numeric"
              maxLength={8}
              value={newPin}
              onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
              placeholder="8 digits"
              className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs uppercase text-[#6B7080] mb-1">Confirm 8-Digit PIN</label>
            <input
              type="password"
              inputMode="numeric"
              maxLength={8}
              value={confirmPin}
              onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ''))}
              placeholder="Repeat 8 digits"
              className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-sm"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 bg-[#1A2545] hover:bg-[#111B36] text-white text-xs font-medium uppercase tracking-[0.14em] rounded-[3px]"
          >
            Update Access PIN
          </button>
        </div>
      </form>
    </div>
  );
};

/* ---------------- ENQUIRIES INBOX ---------------- */
export const AdminEnquiriesInbox: React.FC = () => {
  const { content, updateContent } = useContent();
  const [typeFilter, setTypeFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const filtered = content.enquiries.filter((enq) => {
    const matchType = typeFilter === 'All' || enq.enquiry_type === typeFilter;
    const matchDate = !dateFilter || enq.createdAt.startsWith(dateFilter);
    return matchType && matchDate;
  });

  const exportCsv = () => {
    downloadCsv(
      `aitm-enquiries-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Date', 'Full Name', 'Mobile', 'Email', 'City', 'Type', 'Subject', 'Message', 'Source', 'Read'],
      filtered.map((e) => [
        e.createdAt,
        e.full_name,
        e.mobile_number,
        e.email,
        e.city || '',
        e.enquiry_type,
        e.subject,
        e.message,
        e.sourcePage,
        e.read ? 'Read' : 'Unread',
      ])
    );
  };

  return (
    <div className="space-y-5">
      <div className="bg-white border border-[#1A2545]/12 p-4 rounded-[3px] flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-xs bg-white"
          >
            <option value="All">All Enquiry Types</option>
            <option value="Apprenticeship">Apprenticeship</option>
            <option value="Skill Development">Skill Development</option>
            <option value="CSR">CSR</option>
            <option value="Corporate Partnership">Corporate Partnership</option>
            <option value="Other">Other</option>
          </select>
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-xs"
          />
          {dateFilter && (
            <button type="button" onClick={() => setDateFilter('')} className="text-xs text-[#E1601C]">
              Clear Date
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={exportCsv}
          disabled={filtered.length === 0}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#1A2545] disabled:opacity-40 text-white text-xs uppercase tracking-[0.12em] rounded-[3px]"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export CSV ({filtered.length})</span>
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-[#1A2545]/12 p-12 text-center rounded-[3px]">
          <p className="font-display text-2xl font-bold text-[#1A2545]">NO ENQUIRIES YET</p>
          <p className="text-xs text-[#6B7080] mt-1">
            Submissions from the Contact, Apply, and Program enquiry forms appear here immediately.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((enq) => (
            <div
              key={enq.id}
              className={`bg-white border rounded-[3px] p-5 space-y-2.5 ${
                enq.read ? 'border-[#1A2545]/12' : 'border-[#E1601C]'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-[10px] font-label tracking-[0.2em]">
                    <span className="text-[#E1601C]">{enq.enquiry_type}</span>
                    <span>·</span>
                    <span className="text-[#6B7080]">{formatDisplayDate(enq.createdAt)}</span>
                    <span>·</span>
                    <span className="text-[#6B7080]">{enq.sourcePage}</span>
                    {!enq.read && <span className="text-[#1A2545] font-bold">· NEW</span>}
                  </div>
                  <h4 className="font-display text-xl font-bold text-[#1A2545] mt-1">
                    {enq.full_name} — {enq.subject}
                  </h4>
                  <p className="text-xs text-[#6B7080]">
                    {enq.mobile_number} · {enq.email} {enq.city ? `· ${enq.city}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      updateContent((prev) => ({
                        ...prev,
                        enquiries: prev.enquiries.map((x) => (x.id === enq.id ? { ...x, read: !x.read } : x)),
                      }))
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 border border-[#1A2545]/20 text-xs rounded-[3px] text-[#1A2545]"
                  >
                    {enq.read ? <MailOpen className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5 text-[#E1601C]" />}
                    <span>{enq.read ? 'Mark Unread' : 'Mark Read'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteId(enq.id)}
                    className="p-2 text-[#6B7080] hover:text-[#E1601C]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <p className="text-sm text-[#1C1C1A] bg-[#F8F7F5] p-3.5 rounded-[2px]">{enq.message}</p>
            </div>
          ))}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteId)}
        title="DELETE ENQUIRY"
        message="Delete this enquiry submission from the inbox?"
        onCancel={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) {
            updateContent((prev) => ({ ...prev, enquiries: prev.enquiries.filter((x) => x.id !== deleteId) }), {
              actionLabel: 'Deleted enquiry',
              section: 'Enquiries',
              recordUndo: true,
            });
          }
          setDeleteId(null);
        }}
      />
    </div>
  );
};

/* ---------------- BACKUP & RESTORE ---------------- */
export const AdminBackupManager: React.FC = () => {
  const { content, importJsonContent, resetToDefaults, showToast } = useContent();
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as SiteContent;
      if (!parsed.settings || !parsed.pages) {
        throw new Error('Invalid AITM backup schema');
      }
      await importJsonContent(parsed);
    } catch {
      showToast('Invalid JSON backup file.', 'error');
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="bg-white border border-[#1A2545]/12 p-6 rounded-[3px] space-y-4">
        <Download className="w-7 h-7 text-[#E1601C]" />
        <h3 className="font-display text-2xl font-bold text-[#1A2545]">EXPORT CONTENT JSON</h3>
        <p className="text-xs text-[#6B7080] leading-relaxed">
          Download a complete JSON snapshot of all pages, programs, news, gallery metadata, settings and enquiries.
        </p>
        <button
          type="button"
          onClick={() => downloadJson(`aitm-cms-backup-${new Date().toISOString().slice(0, 10)}.json`, content)}
          className="px-4 py-2.5 bg-[#1A2545] text-white text-xs font-medium uppercase tracking-[0.14em] rounded-[3px]"
        >
          Download Backup JSON
        </button>
      </div>

      <div className="bg-white border border-[#1A2545]/12 p-6 rounded-[3px] space-y-4">
        <Upload className="w-7 h-7 text-[#E1601C]" />
        <h3 className="font-display text-2xl font-bold text-[#1A2545]">IMPORT CONTENT JSON</h3>
        <p className="text-xs text-[#6B7080] leading-relaxed">
          Restore site content from a previously exported AITM CMS JSON backup file.
        </p>
        <input ref={fileRef} type="file" accept="application/json" onChange={handleImport} className="hidden" />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="px-4 py-2.5 border border-[#1A2545] text-[#1A2545] hover:bg-[#1A2545] hover:text-white text-xs font-medium uppercase tracking-[0.14em] rounded-[3px]"
        >
          Choose JSON File
        </button>
      </div>

      <div className="bg-white border border-[#E1601C]/40 p-6 rounded-[3px] space-y-4">
        <RotateCcw className="w-7 h-7 text-[#E1601C]" />
        <h3 className="font-display text-2xl font-bold text-[#1A2545]">RESET TO DEFAULTS</h3>
        <p className="text-xs text-[#6B7080] leading-relaxed">
          Restore all pages, seed photos, documents, partners and settings back to the initial AITM seed state.
        </p>
        <button
          type="button"
          onClick={() => setConfirmReset(true)}
          className="px-4 py-2.5 bg-[#E1601C] hover:bg-[#C95214] text-white text-xs font-medium uppercase tracking-[0.14em] rounded-[3px]"
        >
          Reset All Content
        </button>
      </div>

      <ConfirmModal
        open={confirmReset}
        title="RESET TO INSTITUTIONAL DEFAULTS"
        message="This will overwrite all custom edits, uploaded base64 images, and enquiries with the default AITM seed content. Continue?"
        confirmLabel="Reset Now"
        onCancel={() => setConfirmReset(false)}
        onConfirm={async () => {
          await resetToDefaults();
          setConfirmReset(false);
        }}
      />
    </div>
  );
};
