import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  Eye,
  EyeOff,
  ChevronUp,
  ChevronDown,
  AlertTriangle,
  Newspaper,
  BookOpen,
} from 'lucide-react';
import { useContent } from '../store/contentStore';
import { ImageUploadField, RichTextEditor, ConfirmModal } from './AdminInputs';
import { generateId, slugify } from '../utils/crypto';
import type { NewsItem, NewsCategory, ProgramItem } from '../types/content';

const NEWS_CATEGORIES: NewsCategory[] = [
  'News',
  'New Program',
  'Batch Open',
  'Event',
  'Job Fair',
  'Workshop',
  'Achievement',
];

export const AdminNewsManager: React.FC = () => {
  const { content, updateContent } = useContent();
  const [selectedId, setSelectedId] = useState<string | null>(content.news[0]?.id || null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const selected = content.news.find((n) => n.id === selectedId) || null;

  const updateItem = (id: string, patch: Partial<NewsItem>) => {
    updateContent(
      (prev) => ({
        ...prev,
        news: prev.news.map((n) => (n.id === id ? { ...n, ...patch } : n)),
      }),
      { silent: true }
    );
  };

  const addNew = () => {
    const item: NewsItem = {
      id: generateId('news'),
      title: 'New Announcement',
      slug: slugify(`new-announcement-${Date.now().toString(36)}`),
      category: 'New Program',
      date: new Date().toISOString().slice(0, 10),
      location: '',
      summary: 'Concise announcement summary.',
      content: '<p>Full announcement details here.</p>',
      coverImage: { url: '', alt: 'Announcement photo' },
      extraImages: [],
      showInTicker: true,
      featuredOnHome: true,
      expiryDate: '',
      published: true,
      needsUpdate: false,
      metaHighlights: [],
    };
    updateContent((prev) => ({ ...prev, news: [item, ...prev.news] }), {
      actionLabel: 'Created new news/program announcement',
      section: 'News',
    });
    setSelectedId(item.id);
  };

  const moveItem = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= content.news.length) return;
    updateContent(
      (prev) => {
        const arr = [...prev.news];
        const [m] = arr.splice(idx, 1);
        arr.splice(nextIdx, 0, m);
        return { ...prev, news: arr };
      },
      { actionLabel: 'Reordered news items', section: 'News' }
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-xl font-bold text-[#1A2545] flex items-center gap-2">
            <Newspaper className="w-5 h-5 text-[#E1601C]" />
            <span>NEWS & EVENTS ({content.news.length})</span>
          </h3>
          <button
            type="button"
            onClick={addNew}
            className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#E1601C] text-white text-xs uppercase tracking-[0.1em] rounded-[3px]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </div>

        <div className="space-y-2">
          {content.news.map((item, idx) => {
            const active = item.id === selectedId;
            return (
              <div
                key={item.id}
                onClick={() => setSelectedId(item.id)}
                className={`p-3.5 rounded-[3px] border cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#1A2545] text-white border-[#1A2545]'
                    : 'bg-white text-[#1A2545] border-[#1A2545]/12 hover:border-[#E1601C]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-[10px] font-label tracking-[0.18em]">
                      <span className="text-[#E1601C]">{item.category}</span>
                      <span>·</span>
                      <span className="opacity-70">{item.date}</span>
                    </div>
                    <p className="text-sm font-medium truncate mt-0.5">{item.title}</p>
                    <div className="flex flex-wrap gap-2 mt-1 text-[10px] opacity-75">
                      <span>{item.published ? 'Published' : 'Draft'}</span>
                      {item.showInTicker && <span>· Ticker</span>}
                      {item.featuredOnHome && <span>· Home</span>}
                      {item.needsUpdate && (
                        <span className="text-[#E1601C] inline-flex items-center gap-0.5 font-semibold">
                          <AlertTriangle className="w-3 h-3" /> Needs update
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                    <button type="button" onClick={() => moveItem(idx, -1)} className="p-1 opacity-70 hover:opacity-100">
                      <ChevronUp className="w-3.5 h-3.5" />
                    </button>
                    <button type="button" onClick={() => moveItem(idx, 1)} className="p-1 opacity-70 hover:opacity-100">
                      <ChevronDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => updateItem(item.id, { published: !item.published })}
                      className="p-1 opacity-70 hover:opacity-100"
                    >
                      {item.published ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5 text-[#E1601C]" />}
                    </button>
                    <button type="button" onClick={() => setDeleteId(item.id)} className="p-1 opacity-70 hover:text-[#E1601C]">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="lg:col-span-8 bg-white border border-[#1A2545]/12 p-6 rounded-[3px] space-y-5">
        {selected ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#1A2545]/10">
              <h3 className="font-display text-2xl font-bold text-[#1A2545]">{selected.title}</h3>
              {selected.needsUpdate && (
                <button
                  type="button"
                  onClick={() => updateItem(selected.id, { needsUpdate: false })}
                  className="text-xs px-3 py-1.5 bg-[#F8F7F5] border border-[#E1601C] text-[#1A2545] rounded-[3px]"
                >
                  Clear "Needs Update" Flag
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase text-[#6B7080] mb-1">Title</label>
                <input
                  type="text"
                  value={selected.title}
                  onChange={(e) =>
                    updateItem(selected.id, {
                      title: e.target.value,
                      slug: slugify(e.target.value) || selected.slug,
                    })
                  }
                  className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs uppercase text-[#6B7080] mb-1">URL Slug</label>
                <input
                  type="text"
                  value={selected.slug}
                  onChange={(e) => updateItem(selected.id, { slug: slugify(e.target.value) })}
                  className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs uppercase text-[#6B7080] mb-1">Category</label>
                <select
                  value={selected.category}
                  onChange={(e) => updateItem(selected.id, { category: e.target.value as NewsCategory })}
                  className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-sm bg-white"
                >
                  {NEWS_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs uppercase text-[#6B7080] mb-1">Date</label>
                <input
                  type="date"
                  value={selected.date}
                  onChange={(e) => updateItem(selected.id, { date: e.target.value })}
                  className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs uppercase text-[#6B7080] mb-1">Location (Optional)</label>
                <input
                  type="text"
                  value={selected.location || ''}
                  onChange={(e) => updateItem(selected.id, { location: e.target.value })}
                  className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs uppercase text-[#6B7080] mb-1">Ticker Expiry Date (Optional)</label>
                <input
                  type="date"
                  value={selected.expiryDate || ''}
                  onChange={(e) => updateItem(selected.id, { expiryDate: e.target.value })}
                  className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-sm"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-6 py-2">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-[#1A2545] cursor-pointer">
                <input
                  type="checkbox"
                  checked={selected.published}
                  onChange={(e) => updateItem(selected.id, { published: e.target.checked })}
                  className="accent-[#E1601C]"
                />
                <span>Published</span>
              </label>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-[#1A2545] cursor-pointer">
                <input
                  type="checkbox"
                  checked={selected.showInTicker}
                  onChange={(e) => updateItem(selected.id, { showInTicker: e.target.checked })}
                  className="accent-[#E1601C]"
                />
                <span>Show in Top News Ticker</span>
              </label>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-[#1A2545] cursor-pointer">
                <input
                  type="checkbox"
                  checked={selected.featuredOnHome}
                  onChange={(e) => updateItem(selected.id, { featuredOnHome: e.target.checked })}
                  className="accent-[#E1601C]"
                />
                <span>Featured on Home Page</span>
              </label>
            </div>

            <div>
              <label className="block text-xs uppercase text-[#6B7080] mb-1">Short Summary</label>
              <textarea
                rows={2}
                value={selected.summary}
                onChange={(e) => updateItem(selected.id, { summary: e.target.value })}
                className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-sm"
              />
            </div>

            <ImageUploadField
              label="Cover Image"
              value={selected.coverImage}
              onChange={(coverImage) => updateItem(selected.id, { coverImage })}
              folder="news"
            />

            <RichTextEditor
              label="Full Article / Event Content"
              value={selected.content}
              onChange={(contentHtml) => updateItem(selected.id, { content: contentHtml })}
            />
          </>
        ) : (
          <p className="text-sm text-[#6B7080]">Select or add a news/program announcement.</p>
        )}
      </div>

      <ConfirmModal
        open={Boolean(deleteId)}
        title="DELETE ANNOUNCEMENT"
        message="Delete this news or event entry?"
        onCancel={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) {
            updateContent((prev) => ({ ...prev, news: prev.news.filter((n) => n.id !== deleteId) }), {
              actionLabel: 'Deleted news announcement',
              section: 'News',
              recordUndo: true,
            });
          }
          setDeleteId(null);
        }}
      />
    </div>
  );
};

export const AdminProgramsManager: React.FC = () => {
  const { content, updateContent } = useContent();
  const [selectedId, setSelectedId] = useState<string | null>(content.programs[0]?.id || null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const selected = content.programs.find((p) => p.id === selectedId) || null;

  const updateProgram = (id: string, patch: Partial<ProgramItem>) => {
    updateContent(
      (prev) => ({
        ...prev,
        programs: prev.programs.map((p) => (p.id === id ? { ...p, ...patch } : p)),
      }),
      { silent: true }
    );
  };

  const addNew = () => {
    const item: ProgramItem = {
      id: generateId('prg'),
      name: 'New Skilling Program',
      slug: slugify(`new-program-${Date.now().toString(36)}`),
      sector: 'Multi-Sector',
      duration: '3 Months',
      eligibility: '10th / 12th Pass',
      certification: 'NSDC Recognized',
      feeStipend: 'Government Sponsored',
      linkedScheme: 'Skill India',
      summary: 'Brief program summary.',
      description: '<p>Full program description and curriculum overview.</p>',
      coverImage: { url: '', alt: 'Program photo' },
      galleryImages: [],
      modules: ['Module 1: Core Trade Foundations'],
      outcomes: ['Industry-recognized certification'],
      visible: true,
    };
    updateContent((prev) => ({ ...prev, programs: [...prev.programs, item] }), {
      actionLabel: 'Added new skill program',
      section: 'Programs',
    });
    setSelectedId(item.id);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-xl font-bold text-[#1A2545] flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#E1601C]" />
            <span>PROGRAMS ({content.programs.length})</span>
          </h3>
          <button
            type="button"
            onClick={addNew}
            className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#E1601C] text-white text-xs uppercase rounded-[3px]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </div>

        <div className="space-y-2">
          {content.programs.map((prog, idx) => {
            const active = prog.id === selectedId;
            return (
              <div
                key={prog.id}
                onClick={() => setSelectedId(prog.id)}
                className={`p-3.5 rounded-[3px] border cursor-pointer flex items-center justify-between gap-2 ${
                  active
                    ? 'bg-[#1A2545] text-white border-[#1A2545]'
                    : 'bg-white text-[#1A2545] border-[#1A2545]/12 hover:border-[#E1601C]'
                }`}
              >
                <div className="min-w-0">
                  <span className="text-[10px] font-label tracking-[0.18em] text-[#E1601C] block">
                    {prog.sector}
                  </span>
                  <span className="text-sm font-medium truncate block">{prog.name}</span>
                </div>
                <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    onClick={() => {
                      if (idx === 0) return;
                      updateContent((prev) => {
                        const arr = [...prev.programs];
                        const [m] = arr.splice(idx, 1);
                        arr.splice(idx - 1, 0, m);
                        return { ...prev, programs: arr };
                      });
                    }}
                    className="p-1 opacity-70 hover:opacity-100"
                  >
                    <ChevronUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => updateProgram(prog.id, { visible: !prog.visible })}
                    className="p-1 opacity-70 hover:opacity-100"
                  >
                    {prog.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5 text-[#E1601C]" />}
                  </button>
                  <button type="button" onClick={() => setDeleteId(prog.id)} className="p-1 opacity-70 hover:text-[#E1601C]">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="lg:col-span-8 bg-white border border-[#1A2545]/12 p-6 rounded-[3px] space-y-5">
        {selected ? (
          <>
            <h3 className="font-display text-2xl font-bold text-[#1A2545] border-b border-[#1A2545]/10 pb-3">
              {selected.name}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase text-[#6B7080] mb-1">Program Name</label>
                <input
                  type="text"
                  value={selected.name}
                  onChange={(e) =>
                    updateProgram(selected.id, { name: e.target.value, slug: slugify(e.target.value) || selected.slug })
                  }
                  className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs uppercase text-[#6B7080] mb-1">Sector</label>
                <input
                  type="text"
                  value={selected.sector}
                  onChange={(e) => updateProgram(selected.id, { sector: e.target.value })}
                  className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs uppercase text-[#6B7080] mb-1">Duration</label>
                <input
                  type="text"
                  value={selected.duration}
                  onChange={(e) => updateProgram(selected.id, { duration: e.target.value })}
                  className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs uppercase text-[#6B7080] mb-1">Eligibility</label>
                <input
                  type="text"
                  value={selected.eligibility}
                  onChange={(e) => updateProgram(selected.id, { eligibility: e.target.value })}
                  className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs uppercase text-[#6B7080] mb-1">Certification</label>
                <input
                  type="text"
                  value={selected.certification}
                  onChange={(e) => updateProgram(selected.id, { certification: e.target.value })}
                  className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs uppercase text-[#6B7080] mb-1">Fee / Stipend</label>
                <input
                  type="text"
                  value={selected.feeStipend}
                  onChange={(e) => updateProgram(selected.id, { feeStipend: e.target.value })}
                  className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase text-[#6B7080] mb-1">Short Summary</label>
              <textarea
                rows={2}
                value={selected.summary}
                onChange={(e) => updateProgram(selected.id, { summary: e.target.value })}
                className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-sm"
              />
            </div>

            <ImageUploadField
              label="Cover Image"
              value={selected.coverImage}
              onChange={(coverImage) => updateProgram(selected.id, { coverImage })}
              folder="programs"
            />

            <RichTextEditor
              label="Full Program Description"
              value={selected.description}
              onChange={(description) => updateProgram(selected.id, { description })}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase text-[#6B7080] mb-1">Modules (one per line)</label>
                <textarea
                  rows={4}
                  value={selected.modules.join('\n')}
                  onChange={(e) =>
                    updateProgram(selected.id, {
                      modules: e.target.value.split('\n').filter((l) => l.trim().length > 0),
                    })
                  }
                  className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-xs"
                />
              </div>
              <div>
                <label className="block text-xs uppercase text-[#6B7080] mb-1">Outcomes (one per line)</label>
                <textarea
                  rows={4}
                  value={selected.outcomes.join('\n')}
                  onChange={(e) =>
                    updateProgram(selected.id, {
                      outcomes: e.target.value.split('\n').filter((l) => l.trim().length > 0),
                    })
                  }
                  className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-xs"
                />
              </div>
            </div>
          </>
        ) : (
          <p className="text-sm text-[#6B7080]">Select a program to edit.</p>
        )}
      </div>

      <ConfirmModal
        open={Boolean(deleteId)}
        title="DELETE PROGRAM"
        message="Delete this skill development program?"
        onCancel={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) {
            updateContent((prev) => ({ ...prev, programs: prev.programs.filter((p) => p.id !== deleteId) }), {
              actionLabel: 'Deleted skill program',
              section: 'Programs',
              recordUndo: true,
            });
          }
          setDeleteId(null);
        }}
      />
    </div>
  );
};
