import React, { useEffect } from 'react';
import { X, Download, ExternalLink, FileText } from 'lucide-react';
import type { DocumentItem } from '../types/content';

export const DocumentModal: React.FC<{
  document: DocumentItem | null;
  onClose: () => void;
}> = ({ document: docItem, onClose }) => {
  useEffect(() => {
    if (!docItem) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [docItem, onClose]);

  if (!docItem) return null;

  const isImage = docItem.fileType === 'JPEG' || docItem.fileType === 'PNG';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={docItem.title}
      className="fixed inset-0 z-[130] bg-[#111B36]/85 flex items-center justify-center p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-5xl h-[86vh] rounded-[4px] overflow-hidden flex flex-col shadow-2xl border border-[#1A2545]/20"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#1A2545] text-white px-5 py-4 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="font-label text-[10px] tracking-[0.22em] text-[#E1601C]">
              {docItem.category} · {docItem.fileType} · {docItem.fileSize}
            </div>
            <h3 className="font-display text-xl font-bold text-white truncate mt-0.5">
              {docItem.title}
            </h3>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={docItem.url}
              download
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#E1601C] hover:bg-[#C95214] text-white text-xs font-medium uppercase tracking-[0.12em] rounded-[3px] min-h-[40px]"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Download</span>
            </a>
            <a
              href={docItem.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open in new tab"
              className="inline-flex items-center justify-center w-10 h-10 border border-white/25 hover:border-[#E1601C] text-white rounded-[3px]"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close document preview"
              className="inline-flex items-center justify-center w-10 h-10 border border-white/25 hover:border-[#E1601C] text-white rounded-[3px]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 bg-[#F8F7F5] relative overflow-auto flex items-center justify-center p-4">
          {isImage ? (
            <img
              src={docItem.url}
              alt={docItem.title}
              referrerPolicy="no-referrer"
              className="max-w-full max-h-full object-contain shadow-sm bg-white"
            />
          ) : docItem.url ? (
            <iframe
              title={docItem.title}
              src={docItem.url}
              className="w-full h-full bg-white border border-[#1A2545]/10"
            />
          ) : (
            <div className="text-center p-8 space-y-3">
              <FileText className="w-10 h-10 text-[#1A2545] mx-auto" />
              <p className="text-sm text-[#6B7080]">No document URL uploaded yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
