import React, { useState } from 'react';
import {
  GripVertical,
  Eye,
  EyeOff,
  Trash2,
  Plus,
  ChevronUp,
  ChevronDown,
  Monitor,
  X,
  Info,
} from 'lucide-react';
import { useContent } from '../store/contentStore';
import { ImageUploadField, RichTextEditor, ConfirmModal } from './AdminInputs';
import { SectionRenderer } from '../components/SectionRenderer';
import { generateId } from '../utils/crypto';
import type {
  PageSection,
  SectionType,
  ApprovedBg,
  ApprovedMotif,
} from '../types/content';

const SECTION_TEMPLATES: { type: SectionType; label: string; defaults: Partial<PageSection> }[] = [
  {
    type: 'text-image',
    label: 'Text + Image',
    defaults: {
      label: 'SECTION LABEL',
      heading: 'NEW CONTENT SECTION',
      paragraphs: ['Enter institutional overview text here.'],
      bullets: ['Key institutional proof point'],
      image: { url: '', alt: 'AITM photo' },
      background: 'white',
      motif: 'orange-hatch',
    },
  },
  {
    type: 'cards-grid',
    label: 'Cards Grid',
    defaults: {
      label: 'HIGHLIGHTS',
      heading: 'KEY INITIATIVES',
      background: 'off-white',
      motif: 'none',
      cards: [
        { id: 'c1', title: 'Card One', description: 'Concise factual description.', metric: '01' },
        { id: 'c2', title: 'Card Two', description: 'Concise factual description.', metric: '02' },
      ],
    },
  },
  {
    type: 'stats-strip',
    label: 'Stats Strip',
    defaults: { label: 'IMPACT', heading: 'MEASURABLE RESULTS', background: 'navy', motif: 'none' },
  },
  {
    type: 'image-gallery',
    label: 'Image Gallery',
    defaults: { label: 'GALLERY', heading: 'PHOTO HIGHLIGHTS', galleryCategory: 'Training', background: 'white', motif: 'none' },
  },
  {
    type: 'faq',
    label: 'FAQ Accordion',
    defaults: { label: 'QUESTIONS', heading: 'FREQUENTLY ASKED QUESTIONS', background: 'off-white', motif: 'none' },
  },
  {
    type: 'cta-band',
    label: 'CTA Band',
    defaults: {
      label: "WE DON'T PROMISE FUTURES. WE BUILD THEM.",
      heading: 'CONNECT WITH AITM',
      subheading: 'Reach our team for apprenticeship, skilling or CSR partnerships.',
      buttons: [{ label: 'Contact Us', link: '/contact', variant: 'primary' }],
      background: 'white',
      motif: 'diagonal-slash',
    },
  },
  {
    type: 'logo-strip',
    label: 'Logo Strip',
    defaults: { label: 'RECOGNITIONS', heading: 'PARTNER ORGANIZATIONS', background: 'off-white', motif: 'none' },
  },
  {
    type: 'timeline',
    label: 'Timeline',
    defaults: { label: 'MILESTONES', heading: '30-YEAR JOURNEY', background: 'white', motif: 'none' },
  },
  {
    type: 'testimonials',
    label: 'Testimonials',
    defaults: { label: 'VOICES', heading: 'STORIES OF IMPACT', background: 'off-white', motif: 'none' },
  },
];

const APPROVED_BGS: { value: ApprovedBg; label: string }[] = [
  { value: 'white', label: 'White (#FFFFFF)' },
  { value: 'off-white', label: 'Off-White (#F8F7F5)' },
  { value: 'navy', label: 'Brand Navy (#1A2545)' },
  { value: 'deep-navy', label: 'Deep Navy (#111B36)' },
  { value: 'orange', label: 'Brand Orange Accent (#E1601C)' },
];

const APPROVED_MOTIFS: { value: ApprovedMotif; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'wave', label: 'Wave / Fluid Curve' },
  { value: 'diagonal-slash', label: 'Diagonal Slash' },
  { value: 'orange-hatch', label: 'Orange Diagonal Hatch' },
];

export const AdminPagesEditor: React.FC = () => {
  const { content, updateContent } = useContent();
  const pageKeys = Object.keys(content.pages);
  const [selectedPageKey, setSelectedPageKey] = useState<string>(pageKeys[0] || 'home');
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(
    content.pages[pageKeys[0]]?.sections[0]?.id || null
  );
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [previewSection, setPreviewSection] = useState<PageSection | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [showAddMenu, setShowAddMenu] = useState(false);

  const page = content.pages[selectedPageKey];
  if (!page) return null;

  const activeSection = page.sections.find((s) => s.id === selectedSectionId) || page.sections[0] || null;

  const updatePageSections = (updater: (secs: PageSection[]) => PageSection[], label: string, recordUndo = false) => {
    updateContent(
      (prev) => ({
        ...prev,
        pages: {
          ...prev.pages,
          [selectedPageKey]: {
            ...prev.pages[selectedPageKey],
            sections: updater(prev.pages[selectedPageKey].sections),
          },
        },
      }),
      { actionLabel: label, section: `Pages (${page.name})`, recordUndo }
    );
  };

  const updateActiveSection = (patch: Partial<PageSection>) => {
    if (!activeSection) return;
    updatePageSections(
      (secs) => secs.map((s) => (s.id === activeSection.id ? { ...s, ...patch } : s)),
      `Updated "${activeSection.heading || activeSection.type}" on ${page.name}`
    );
  };

  const reorderSection = (from: number, to: number) => {
    if (to < 0 || to >= page.sections.length || from === to) return;
    updatePageSections((secs) => {
      const copy = [...secs];
      const [moved] = copy.splice(from, 1);
      copy.splice(to, 0, moved);
      return copy;
    }, `Reordered sections on ${page.name}`);
  };

  const addSectionFromTemplate = (tpl: (typeof SECTION_TEMPLATES)[number]) => {
    const newSec: PageSection = {
      id: generateId('sec'),
      type: tpl.type,
      visible: true,
      background: 'white',
      motif: 'none',
      ...tpl.defaults,
    };
    updatePageSections((secs) => [...secs, newSec], `Added ${tpl.label} section to ${page.name}`);
    setSelectedSectionId(newSec.id);
    setShowAddMenu(false);
  };

  return (
    <div className="space-y-6">
      {/* Page Selector Bar */}
      <div className="bg-white border border-[#1A2545]/12 p-4 rounded-[3px] flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {pageKeys.map((key) => {
            const p = content.pages[key];
            const active = key === selectedPageKey;
            return (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setSelectedPageKey(key);
                  setSelectedSectionId(p.sections[0]?.id || null);
                }}
                className={`px-3.5 py-2 text-xs font-medium uppercase tracking-[0.12em] rounded-[3px] border transition-colors ${
                  active
                    ? 'bg-[#1A2545] text-white border-[#1A2545]'
                    : 'bg-[#F8F7F5] text-[#1A2545] border-[#1A2545]/12 hover:border-[#E1601C]'
                }`}
              >
                {p.name}
              </button>
            );
          })}
        </div>
        <span className="text-xs text-[#6B7080]">Route: {page.slug}</span>
      </div>

      {/* Per-Page SEO Card */}
      <div className="bg-white border border-[#1A2545]/12 p-5 rounded-[3px] space-y-4">
        <h3 className="font-display text-xl font-bold text-[#1A2545]">PAGE SEO SETTINGS ({page.name})</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium uppercase tracking-[0.1em] text-[#6B7080] mb-1">
              Meta Title
            </label>
            <input
              type="text"
              value={page.seo.title}
              onChange={(e) =>
                updateContent(
                  (prev) => ({
                    ...prev,
                    pages: {
                      ...prev.pages,
                      [selectedPageKey]: {
                        ...prev.pages[selectedPageKey],
                        seo: { ...prev.pages[selectedPageKey].seo, title: e.target.value },
                      },
                    },
                  }),
                  { silent: true }
                )
              }
              className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase tracking-[0.1em] text-[#6B7080] mb-1">
              OG Image URL
            </label>
            <input
              type="text"
              value={page.seo.ogImage || ''}
              onChange={(e) =>
                updateContent(
                  (prev) => ({
                    ...prev,
                    pages: {
                      ...prev.pages,
                      [selectedPageKey]: {
                        ...prev.pages[selectedPageKey],
                        seo: { ...prev.pages[selectedPageKey].seo, ogImage: e.target.value },
                      },
                    },
                  }),
                  { silent: true }
                )
              }
              className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-sm"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium uppercase tracking-[0.1em] text-[#6B7080] mb-1">
            Meta Description
          </label>
          <textarea
            rows={2}
            value={page.seo.description}
            onChange={(e) =>
              updateContent(
                (prev) => ({
                  ...prev,
                  pages: {
                    ...prev.pages,
                    [selectedPageKey]: {
                      ...prev.pages[selectedPageKey],
                      seo: { ...prev.pages[selectedPageKey].seo, description: e.target.value },
                    },
                  },
                }),
                { silent: true }
              )
            }
            className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-sm"
          />
        </div>
      </div>

      {/* Main Split: Sections List (Drag & Drop) + Section Field Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Ordered Section List */}
        <div className="lg:col-span-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-xl font-bold text-[#1A2545]">SECTIONS ({page.sections.length})</h3>
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowAddMenu((o) => !o)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#E1601C] text-white text-xs font-medium uppercase tracking-[0.1em] rounded-[3px]"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Section</span>
              </button>
              {showAddMenu && (
                <div className="absolute right-0 mt-2 w-56 bg-white border border-[#1A2545]/20 rounded-[3px] shadow-xl z-30 py-1">
                  {SECTION_TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.type}
                      type="button"
                      onClick={() => addSectionFromTemplate(tpl)}
                      className="w-full text-left px-4 py-2 text-xs text-[#1A2545] hover:bg-[#F8F7F5] hover:text-[#E1601C]"
                    >
                      {tpl.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-2">
            {page.sections.map((sec, idx) => {
              const isSelected = activeSection?.id === sec.id;
              return (
                <div
                  key={sec.id}
                  draggable
                  onDragStart={() => setDragIdx(idx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragIdx !== null) reorderSection(dragIdx, idx);
                    setDragIdx(null);
                  }}
                  onClick={() => setSelectedSectionId(sec.id)}
                  className={`p-3 rounded-[3px] border cursor-pointer flex items-center justify-between gap-2 transition-colors ${
                    isSelected
                      ? 'bg-[#1A2545] text-white border-[#1A2545]'
                      : 'bg-white text-[#1A2545] border-[#1A2545]/12 hover:border-[#E1601C]'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <GripVertical className="w-4 h-4 opacity-50 shrink-0 cursor-grab" />
                    <div className="min-w-0">
                      <span
                        className={`block text-[10px] font-label tracking-[0.18em] ${
                          isSelected ? 'text-[#E1601C]' : 'text-[#6B7080]'
                        }`}
                      >
                        {sec.type}
                      </span>
                      <span className="text-xs font-medium truncate block">
                        {sec.heading || sec.label || sec.id}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      title="Move up"
                      onClick={() => reorderSection(idx, idx - 1)}
                      className="p-1 opacity-70 hover:opacity-100"
                    >
                      <ChevronUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Move down"
                      onClick={() => reorderSection(idx, idx + 1)}
                      className="p-1 opacity-70 hover:opacity-100"
                    >
                      <ChevronDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      title={sec.visible ? 'Hide section' : 'Show section'}
                      onClick={() =>
                        updatePageSections(
                          (secs) => secs.map((s) => (s.id === sec.id ? { ...s, visible: !s.visible } : s)),
                          `Toggled visibility for ${sec.heading || sec.type}`
                        )
                      }
                      className="p-1 opacity-75 hover:opacity-100"
                    >
                      {sec.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5 text-[#E1601C]" />}
                    </button>
                    <button
                      type="button"
                      title="Delete section"
                      onClick={() => setDeleteTargetId(sec.id)}
                      className="p-1 opacity-75 hover:text-[#E1601C]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Active Section Editor */}
        <div className="lg:col-span-8 bg-white border border-[#1A2545]/12 p-6 rounded-[3px] space-y-5">
          {activeSection ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#1A2545]/10">
                <div>
                  <span className="font-label text-[10px] tracking-[0.22em] text-[#E1601C]">
                    EDITING SECTION · {activeSection.type}
                  </span>
                  <h3 className="font-display text-2xl font-bold text-[#1A2545]">
                    {activeSection.heading || activeSection.id}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewSection(activeSection)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#1A2545] text-[#1A2545] hover:bg-[#1A2545] hover:text-white text-xs font-medium uppercase tracking-[0.12em] rounded-[3px]"
                >
                  <Monitor className="w-3.5 h-3.5" />
                  <span>Live Preview</span>
                </button>
              </div>

              {activeSection.adminHint && (
                <div className="p-3.5 bg-[#F8F7F5] border border-[#E1601C]/40 rounded-[3px] flex items-start gap-2.5 text-xs text-[#1A2545]">
                  <Info className="w-4 h-4 text-[#E1601C] shrink-0 mt-0.5" />
                  <span>{activeSection.adminHint}</span>
                </div>
              )}

              {/* Appearance Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium uppercase tracking-[0.1em] text-[#6B7080] mb-1">
                    Approved Background
                  </label>
                  <select
                    value={activeSection.background}
                    onChange={(e) => updateActiveSection({ background: e.target.value as ApprovedBg })}
                    className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-sm bg-white"
                  >
                    {APPROVED_BGS.map((b) => (
                      <option key={b.value} value={b.value}>
                        {b.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium uppercase tracking-[0.1em] text-[#6B7080] mb-1">
                    Brand Motif (Max 1 per section)
                  </label>
                  <select
                    value={activeSection.motif}
                    onChange={(e) => updateActiveSection({ motif: e.target.value as ApprovedMotif })}
                    className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-sm bg-white"
                  >
                    {APPROVED_MOTIFS.map((m) => (
                      <option key={m.value} value={m.value}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Core Text Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium uppercase tracking-[0.1em] text-[#6B7080] mb-1">
                    Eyebrow Label (Inter Caps)
                  </label>
                  <input
                    type="text"
                    value={activeSection.label || ''}
                    onChange={(e) => updateActiveSection({ label: e.target.value })}
                    className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium uppercase tracking-[0.1em] text-[#6B7080] mb-1">
                    Heading
                  </label>
                  <input
                    type="text"
                    value={activeSection.heading || ''}
                    onChange={(e) => updateActiveSection({ heading: e.target.value })}
                    className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-sm"
                  />
                </div>
              </div>

              {activeSection.type === 'hero' && (
                <div>
                  <label className="block text-xs font-medium uppercase tracking-[0.1em] text-[#6B7080] mb-1">
                    Heading Orange Accent Part
                  </label>
                  <input
                    type="text"
                    value={activeSection.headingAccent || ''}
                    onChange={(e) => updateActiveSection({ headingAccent: e.target.value })}
                    className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-sm"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium uppercase tracking-[0.1em] text-[#6B7080] mb-1">
                  Sub-Heading / Supporting Text
                </label>
                <textarea
                  rows={2}
                  value={activeSection.subheading || ''}
                  onChange={(e) => updateActiveSection({ subheading: e.target.value })}
                  className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-sm"
                />
              </div>

              {/* Paragraphs */}
              {(activeSection.paragraphs !== undefined ||
                activeSection.type === 'text-image' ||
                activeSection.type === 'about-snapshot') && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-medium uppercase tracking-[0.1em] text-[#6B7080]">
                      Paragraphs
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        updateActiveSection({ paragraphs: [...(activeSection.paragraphs || []), ''] })
                      }
                      className="text-xs text-[#E1601C] font-medium"
                    >
                      + Add Paragraph
                    </button>
                  </div>
                  {(activeSection.paragraphs || []).map((p, idx) => (
                    <div key={idx} className="flex gap-2">
                      <textarea
                        rows={3}
                        value={p}
                        onChange={(e) => {
                          const next = [...(activeSection.paragraphs || [])];
                          next[idx] = e.target.value;
                          updateActiveSection({ paragraphs: next });
                        }}
                        className="flex-1 px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-sm"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateActiveSection({
                            paragraphs: (activeSection.paragraphs || []).filter((_, i) => i !== idx),
                          })
                        }
                        className="p-2 text-[#6B7080] hover:text-[#E1601C]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Bullet Points */}
              {(activeSection.bullets !== undefined ||
                activeSection.type === 'text-image' ||
                activeSection.type === 'about-snapshot' ||
                activeSection.type === 'training-centers') && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-medium uppercase tracking-[0.1em] text-[#6B7080]">
                      Bullet List Points
                    </label>
                    <button
                      type="button"
                      onClick={() => updateActiveSection({ bullets: [...(activeSection.bullets || []), ''] })}
                      className="text-xs text-[#E1601C] font-medium"
                    >
                      + Add Bullet
                    </button>
                  </div>
                  {(activeSection.bullets || []).map((b, idx) => (
                    <div key={idx} className="flex gap-2">
                      <input
                        type="text"
                        value={b}
                        onChange={(e) => {
                          const next = [...(activeSection.bullets || [])];
                          next[idx] = e.target.value;
                          updateActiveSection({ bullets: next });
                        }}
                        className="flex-1 px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-sm"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateActiveSection({
                            bullets: (activeSection.bullets || []).filter((_, i) => i !== idx),
                          })
                        }
                        className="p-2 text-[#6B7080] hover:text-[#E1601C]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Section Image */}
              {(activeSection.image !== undefined ||
                activeSection.type === 'text-image' ||
                activeSection.type === 'about-snapshot') && (
                <ImageUploadField
                  label="Section Image"
                  value={activeSection.image || { url: '', alt: '' }}
                  onChange={(img) => updateActiveSection({ image: img })}
                  folder="sections"
                />
              )}

              {/* Rich HTML (Privacy / Terms / Custom) */}
              {activeSection.type === 'rich-text' && (
                <RichTextEditor
                  label="Page Rich Content"
                  value={activeSection.richHtml || ''}
                  onChange={(richHtml) => updateActiveSection({ richHtml })}
                />
              )}

              {/* Buttons */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium uppercase tracking-[0.1em] text-[#6B7080]">
                    Action Buttons
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      updateActiveSection({
                        buttons: [...(activeSection.buttons || []), { label: 'Learn More', link: '/contact', variant: 'primary' }],
                      })
                    }
                    className="text-xs text-[#E1601C] font-medium"
                  >
                    + Add Button
                  </button>
                </div>
                {(activeSection.buttons || []).map((btn, idx) => (
                  <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                    <input
                      type="text"
                      value={btn.label}
                      placeholder="Label"
                      onChange={(e) => {
                        const next = [...(activeSection.buttons || [])];
                        next[idx] = { ...btn, label: e.target.value };
                        updateActiveSection({ buttons: next });
                      }}
                      className="sm:col-span-4 px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-xs"
                    />
                    <input
                      type="text"
                      value={btn.link}
                      placeholder="/contact or tel:..."
                      onChange={(e) => {
                        const next = [...(activeSection.buttons || [])];
                        next[idx] = { ...btn, link: e.target.value };
                        updateActiveSection({ buttons: next });
                      }}
                      className="sm:col-span-4 px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-xs"
                    />
                    <select
                      value={btn.variant || 'primary'}
                      onChange={(e) => {
                        const next = [...(activeSection.buttons || [])];
                        next[idx] = { ...btn, variant: e.target.value as 'primary' | 'secondary' | 'outline-white' };
                        updateActiveSection({ buttons: next });
                      }}
                      className="sm:col-span-3 px-2 py-2 border border-[#1A2545]/20 rounded-[3px] text-xs bg-white"
                    >
                      <option value="primary">Primary Orange</option>
                      <option value="secondary">Navy Outline</option>
                      <option value="outline-white">White Outline</option>
                    </select>
                    <button
                      type="button"
                      onClick={() =>
                        updateActiveSection({
                          buttons: (activeSection.buttons || []).filter((_, i) => i !== idx),
                        })
                      }
                      className="sm:col-span-1 p-2 text-[#6B7080] hover:text-[#E1601C]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Cards Editor for card-based sections */}
              {(activeSection.cards !== undefined ||
                activeSection.type === 'what-we-do' ||
                activeSection.type === 'cards-grid' ||
                activeSection.type === 'why-aitm') && (
                <div className="space-y-3 pt-2 border-t border-[#1A2545]/10">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-medium uppercase tracking-[0.1em] text-[#6B7080]">
                      Section Cards ({activeSection.cards?.length || 0})
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        updateActiveSection({
                          cards: [
                            ...(activeSection.cards || []),
                            { id: generateId('crd'), title: 'New Card', description: 'Description', metric: '' },
                          ],
                        })
                      }
                      className="text-xs text-[#E1601C] font-medium"
                    >
                      + Add Card
                    </button>
                  </div>
                  {(activeSection.cards || []).map((crd, idx) => (
                    <div key={crd.id} className="bg-[#F8F7F5] border border-[#1A2545]/10 p-3.5 rounded-[3px] space-y-2">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input
                          type="text"
                          value={crd.title}
                          placeholder="Title"
                          onChange={(e) => {
                            const next = [...(activeSection.cards || [])];
                            next[idx] = { ...crd, title: e.target.value };
                            updateActiveSection({ cards: next });
                          }}
                          className="px-2.5 py-1.5 bg-white border border-[#1A2545]/20 rounded-[2px] text-xs"
                        />
                        <input
                          type="text"
                          value={crd.metric || ''}
                          placeholder="Metric / Index (e.g. 01 or 500+)"
                          onChange={(e) => {
                            const next = [...(activeSection.cards || [])];
                            next[idx] = { ...crd, metric: e.target.value };
                            updateActiveSection({ cards: next });
                          }}
                          className="px-2.5 py-1.5 bg-white border border-[#1A2545]/20 rounded-[2px] text-xs"
                        />
                        <input
                          type="text"
                          value={crd.link || ''}
                          placeholder="Link (optional)"
                          onChange={(e) => {
                            const next = [...(activeSection.cards || [])];
                            next[idx] = { ...crd, link: e.target.value };
                            updateActiveSection({ cards: next });
                          }}
                          className="px-2.5 py-1.5 bg-white border border-[#1A2545]/20 rounded-[2px] text-xs"
                        />
                      </div>
                      <div className="flex gap-2">
                        <textarea
                          rows={2}
                          value={crd.description}
                          onChange={(e) => {
                            const next = [...(activeSection.cards || [])];
                            next[idx] = { ...crd, description: e.target.value };
                            updateActiveSection({ cards: next });
                          }}
                          className="flex-1 px-2.5 py-1.5 bg-white border border-[#1A2545]/20 rounded-[2px] text-xs"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateActiveSection({
                              cards: (activeSection.cards || []).filter((c) => c.id !== crd.id),
                            })
                          }
                          className="p-2 text-[#6B7080] hover:text-[#E1601C]"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <p className="text-sm text-[#6B7080]">Select a section on the left to edit.</p>
          )}
        </div>
      </div>

      {/* Live Preview Modal */}
      {previewSection && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[150] bg-[#111B36]/85 flex items-center justify-center p-4"
          onClick={() => setPreviewSection(null)}
        >
          <div
            className="bg-white w-full max-w-6xl max-h-[90vh] overflow-y-auto rounded-[4px] shadow-2xl border border-[#1A2545]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-20 bg-[#1A2545] text-white px-5 py-3 flex items-center justify-between">
              <span className="font-label text-[10px] tracking-[0.22em] text-[#E1601C]">
                LIVE SECTION PREVIEW · {previewSection.type}
              </span>
              <button
                type="button"
                onClick={() => setPreviewSection(null)}
                className="w-8 h-8 rounded-[2px] border border-white/20 flex items-center justify-center text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <SectionRenderer section={previewSection} isPreview />
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTargetId)}
        title="DELETE SECTION"
        message="Remove this section from the page? You can immediately undo the last deletion from the top bar."
        onCancel={() => setDeleteTargetId(null)}
        onConfirm={() => {
          if (deleteTargetId) {
            updatePageSections(
              (secs) => secs.filter((s) => s.id !== deleteTargetId),
              `Deleted section on ${page.name}`,
              true
            );
          }
          setDeleteTargetId(null);
        }}
      />
    </div>
  );
};
