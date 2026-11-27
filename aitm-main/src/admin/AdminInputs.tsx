import React, { useRef, useState } from 'react';
import {
  Upload,
  Trash2,
  Bold,
  Heading3,
  List,
  Link as LinkIcon,
  Image as ImageIcon,
  Eye,
  Code,
  AlertTriangle,
} from 'lucide-react';
import { useContent } from '../store/contentStore';
import type { ImageField } from '../types/content';

export const ImageUploadField: React.FC<{
  label: string;
  value: ImageField;
  onChange: (next: ImageField) => void;
  folder?: string;
  helperText?: string;
}> = ({ label, value, onChange, folder = 'images', helperText }) => {
  const { uploadAsset, showToast } = useContent();
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [progress, setProgress] = useState<number | null>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProgress(10);
    try {
      const { url } = await uploadAsset(file, folder, (pct) => setProgress(pct));
      onChange({
        url,
        alt: value.alt || file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '),
      });
      showToast('Image uploaded', 'success');
    } catch {
      showToast('Image upload failed', 'error');
    } finally {
      setProgress(null);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2.5 bg-[#F8F7F5] border border-[#1A2545]/12 p-4 rounded-[3px]">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium uppercase tracking-[0.12em] text-[#1A2545]">{label}</span>
        {value.url && (
          <button
            type="button"
            onClick={() => onChange({ url: '', alt: value.alt })}
            className="text-xs text-[#E1601C] hover:underline inline-flex items-center gap-1"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Remove</span>
          </button>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-start">
        <div className="w-32 h-24 bg-white border border-[#1A2545]/12 rounded-[2px] overflow-hidden shrink-0 flex items-center justify-center relative">
          {value.url ? (
            <img
              src={value.url}
              alt={value.alt || label}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="font-label text-[9px] text-[#6B7080] text-center px-2">NO IMAGE</span>
          )}
          {progress !== null && (
            <div className="absolute inset-0 bg-[#111B36]/80 flex flex-col items-center justify-center p-2">
              <span className="text-[10px] text-white font-medium tabular-nums">{progress}%</span>
              <div className="w-full h-1 bg-white/20 mt-1">
                <div className="h-full bg-[#E1601C]" style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}
        </div>

        <div className="flex-1 w-full space-y-2.5">
          <div className="flex flex-wrap gap-2">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handleFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#1A2545] hover:bg-[#111B36] text-white text-xs font-medium uppercase tracking-[0.1em] rounded-[3px]"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{value.url ? 'Replace Image' : 'Upload Image'}</span>
            </button>
            <input
              type="url"
              value={value.url}
              onChange={(e) => onChange({ ...value, url: e.target.value })}
              placeholder="Or paste image URL..."
              className="flex-1 min-w-[180px] px-3 py-2 bg-white border border-[#1A2545]/20 rounded-[3px] text-xs"
            />
          </div>

          <div>
            <label className="block text-[11px] text-[#6B7080] mb-1">
              Alt Text (Required for accessibility & SEO) *
            </label>
            <input
              type="text"
              required
              value={value.alt}
              onChange={(e) => onChange({ ...value, alt: e.target.value })}
              placeholder="Describe the photograph clearly..."
              className="w-full px-3 py-2 bg-white border border-[#1A2545]/20 rounded-[3px] text-xs"
            />
          </div>
          {helperText && <p className="text-[11px] text-[#6B7080]">{helperText}</p>}
        </div>
      </div>
    </div>
  );
};

export const RichTextEditor: React.FC<{
  label: string;
  value: string;
  onChange: (html: string) => void;
}> = ({ label, value, onChange }) => {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const { uploadAsset, showToast } = useContent();
  const imgInputRef = useRef<HTMLInputElement | null>(null);
  const [preview, setPreview] = useState(false);

  const insertSnippet = (before: string, after = '', placeholder = 'text') => {
    const el = textareaRef.current;
    if (!el) {
      onChange(`${value}${before}${placeholder}${after}`);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end) || placeholder;
    const next = `${value.slice(0, start)}${before}${selected}${after}${value.slice(end)}`;
    onChange(next);
  };

  const handleInlineImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { url } = await uploadAsset(file, 'inline');
      insertSnippet(`<p><img src="${url}" alt="${file.name}" class="my-4 max-w-full rounded-[3px]" /></p>`, '', '');
      showToast('Inline image inserted', 'success');
    } catch {
      showToast('Failed to upload inline image', 'error');
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-xs font-medium uppercase tracking-[0.12em] text-[#1A2545]">{label}</label>
        <button
          type="button"
          onClick={() => setPreview((p) => !p)}
          className="inline-flex items-center gap-1 text-xs text-[#E1601C] font-medium"
        >
          {preview ? <Code className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          <span>{preview ? 'Edit HTML' : 'Preview'}</span>
        </button>
      </div>

      <div className="border border-[#1A2545]/20 rounded-[3px] overflow-hidden bg-white">
        <div className="flex flex-wrap items-center gap-1 px-2.5 py-2 bg-[#F8F7F5] border-b border-[#1A2545]/12">
          <button
            type="button"
            onClick={() => insertSnippet('<h3>', '</h3>', 'Section Heading')}
            title="Heading"
            className="p-1.5 hover:bg-white rounded-[2px] text-[#1A2545]"
          >
            <Heading3 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => insertSnippet('<strong>', '</strong>', 'Bold text')}
            title="Bold"
            className="p-1.5 hover:bg-white rounded-[2px] text-[#1A2545]"
          >
            <Bold className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => insertSnippet('<ul>\n  <li>', '</li>\n</ul>', 'List item')}
            title="Bullet List"
            className="p-1.5 hover:bg-white rounded-[2px] text-[#1A2545]"
          >
            <List className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => insertSnippet('<a href="https://">', '</a>', 'Link text')}
            title="Link"
            className="p-1.5 hover:bg-white rounded-[2px] text-[#1A2545]"
          >
            <LinkIcon className="w-4 h-4" />
          </button>
          <input ref={imgInputRef} type="file" accept="image/*" onChange={handleInlineImage} className="hidden" />
          <button
            type="button"
            onClick={() => imgInputRef.current?.click()}
            title="Insert Inline Image"
            className="p-1.5 hover:bg-white rounded-[2px] text-[#1A2545]"
          >
            <ImageIcon className="w-4 h-4" />
          </button>
        </div>

        {preview ? (
          <div
            className="p-4 min-h-[160px] aitm-prose text-sm"
            dangerouslySetInnerHTML={{ __html: value || '<p>No content yet.</p>' }}
          />
        ) : (
          <textarea
            ref={textareaRef}
            rows={6}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-full p-3 text-sm font-mono text-[#1C1C1A] focus:outline-none"
          />
        )}
      </div>
    </div>
  );
};

export const ConfirmModal: React.FC<{
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}> = ({ open, title, message, confirmLabel = 'Delete', onConfirm, onCancel }) => {
  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[160] bg-[#111B36]/80 flex items-center justify-center p-4"
      onClick={onCancel}
    >
      <div
        className="bg-white max-w-md w-full rounded-[3px] border border-[#1A2545]/20 p-6 space-y-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-6 h-6 text-[#E1601C] shrink-0 mt-0.5" />
          <div>
            <h3 className="font-display text-2xl font-bold text-[#1A2545]">{title}</h3>
            <p className="text-sm text-[#6B7080] mt-1">{message}</p>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 border border-[#1A2545]/25 text-[#1A2545] text-xs font-medium uppercase tracking-[0.12em] rounded-[3px]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 bg-[#E1601C] hover:bg-[#C95214] text-white text-xs font-medium uppercase tracking-[0.12em] rounded-[3px]"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
