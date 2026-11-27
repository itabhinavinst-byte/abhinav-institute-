import React, { useState, useRef } from 'react';
import {
  Upload,
  Trash2,
  Eye,
  EyeOff,
  CheckSquare,
  Square,
  FolderPlus,
  Plus,
  GripVertical,
} from 'lucide-react';
import { useContent } from '../store/contentStore';
import { ConfirmModal } from './AdminInputs';
import { generateId } from '../utils/crypto';
import type { GalleryItem } from '../types/content';

export const AdminGalleryManager: React.FC = () => {
  const { content, updateContent, uploadAsset, showToast } = useContent();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [draggingOver, setDraggingOver] = useState(false);
  const [uploads, setUploads] = useState<{ name: string; progress: number }[]>([]);
  const [batchCategory, setBatchCategory] = useState('Training');
  const [batchAlbumId, setBatchAlbumId] = useState(content.galleryAlbums[0]?.id || '');
  const [batchEventName, setBatchEventName] = useState('');
  const [batchDate, setBatchDate] = useState('');
  const [filterCat, setFilterCat] = useState('All');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [moveCategoryTarget, setMoveCategoryTarget] = useState('Training');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newAlbumTitle, setNewAlbumTitle] = useState('');
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);

  const categories = content.galleryCategories.filter((c) => c !== 'All');

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (files.length === 0) return;

    setUploads(files.map((f) => ({ name: f.name, progress: 5 })));
    const added: GalleryItem[] = [];

    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      try {
        const { url } = await uploadAsset(f, 'gallery', (pct) => {
          setUploads((prev) => prev.map((u, idx) => (idx === i ? { ...u, progress: pct } : u)));
        });
        added.push({
          id: generateId('gal'),
          url,
          alt: f.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '),
          caption: '',
          category: batchCategory,
          albumId: batchAlbumId || undefined,
          eventName: batchEventName,
          date: batchDate,
          visible: true,
        });
      } catch {
        showToast(`Failed to upload ${f.name}`, 'error');
      }
    }

    if (added.length > 0) {
      await updateContent(
        (prev) => ({
          ...prev,
          gallery: [...added, ...prev.gallery],
        }),
        { actionLabel: `Uploaded ${added.length} gallery image(s)`, section: 'Gallery' }
      );
    }
    window.setTimeout(() => setUploads([]), 1200);
  };

  const filtered = content.gallery.filter((g) =>
    filterCat === 'All' ? true : g.category.toLowerCase() === filterCat.toLowerCase()
  );

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleBulkMove = () => {
    if (selectedIds.length === 0) return;
    updateContent(
      (prev) => ({
        ...prev,
        gallery: prev.gallery.map((g) =>
          selectedIds.includes(g.id) ? { ...g, category: moveCategoryTarget } : g
        ),
      }),
      { actionLabel: `Moved ${selectedIds.length} photos to ${moveCategoryTarget}`, section: 'Gallery' }
    );
    setSelectedIds([]);
  };

  const handleBulkDelete = () => {
    updateContent(
      (prev) => ({
        ...prev,
        gallery: prev.gallery.filter((g) => !selectedIds.includes(g.id)),
      }),
      {
        actionLabel: `Deleted ${selectedIds.length} gallery photo(s)`,
        section: 'Gallery',
        recordUndo: true,
      }
    );
    setSelectedIds([]);
    setConfirmBulkDelete(false);
  };

  const editingItem = content.gallery.find((g) => g.id === editingId) || null;

  return (
    <div className="space-y-6">
      {/* Multi-Image Drag & Drop Upload Zone */}
      <div className="bg-white border border-[#1A2545]/12 p-6 rounded-[3px] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-2xl font-bold text-[#1A2545]">
              MULTI-IMAGE UPLOAD (AUTO WEBP · MAX 1920PX)
            </h3>
            <p className="text-xs text-[#6B7080]">
              Set default batch metadata below, then drag and drop multiple photographs.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-[11px] uppercase tracking-[0.1em] text-[#6B7080] mb-1">
              Batch Category
            </label>
            <select
              value={batchCategory}
              onChange={(e) => setBatchCategory(e.target.value)}
              className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-xs bg-white"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.1em] text-[#6B7080] mb-1">
              Batch Album
            </label>
            <select
              value={batchAlbumId}
              onChange={(e) => setBatchAlbumId(e.target.value)}
              className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-xs bg-white"
            >
              <option value="">No Album</option>
              {content.galleryAlbums.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.1em] text-[#6B7080] mb-1">
              Batch Event Name
            </label>
            <input
              type="text"
              value={batchEventName}
              onChange={(e) => setBatchEventName(e.target.value)}
              placeholder="e.g. NAPS Awareness Drive"
              className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.1em] text-[#6B7080] mb-1">
              Batch Date
            </label>
            <input
              type="date"
              value={batchDate}
              onChange={(e) => setBatchDate(e.target.value)}
              className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-xs"
            />
          </div>
        </div>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDraggingOver(true);
          }}
          onDragLeave={() => setDraggingOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDraggingOver(false);
            handleFiles(e.dataTransfer.files);
          }}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-[3px] p-8 text-center cursor-pointer transition-colors ${
            draggingOver
              ? 'border-[#E1601C] bg-[#E1601C]/5'
              : 'border-[#1A2545]/25 bg-[#F8F7F5] hover:border-[#E1601C]'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => handleFiles(e.target.files)}
            className="hidden"
          />
          <Upload className="w-8 h-8 text-[#E1601C] mx-auto mb-2" />
          <p className="font-display text-xl font-bold text-[#1A2545]">
            DROP IMAGES HERE OR CLICK TO BROWSE
          </p>
          <p className="text-xs text-[#6B7080] mt-1">
            Automatically resized (max 1920px) and compressed to WebP before saving.
          </p>
        </div>

        {uploads.length > 0 && (
          <div className="space-y-2">
            {uploads.map((u, idx) => (
              <div key={idx} className="bg-[#F8F7F5] p-2.5 rounded-[2px] border border-[#1A2545]/10">
                <div className="flex justify-between text-xs mb-1">
                  <span className="truncate">{u.name}</span>
                  <span className="tabular-nums font-medium text-[#E1601C]">{u.progress}%</span>
                </div>
                <div className="w-full h-1.5 bg-[#1A2545]/10">
                  <div className="h-full bg-[#E1601C] transition-all" style={{ width: `${u.progress}%` }} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Categories & Albums Quick Managers */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-[#1A2545]/12 p-5 rounded-[3px] space-y-3">
          <h4 className="font-display text-lg font-bold text-[#1A2545]">GALLERY CATEGORIES</h4>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <span
                key={cat}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#F8F7F5] border border-[#1A2545]/15 text-xs rounded-[2px]"
              >
                <span>{cat}</span>
                <button
                  type="button"
                  aria-label={`Remove ${cat}`}
                  onClick={() =>
                    updateContent(
                      (prev) => ({
                        ...prev,
                        galleryCategories: prev.galleryCategories.filter((c) => c !== cat),
                      }),
                      { actionLabel: `Removed category ${cat}`, section: 'Gallery' }
                    )
                  }
                  className="text-[#6B7080] hover:text-[#E1601C]"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder="New category name..."
              className="flex-1 px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-xs"
            />
            <button
              type="button"
              onClick={() => {
                const trimmed = newCategoryName.trim();
                if (!trimmed || content.galleryCategories.includes(trimmed)) return;
                updateContent(
                  (prev) => ({ ...prev, galleryCategories: [...prev.galleryCategories, trimmed] }),
                  { actionLabel: `Added gallery category ${trimmed}`, section: 'Gallery' }
                );
                setNewCategoryName('');
              }}
              className="inline-flex items-center gap-1 px-3.5 py-2 bg-[#1A2545] text-white text-xs uppercase rounded-[3px]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>
        </div>

        <div className="bg-white border border-[#1A2545]/12 p-5 rounded-[3px] space-y-3">
          <h4 className="font-display text-lg font-bold text-[#1A2545]">ALBUMS ({content.galleryAlbums.length})</h4>
          <div className="space-y-1.5 max-h-24 overflow-y-auto">
            {content.galleryAlbums.map((a) => (
              <div key={a.id} className="flex items-center justify-between text-xs bg-[#F8F7F5] px-3 py-1.5 rounded-[2px]">
                <span className="font-medium text-[#1A2545]">{a.title}</span>
                <button
                  type="button"
                  onClick={() =>
                    updateContent(
                      (prev) => ({
                        ...prev,
                        galleryAlbums: prev.galleryAlbums.filter((x) => x.id !== a.id),
                      }),
                      { actionLabel: `Deleted album ${a.title}`, section: 'Gallery', recordUndo: true }
                    )
                  }
                  className="text-[#6B7080] hover:text-[#E1601C]"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={newAlbumTitle}
              onChange={(e) => setNewAlbumTitle(e.target.value)}
              placeholder="New album title..."
              className="flex-1 px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-xs"
            />
            <button
              type="button"
              onClick={() => {
                const title = newAlbumTitle.trim();
                if (!title) return;
                updateContent(
                  (prev) => ({
                    ...prev,
                    galleryAlbums: [
                      ...prev.galleryAlbums,
                      {
                        id: generateId('alb'),
                        title,
                        description: '',
                        coverImage: { url: '', alt: title },
                        visible: true,
                      },
                    ],
                  }),
                  { actionLabel: `Created album ${title}`, section: 'Gallery' }
                );
                setNewAlbumTitle('');
              }}
              className="inline-flex items-center gap-1 px-3.5 py-2 bg-[#1A2545] text-white text-xs uppercase rounded-[3px]"
            >
              <FolderPlus className="w-3.5 h-3.5" />
              <span>Create</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filter & Bulk Action Toolbar */}
      <div className="bg-white border border-[#1A2545]/12 p-4 rounded-[3px] flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {content.galleryCategories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCat(cat)}
              className={`px-3 py-1.5 text-xs uppercase tracking-[0.1em] rounded-[3px] border ${
                filterCat === cat
                  ? 'bg-[#1A2545] text-white border-[#1A2545]'
                  : 'bg-[#F8F7F5] text-[#1A2545] border-[#1A2545]/12'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {selectedIds.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 bg-[#F8F7F5] px-3 py-2 rounded-[3px] border border-[#E1601C]/40">
            <span className="text-xs font-medium text-[#1A2545]">{selectedIds.length} selected</span>
            <select
              value={moveCategoryTarget}
              onChange={(e) => setMoveCategoryTarget(e.target.value)}
              className="px-2 py-1 text-xs bg-white border border-[#1A2545]/20 rounded-[2px]"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleBulkMove}
              className="px-2.5 py-1 bg-[#1A2545] text-white text-xs rounded-[2px]"
            >
              Move
            </button>
            <button
              type="button"
              onClick={() => setConfirmBulkDelete(true)}
              className="px-2.5 py-1 bg-[#E1601C] text-white text-xs rounded-[2px]"
            >
              Delete
            </button>
          </div>
        )}
      </div>

      {/* Per-Image Metadata Editor Drawer/Panel */}
      {editingItem && (
        <div className="bg-white border-2 border-[#E1601C] p-5 rounded-[3px] grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
          <div className="md:col-span-3">
            <img
              src={editingItem.url}
              alt={editingItem.alt}
              referrerPolicy="no-referrer"
              className="w-full aspect-[4/3] object-cover rounded-[2px] border border-[#1A2545]/12"
            />
          </div>
          <div className="md:col-span-9 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] uppercase text-[#6B7080] mb-1">Caption</label>
              <input
                type="text"
                value={editingItem.caption}
                onChange={(e) =>
                  updateContent(
                    (prev) => ({
                      ...prev,
                      gallery: prev.gallery.map((g) =>
                        g.id === editingItem.id ? { ...g, caption: e.target.value } : g
                      ),
                    }),
                    { silent: true }
                  )
                }
                placeholder="Add caption..."
                className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase text-[#6B7080] mb-1">Alt Text *</label>
              <input
                type="text"
                value={editingItem.alt}
                onChange={(e) =>
                  updateContent(
                    (prev) => ({
                      ...prev,
                      gallery: prev.gallery.map((g) =>
                        g.id === editingItem.id ? { ...g, alt: e.target.value } : g
                      ),
                    }),
                    { silent: true }
                  )
                }
                className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase text-[#6B7080] mb-1">Category</label>
              <select
                value={editingItem.category}
                onChange={(e) =>
                  updateContent(
                    (prev) => ({
                      ...prev,
                      gallery: prev.gallery.map((g) =>
                        g.id === editingItem.id ? { ...g, category: e.target.value } : g
                      ),
                    }),
                    { silent: true }
                  )
                }
                className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-xs bg-white"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] uppercase text-[#6B7080] mb-1">Event Name</label>
              <input
                type="text"
                value={editingItem.eventName || ''}
                onChange={(e) =>
                  updateContent(
                    (prev) => ({
                      ...prev,
                      gallery: prev.gallery.map((g) =>
                        g.id === editingItem.id ? { ...g, eventName: e.target.value } : g
                      ),
                    }),
                    { silent: true }
                  )
                }
                className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase text-[#6B7080] mb-1">Date</label>
              <input
                type="date"
                value={editingItem.date || ''}
                onChange={(e) =>
                  updateContent(
                    (prev) => ({
                      ...prev,
                      gallery: prev.gallery.map((g) =>
                        g.id === editingItem.id ? { ...g, date: e.target.value } : g
                      ),
                    }),
                    { silent: true }
                  )
                }
                className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-xs"
              />
            </div>
            <div className="flex items-end justify-end">
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="px-4 py-2 bg-[#1A2545] text-white text-xs uppercase tracking-[0.12em] rounded-[3px]"
              >
                Done Editing
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Draggable Photo Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {filtered.map((item, idx) => {
          const checked = selectedIds.includes(item.id);
          return (
            <div
              key={item.id}
              draggable
              onDragStart={() => setDragIndex(idx)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragIndex === null || dragIndex === idx) return;
                const draggedItem = filtered[dragIndex];
                const targetItem = filtered[idx];
                updateContent(
                  (prev) => {
                    const arr = [...prev.gallery];
                    const fromGlobal = arr.findIndex((g) => g.id === draggedItem.id);
                    const toGlobal = arr.findIndex((g) => g.id === targetItem.id);
                    if (fromGlobal < 0 || toGlobal < 0) return prev;
                    const [moved] = arr.splice(fromGlobal, 1);
                    arr.splice(toGlobal, 0, moved);
                    return { ...prev, gallery: arr };
                  },
                  { actionLabel: 'Reordered gallery photos', section: 'Gallery' }
                );
                setDragIndex(null);
              }}
              className={`bg-white border rounded-[3px] overflow-hidden flex flex-col ${
                checked ? 'border-[#E1601C] ring-1 ring-[#E1601C]' : 'border-[#1A2545]/12'
              }`}
            >
              <div className="relative aspect-[4/3] bg-[#F8F7F5]">
                <img
                  src={item.url}
                  alt={item.alt}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => toggleSelect(item.id)}
                  aria-label="Select image"
                  className="absolute top-2 left-2 w-7 h-7 bg-white/95 rounded-[2px] flex items-center justify-center text-[#1A2545]"
                >
                  {checked ? <CheckSquare className="w-4 h-4 text-[#E1601C]" /> : <Square className="w-4 h-4" />}
                </button>
                <span className="absolute top-2 right-2 bg-[#111B36]/85 text-white text-[9px] font-label px-1.5 py-0.5 rounded-[2px]">
                  {item.category}
                </span>
              </div>
              <div className="p-2.5 flex items-center justify-between gap-1 text-xs">
                <button
                  type="button"
                  onClick={() => setEditingId(item.id)}
                  className="text-left truncate flex-1 font-medium text-[#1A2545] hover:text-[#E1601C]"
                >
                  {item.caption || 'Edit caption...'}
                </button>
                <GripVertical className="w-3.5 h-3.5 text-[#6B7080] cursor-grab shrink-0" />
                <button
                  type="button"
                  title={item.visible ? 'Hide' : 'Show'}
                  onClick={() =>
                    updateContent(
                      (prev) => ({
                        ...prev,
                        gallery: prev.gallery.map((g) =>
                          g.id === item.id ? { ...g, visible: !g.visible } : g
                        ),
                      }),
                      { silent: true }
                    )
                  }
                  className="text-[#6B7080] hover:text-[#1A2545]"
                >
                  {item.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5 text-[#E1601C]" />}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <ConfirmModal
        open={confirmBulkDelete}
        title="DELETE SELECTED PHOTOS"
        message={`Delete ${selectedIds.length} selected photograph(s) from the gallery?`}
        onCancel={() => setConfirmBulkDelete(false)}
        onConfirm={handleBulkDelete}
      />
    </div>
  );
};
