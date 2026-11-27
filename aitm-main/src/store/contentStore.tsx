import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';
import { ref as storageRef, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { getFirebaseServices, isFirebaseConfigured } from '../firebaseConfig';
import { DEFAULT_SEED_CONTENT } from './seedData';
import type { SiteContent, EnquiryItem } from '../types/content';
import { compressImageToWebP, fileToDataUrl, generateId } from '../utils/crypto';

const STORAGE_KEY = 'aitm_cms_content_v1';
const DRAFT_KEY = 'aitm_cms_draft_v1';
const FIRESTORE_COLLECTION = 'aitm_cms';
const FIRESTORE_DOC_ID = 'site_content';

function mergeWithSeed(raw: Partial<SiteContent> | null | undefined): SiteContent {
  if (!raw || typeof raw !== 'object') return structuredClone(DEFAULT_SEED_CONTENT);
  return {
    ...structuredClone(DEFAULT_SEED_CONTENT),
    ...raw,
    settings: {
      ...DEFAULT_SEED_CONTENT.settings,
      ...(raw.settings || {}),
    },
    pages: {
      ...DEFAULT_SEED_CONTENT.pages,
      ...(raw.pages || {}),
    },
  };
}

function loadFromLocalStorage(): SiteContent {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_SEED_CONTENT));
      return structuredClone(DEFAULT_SEED_CONTENT);
    }
    return mergeWithSeed(JSON.parse(saved));
  } catch {
    return structuredClone(DEFAULT_SEED_CONTENT);
  }
}

function saveToLocalStorage(content: SiteContent): { ok: boolean; error?: string } {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(content));
    return { ok: true };
  } catch (err) {
    console.error('LocalStorage quota exceeded:', err);
    return {
      ok: false,
      error: 'Browser storage limit reached. Connect Firebase Storage for large image libraries.',
    };
  }
}

export interface ContentStoreContextValue {
  content: SiteContent;
  loading: boolean;
  storageMode: 'firebase' | 'localStorage';
  lastSavedAt: string | null;
  undoStack: { label: string; snapshot: SiteContent } | null;
  toast: { id: number; message: string; type: 'success' | 'error' | 'info' } | null;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  updateContent: (
    updater: (prev: SiteContent) => SiteContent,
    options?: { actionLabel?: string; section?: string; recordUndo?: boolean; silent?: boolean }
  ) => Promise<void>;
  saveDraft: (draft: SiteContent) => void;
  publishContent: (next: SiteContent, actionLabel?: string, section?: string) => Promise<boolean>;
  undoLastDelete: () => Promise<void>;
  submitEnquiry: (enquiry: Omit<EnquiryItem, 'id' | 'createdAt' | 'read'>) => Promise<EnquiryItem>;
  uploadAsset: (
    file: File,
    folder?: string,
    onProgress?: (pct: number) => void
  ) => Promise<{ url: string; sizeLabel: string }>;
  resetToDefaults: () => Promise<void>;
  importJsonContent: (json: SiteContent) => Promise<void>;
}

const ContentStoreContext = createContext<ContentStoreContextValue | null>(null);

export const ContentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [content, setContent] = useState<SiteContent>(() => loadFromLocalStorage());
  const [loading, setLoading] = useState<boolean>(isFirebaseConfigured());
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [undoStack, setUndoStack] = useState<{ label: string; snapshot: SiteContent } | null>(null);
  const [toast, setToast] = useState<{ id: number; message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const storageMode: 'firebase' | 'localStorage' = isFirebaseConfigured() ? 'firebase' : 'localStorage';

  const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'success') => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), message, type });
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3500);
  }, []);

  // Firestore real-time subscription or localStorage cross-tab listener
  useEffect(() => {
    const services = getFirebaseServices();
    if (services) {
      const docRef = doc(services.db, FIRESTORE_COLLECTION, FIRESTORE_DOC_ID);
      let unsub: (() => void) | undefined;

      (async () => {
        try {
          const snap = await getDoc(docRef);
          if (!snap.exists()) {
            await setDoc(docRef, DEFAULT_SEED_CONTENT);
          }
          unsub = onSnapshot(
            docRef,
            (snapshot) => {
              if (snapshot.exists()) {
                const merged = mergeWithSeed(snapshot.data() as Partial<SiteContent>);
                setContent(merged);
                saveToLocalStorage(merged);
              }
              setLoading(false);
            },
            (err) => {
              console.warn('Firestore snapshot error, using local fallback:', err);
              setLoading(false);
            }
          );
        } catch (err) {
          console.warn('Firestore initial fetch failed, using local fallback:', err);
          setLoading(false);
        }
      })();

      return () => {
        if (unsub) unsub();
      };
    }

    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          setContent(mergeWithSeed(JSON.parse(e.newValue)));
        } catch {
          // ignore malformed external event
        }
      }
    };
    window.addEventListener('storage', onStorage);
    setLoading(false);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const persist = useCallback(async (next: SiteContent): Promise<{ ok: boolean; error?: string }> => {
    const stamped: SiteContent = {
      ...next,
      updatedAt: new Date().toISOString(),
    };
    setContent(stamped);
    const localRes = saveToLocalStorage(stamped);
    setLastSavedAt(stamped.updatedAt);

    const services = getFirebaseServices();
    if (services) {
      try {
        const docRef = doc(services.db, FIRESTORE_COLLECTION, FIRESTORE_DOC_ID);
        await setDoc(docRef, stamped);
        return { ok: true };
      } catch (err) {
        console.error('Firestore write failed:', err);
        return { ok: false, error: 'Failed to sync to Firestore. Saved locally.' };
      }
    }
    return localRes;
  }, []);

  const saveDraft = useCallback((draft: SiteContent) => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch {
      // ignore quota error on draft
    }
  }, []);

  const publishContent = useCallback(
    async (next: SiteContent, actionLabel = 'Published content changes', section = 'CMS'): Promise<boolean> => {
      const withLog: SiteContent = {
        ...next,
        activityLog: [
          {
            id: generateId('act'),
            action: actionLabel,
            timestamp: new Date().toISOString(),
            section,
          },
          ...(next.activityLog || []).slice(0, 49),
        ],
      };
      const res = await persist(withLog);
      if (res.ok) {
        try {
          localStorage.removeItem(DRAFT_KEY);
        } catch {
          // ignore
        }
        showToast('Published', 'success');
        return true;
      }
      showToast(res.error || 'Could not save changes', 'error');
      return false;
    },
    [persist, showToast]
  );

  const updateContent = useCallback(
    async (
      updater: (prev: SiteContent) => SiteContent,
      options?: { actionLabel?: string; section?: string; recordUndo?: boolean; silent?: boolean }
    ) => {
      const prevSnapshot = structuredClone(content);
      const updated = updater(structuredClone(content));
      if (options?.recordUndo) {
        setUndoStack({
          label: options.actionLabel || 'Deleted item',
          snapshot: prevSnapshot,
        });
      }
      const withLog: SiteContent = options?.actionLabel
        ? {
            ...updated,
            activityLog: [
              {
                id: generateId('act'),
                action: options.actionLabel,
                timestamp: new Date().toISOString(),
                section: options.section || 'Admin',
              },
              ...(updated.activityLog || []).slice(0, 49),
            ],
          }
        : updated;

      const res = await persist(withLog);
      if (!options?.silent) {
        if (res.ok) {
          showToast('Saved', 'success');
        } else {
          showToast(res.error || 'Save failed', 'error');
        }
      }
    },
    [content, persist, showToast]
  );

  const undoLastDelete = useCallback(async () => {
    if (!undoStack) return;
    const target = undoStack.snapshot;
    setUndoStack(null);
    await persist(target);
    showToast('Restored deleted item', 'info');
  }, [undoStack, persist, showToast]);

  const submitEnquiry = useCallback(
    async (enquiryInput: Omit<EnquiryItem, 'id' | 'createdAt' | 'read'>): Promise<EnquiryItem> => {
      const item: EnquiryItem = {
        ...enquiryInput,
        id: generateId('enq'),
        createdAt: new Date().toISOString(),
        read: false,
      };
      await updateContent(
        (prev) => ({
          ...prev,
          enquiries: [item, ...(prev.enquiries || [])],
        }),
        {
          actionLabel: `New enquiry from ${item.full_name} (${item.enquiry_type})`,
          section: 'Enquiries',
          silent: true,
        }
      );
      return item;
    },
    [updateContent]
  );

  const uploadAsset = useCallback(
    async (
      file: File,
      folder = 'uploads',
      onProgress?: (pct: number) => void
    ): Promise<{ url: string; sizeLabel: string }> => {
      const isImage = file.type.startsWith('image/');
      let uploadBlob: Blob = file;
      let fallbackDataUrl = '';

      if (isImage) {
        onProgress?.(20);
        // Smaller max size in localStorage mode so multiple images fit comfortably
        const maxDim = isFirebaseConfigured() ? 1920 : 1280;
        const quality = isFirebaseConfigured() ? 0.84 : 0.72;
        const compressed = await compressImageToWebP(file, maxDim, quality);
        uploadBlob = compressed.blob;
        fallbackDataUrl = compressed.dataUrl;
        onProgress?.(55);
      } else {
        onProgress?.(25);
        fallbackDataUrl = await fileToDataUrl(file);
        onProgress?.(55);
      }

      const bytes = uploadBlob.size;
      const sizeLabel =
        bytes > 1024 * 1024
          ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
          : `${Math.max(1, Math.round(bytes / 1024))} KB`;

      const services = getFirebaseServices();
      if (services) {
        const ext = isImage ? 'webp' : file.name.split('.').pop() || 'bin';
        const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
        const fileRef = storageRef(services.storage, `aitm/${folder}/${safeName}`);
        const url = await new Promise<string>((resolve, reject) => {
          const task = uploadBytesResumable(fileRef, uploadBlob);
          task.on(
            'state_changed',
            (snap) => {
              const pct = 55 + Math.round((snap.bytesTransferred / snap.totalBytes) * 45);
              onProgress?.(pct);
            },
            reject,
            async () => {
              const dl = await getDownloadURL(task.snapshot.ref);
              resolve(dl);
            }
          );
        });
        onProgress?.(100);
        return { url, sizeLabel };
      }

      onProgress?.(100);
      return { url: fallbackDataUrl, sizeLabel };
    },
    []
  );

  const resetToDefaults = useCallback(async () => {
    const fresh = structuredClone(DEFAULT_SEED_CONTENT);
    await persist(fresh);
    setUndoStack(null);
    showToast('Reset to institutional defaults', 'info');
  }, [persist, showToast]);

  const importJsonContent = useCallback(
    async (json: SiteContent) => {
      const merged = mergeWithSeed(json);
      await persist(merged);
      showToast('Backup imported and published', 'success');
    },
    [persist, showToast]
  );

  return (
    <ContentStoreContext.Provider
      value={{
        content,
        loading,
        storageMode,
        lastSavedAt,
        undoStack,
        toast,
        showToast,
        updateContent,
        saveDraft,
        publishContent,
        undoLastDelete,
        submitEnquiry,
        uploadAsset,
        resetToDefaults,
        importJsonContent,
      }}
    >
      {children}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-[120] px-5 py-3 rounded-[3px] text-sm font-medium tracking-wide shadow-lg border flex items-center gap-3 ${
            toast.type === 'error'
              ? 'bg-[#111B36] text-white border-[#E1601C]'
              : toast.type === 'info'
              ? 'bg-[#1A2545] text-white border-white/20'
              : 'bg-[#1A2545] text-white border-[#E1601C]'
          }`}
        >
          <span className="w-2 h-2 bg-[#E1601C] inline-block shrink-0" />
          <span>{toast.message}</span>
        </div>
      )}
    </ContentStoreContext.Provider>
  );
};

export function useContent(): ContentStoreContextValue {
  const ctx = useContext(ContentStoreContext);
  if (!ctx) throw new Error('useContent must be used inside ContentProvider');
  return ctx;
}
