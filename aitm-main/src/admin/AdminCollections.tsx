import React, { useState, useRef } from 'react';
import { Plus, Trash2, Eye, EyeOff, Upload, FileText, Building2 } from 'lucide-react';
import { useContent } from '../store/contentStore';
import { ImageUploadField, ConfirmModal } from './AdminInputs';
import { generateId, slugify } from '../utils/crypto';
import type { PartnerType } from '../types/content';

/* ---------------- PARTNERS & LOGOS ---------------- */
export const AdminPartnersManager: React.FC = () => {
  const { content, updateContent } = useContent();
  const [filter, setFilter] = useState<'All' | PartnerType>('All');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const list = content.partners.filter((p) => (filter === 'All' ? true : p.type === filter));

  const addPartner = () => {
    updateContent(
      (prev) => ({
        ...prev,
        partners: [
          {
            id: generateId('pt'),
            name: 'New Partner',
            logo: { url: '', alt: 'Partner Logo' },
            website: '',
            type: filter === 'All' ? 'Industry' : filter,
            visible: true,
          },
          ...prev.partners,
        ],
      }),
      { actionLabel: 'Added partner logo entry', section: 'Partners' }
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-[#1A2545]/12 p-4 rounded-[3px]">
        <div className="flex flex-wrap gap-2">
          {(['All', 'Industry', 'Government', 'Certification', 'CSR'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setFilter(t)}
              className={`px-3 py-1.5 text-xs uppercase tracking-[0.12em] rounded-[3px] border ${
                filter === t
                  ? 'bg-[#1A2545] text-white border-[#1A2545]'
                  : 'bg-[#F8F7F5] text-[#1A2545] border-[#1A2545]/12'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={addPartner}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#E1601C] text-white text-xs uppercase tracking-[0.12em] rounded-[3px]"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Partner</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {list.map((p) => (
          <div key={p.id} className="bg-white border border-[#1A2545]/12 p-5 rounded-[3px] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <input
                type="text"
                value={p.name}
                onChange={(e) =>
                  updateContent(
                    (prev) => ({
                      ...prev,
                      partners: prev.partners.map((x) => (x.id === p.id ? { ...x, name: e.target.value } : x)),
                    }),
                    { silent: true }
                  )
                }
                className="font-display text-xl font-bold text-[#1A2545] border-b border-transparent focus:border-[#E1601C] focus:outline-none flex-1"
              />
              <select
                value={p.type}
                onChange={(e) =>
                  updateContent(
                    (prev) => ({
                      ...prev,
                      partners: prev.partners.map((x) =>
                        x.id === p.id ? { ...x, type: e.target.value as PartnerType } : x
                      ),
                    }),
                    { silent: true }
                  )
                }
                className="px-2 py-1 text-xs border border-[#1A2545]/20 rounded-[2px] bg-[#F8F7F5]"
              >
                <option value="Industry">Industry</option>
                <option value="Government">Government</option>
                <option value="Certification">Certification</option>
                <option value="CSR">CSR</option>
              </select>
              <button
                type="button"
                onClick={() =>
                  updateContent((prev) => ({
                    ...prev,
                    partners: prev.partners.map((x) => (x.id === p.id ? { ...x, visible: !x.visible } : x)),
                  }))
                }
                className="p-1.5 text-[#6B7080]"
              >
                {p.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4 text-[#E1601C]" />}
              </button>
              <button type="button" onClick={() => setDeleteId(p.id)} className="p-1.5 text-[#6B7080] hover:text-[#E1601C]">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            <ImageUploadField
              label="Partner Logo"
              value={p.logo}
              onChange={(logo) =>
                updateContent(
                  (prev) => ({
                    ...prev,
                    partners: prev.partners.map((x) => (x.id === p.id ? { ...x, logo } : x)),
                  }),
                  { silent: true }
                )
              }
              folder="partners"
            />
            <input
              type="url"
              value={p.website}
              onChange={(e) =>
                updateContent(
                  (prev) => ({
                    ...prev,
                    partners: prev.partners.map((x) => (x.id === p.id ? { ...x, website: e.target.value } : x)),
                  }),
                  { silent: true }
                )
              }
              placeholder="Website URL (optional)"
              className="w-full px-3 py-1.5 text-xs border border-[#1A2545]/20 rounded-[3px]"
            />
          </div>
        ))}
      </div>

      <ConfirmModal
        open={Boolean(deleteId)}
        title="DELETE PARTNER"
        message="Remove this partner logo from the site?"
        onCancel={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) {
            updateContent((prev) => ({ ...prev, partners: prev.partners.filter((p) => p.id !== deleteId) }), {
              actionLabel: 'Deleted partner logo',
              section: 'Partners',
              recordUndo: true,
            });
          }
          setDeleteId(null);
        }}
      />
    </div>
  );
};

/* ---------------- DOCUMENTS & CERTIFICATES ---------------- */
export const AdminDocumentsManager: React.FC = () => {
  const { content, updateContent, uploadAsset, showToast } = useContent();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const fileRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const addDoc = () => {
    updateContent(
      (prev) => ({
        ...prev,
        documents: [
          ...prev.documents,
          {
            id: generateId('doc'),
            title: 'New Institutional Document',
            category: 'Institutional',
            fileType: 'PDF',
            fileSize: '0 KB',
            description: '',
            url: '',
            visible: true,
          },
        ],
      }),
      { actionLabel: 'Added document record', section: 'Documents' }
    );
  };

  const handleFileUpload = async (docId: string, file?: File) => {
    if (!file) return;
    try {
      const { url, sizeLabel } = await uploadAsset(file, 'documents');
      const isJpeg = file.type.includes('jpeg') || file.type.includes('jpg');
      const isPng = file.type.includes('png');
      updateContent(
        (prev) => ({
          ...prev,
          documents: prev.documents.map((d) =>
            d.id === docId
              ? {
                  ...d,
                  url,
                  fileSize: sizeLabel,
                  fileType: isJpeg ? 'JPEG' : isPng ? 'PNG' : 'PDF',
                }
              : d
          ),
        }),
        { actionLabel: `Uploaded file for document`, section: 'Documents' }
      );
      showToast('Document uploaded', 'success');
    } catch {
      showToast('Document upload failed', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between bg-white border border-[#1A2545]/12 p-4 rounded-[3px]">
        <h3 className="font-display text-2xl font-bold text-[#1A2545] flex items-center gap-2">
          <FileText className="w-5 h-5 text-[#E1601C]" />
          <span>DOCUMENTS & CERTIFICATES ({content.documents.length})</span>
        </h3>
        <button
          type="button"
          onClick={addDoc}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#E1601C] text-white text-xs uppercase rounded-[3px]"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Document</span>
        </button>
      </div>

      <div className="space-y-4">
        {content.documents.map((d) => (
          <div key={d.id} className="bg-white border border-[#1A2545]/12 p-5 rounded-[3px] space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
              <input
                type="text"
                value={d.title}
                onChange={(e) =>
                  updateContent(
                    (prev) => ({
                      ...prev,
                      documents: prev.documents.map((x) => (x.id === d.id ? { ...x, title: e.target.value } : x)),
                    }),
                    { silent: true }
                  )
                }
                className="sm:col-span-5 px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-sm font-medium"
              />
              <input
                type="text"
                value={d.category}
                placeholder="Category"
                onChange={(e) =>
                  updateContent(
                    (prev) => ({
                      ...prev,
                      documents: prev.documents.map((x) => (x.id === d.id ? { ...x, category: e.target.value } : x)),
                    }),
                    { silent: true }
                  )
                }
                className="sm:col-span-3 px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-xs"
              />
              <input
                type="text"
                value={d.fileSize}
                placeholder="Size"
                onChange={(e) =>
                  updateContent(
                    (prev) => ({
                      ...prev,
                      documents: prev.documents.map((x) => (x.id === d.id ? { ...x, fileSize: e.target.value } : x)),
                    }),
                    { silent: true }
                  )
                }
                className="sm:col-span-2 px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-xs"
              />
              <div className="sm:col-span-2 flex justify-end gap-1">
                <button
                  type="button"
                  onClick={() =>
                    updateContent((prev) => ({
                      ...prev,
                      documents: prev.documents.map((x) => (x.id === d.id ? { ...x, visible: !x.visible } : x)),
                    }))
                  }
                  className="p-2 text-[#6B7080]"
                >
                  {d.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4 text-[#E1601C]" />}
                </button>
                <button type="button" onClick={() => setDeleteId(d.id)} className="p-2 text-[#6B7080] hover:text-[#E1601C]">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 items-center">
              <input
                ref={(el) => {
                  fileRefs.current[d.id] = el;
                }}
                type="file"
                accept=".pdf,image/*"
                onChange={(e) => handleFileUpload(d.id, e.target.files?.[0])}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileRefs.current[d.id]?.click()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#1A2545] text-white text-xs uppercase rounded-[3px]"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload PDF / Image</span>
              </button>
              <input
                type="url"
                value={d.url}
                placeholder="Document URL..."
                onChange={(e) =>
                  updateContent(
                    (prev) => ({
                      ...prev,
                      documents: prev.documents.map((x) => (x.id === d.id ? { ...x, url: e.target.value } : x)),
                    }),
                    { silent: true }
                  )
                }
                className="flex-1 min-w-[220px] px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-xs"
              />
            </div>

            <input
              type="text"
              value={d.description}
              placeholder="Short description..."
              onChange={(e) =>
                updateContent(
                  (prev) => ({
                    ...prev,
                    documents: prev.documents.map((x) => (x.id === d.id ? { ...x, description: e.target.value } : x)),
                  }),
                  { silent: true }
                )
              }
              className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-xs"
            />
          </div>
        ))}
      </div>

      <ConfirmModal
        open={Boolean(deleteId)}
        title="DELETE DOCUMENT"
        message="Remove this downloadable document?"
        onCancel={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) {
            updateContent((prev) => ({ ...prev, documents: prev.documents.filter((x) => x.id !== deleteId) }), {
              actionLabel: 'Deleted document',
              section: 'Documents',
              recordUndo: true,
            });
          }
          setDeleteId(null);
        }}
      />
    </div>
  );
};

/* ---------------- OFFICES ---------------- */
export const AdminOfficesManager: React.FC = () => {
  const { content, updateContent } = useContent();
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const addOffice = () => {
    updateContent(
      (prev) => ({
        ...prev,
        offices: [
          ...prev.offices,
          {
            id: generateId('off'),
            name: 'New Regional Branch',
            isHeadOffice: false,
            address: '',
            phones: [prev.settings.phone],
            emails: [prev.settings.email],
            hours: prev.settings.hours,
            gpsUrl: '',
            mapEmbedUrl: '',
            visible: true,
          },
        ],
      }),
      { actionLabel: 'Added office location', section: 'Offices' }
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between bg-white border border-[#1A2545]/12 p-4 rounded-[3px]">
        <h3 className="font-display text-2xl font-bold text-[#1A2545] flex items-center gap-2">
          <Building2 className="w-5 h-5 text-[#E1601C]" />
          <span>OFFICES & BRANCHES ({content.offices.length})</span>
        </h3>
        <button
          type="button"
          onClick={addOffice}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#E1601C] text-white text-xs uppercase rounded-[3px]"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Branch</span>
        </button>
      </div>

      <div className="space-y-4">
        {content.offices.map((off) => (
          <div key={off.id} className="bg-white border border-[#1A2545]/12 p-5 rounded-[3px] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <input
                type="text"
                value={off.name}
                onChange={(e) =>
                  updateContent(
                    (prev) => ({
                      ...prev,
                      offices: prev.offices.map((x) => (x.id === off.id ? { ...x, name: e.target.value } : x)),
                    }),
                    { silent: true }
                  )
                }
                className="font-display text-2xl font-bold text-[#1A2545] border-b border-[#1A2545]/15 focus:border-[#E1601C] focus:outline-none"
              />
              <div className="flex items-center gap-3">
                <label className="text-xs flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={off.isHeadOffice}
                    onChange={(e) =>
                      updateContent((prev) => ({
                        ...prev,
                        offices: prev.offices.map((x) =>
                          x.id === off.id ? { ...x, isHeadOffice: e.target.checked } : x
                        ),
                      }))
                    }
                    className="accent-[#E1601C]"
                  />
                  <span>Head Office</span>
                </label>
                <button type="button" onClick={() => setDeleteId(off.id)} className="text-[#6B7080] hover:text-[#E1601C]">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <textarea
              rows={2}
              value={off.address}
              placeholder="Full street address..."
              onChange={(e) =>
                updateContent(
                  (prev) => ({
                    ...prev,
                    offices: prev.offices.map((x) => (x.id === off.id ? { ...x, address: e.target.value } : x)),
                  }),
                  { silent: true }
                )
              }
              className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-xs"
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input
                type="url"
                value={off.gpsUrl}
                placeholder="Google Maps Directions Link"
                onChange={(e) =>
                  updateContent(
                    (prev) => ({
                      ...prev,
                      offices: prev.offices.map((x) => (x.id === off.id ? { ...x, gpsUrl: e.target.value } : x)),
                    }),
                    { silent: true }
                  )
                }
                className="px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-xs"
              />
              <input
                type="url"
                value={off.mapEmbedUrl}
                placeholder="Google Maps Embed Iframe URL"
                onChange={(e) =>
                  updateContent(
                    (prev) => ({
                      ...prev,
                      offices: prev.offices.map((x) => (x.id === off.id ? { ...x, mapEmbedUrl: e.target.value } : x)),
                    }),
                    { silent: true }
                  )
                }
                className="px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-xs"
              />
            </div>
          </div>
        ))}
      </div>

      <ConfirmModal
        open={Boolean(deleteId)}
        title="DELETE OFFICE"
        message="Remove this office branch from the Contact page?"
        onCancel={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) {
            updateContent((prev) => ({ ...prev, offices: prev.offices.filter((x) => x.id !== deleteId) }), {
              actionLabel: 'Deleted office location',
              section: 'Offices',
              recordUndo: true,
            });
          }
          setDeleteId(null);
        }}
      />
    </div>
  );
};

/* ---------------- PEOPLE, STATS, TIMELINE, TESTIMONIALS, HERO SLIDES, CSR, FAQS ---------------- */
export const AdminInstitutionalCollections: React.FC = () => {
  const { content, updateContent } = useContent();
  const [subTab, setSubTab] = useState<
    'hero' | 'stats' | 'testimonials' | 'team' | 'timeline' | 'csr' | 'faqs'
  >('hero');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 bg-white border border-[#1A2545]/12 p-4 rounded-[3px]">
        {(
          [
            ['hero', `Hero Slides (${content.heroSlides.length})`],
            ['stats', `Stats (${content.stats.length})`],
            ['testimonials', `Testimonials (${content.testimonials.length})`],
            ['team', `Leadership Team (${content.team.length})`],
            ['timeline', `Timeline (${content.timeline.length})`],
            ['csr', `CSR Projects (${content.csrProjects.length})`],
            ['faqs', `FAQs (${content.faqs.length})`],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setSubTab(id)}
            className={`px-3.5 py-2 text-xs font-medium uppercase tracking-[0.12em] rounded-[3px] border ${
              subTab === id
                ? 'bg-[#1A2545] text-white border-[#1A2545]'
                : 'bg-[#F8F7F5] text-[#1A2545] border-[#1A2545]/12 hover:border-[#E1601C]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* HERO SLIDES */}
      {subTab === 'hero' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                updateContent((prev) => ({
                  ...prev,
                  heroSlides: [
                    ...prev.heroSlides,
                    {
                      id: generateId('hs'),
                      title: 'New Hero Slide',
                      subtitle: 'Subtitle',
                      description: '',
                      ctaLabel: 'Know More',
                      ctaLink: '/apprenticeship',
                      image: { url: '', alt: 'Hero Slide' },
                      visible: true,
                    },
                  ],
                }))
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#E1601C] text-white text-xs uppercase rounded-[3px]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Slide</span>
            </button>
          </div>
          {content.heroSlides.map((sl) => (
            <div key={sl.id} className="bg-white border border-[#1A2545]/12 p-5 rounded-[3px] space-y-3">
              <div className="flex justify-between gap-2">
                <input
                  type="text"
                  value={sl.title}
                  onChange={(e) =>
                    updateContent(
                      (prev) => ({
                        ...prev,
                        heroSlides: prev.heroSlides.map((x) => (x.id === sl.id ? { ...x, title: e.target.value } : x)),
                      }),
                      { silent: true }
                    )
                  }
                  className="font-display text-2xl font-bold text-[#1A2545] flex-1 border-b border-[#1A2545]/15"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateContent((prev) => ({
                      ...prev,
                      heroSlides: prev.heroSlides.filter((x) => x.id !== sl.id),
                    }), { recordUndo: true, actionLabel: 'Deleted hero slide', section: 'Hero' })
                  }
                  className="text-[#6B7080] hover:text-[#E1601C]"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={sl.subtitle}
                  placeholder="Subtitle"
                  onChange={(e) =>
                    updateContent(
                      (prev) => ({
                        ...prev,
                        heroSlides: prev.heroSlides.map((x) => (x.id === sl.id ? { ...x, subtitle: e.target.value } : x)),
                      }),
                      { silent: true }
                    )
                  }
                  className="px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-xs"
                />
                <input
                  type="text"
                  value={sl.ctaLabel}
                  placeholder="Button Label"
                  onChange={(e) =>
                    updateContent(
                      (prev) => ({
                        ...prev,
                        heroSlides: prev.heroSlides.map((x) => (x.id === sl.id ? { ...x, ctaLabel: e.target.value } : x)),
                      }),
                      { silent: true }
                    )
                  }
                  className="px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-xs"
                />
                <input
                  type="text"
                  value={sl.ctaLink}
                  placeholder="/apprenticeship"
                  onChange={(e) =>
                    updateContent(
                      (prev) => ({
                        ...prev,
                        heroSlides: prev.heroSlides.map((x) => (x.id === sl.id ? { ...x, ctaLink: e.target.value } : x)),
                      }),
                      { silent: true }
                    )
                  }
                  className="px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-xs"
                />
              </div>
              <textarea
                rows={2}
                value={sl.description}
                onChange={(e) =>
                  updateContent(
                    (prev) => ({
                      ...prev,
                      heroSlides: prev.heroSlides.map((x) => (x.id === sl.id ? { ...x, description: e.target.value } : x)),
                    }),
                    { silent: true }
                  )
                }
                className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-xs"
              />
              <ImageUploadField
                label="Slide Image"
                value={sl.image}
                onChange={(image) =>
                  updateContent(
                    (prev) => ({
                      ...prev,
                      heroSlides: prev.heroSlides.map((x) => (x.id === sl.id ? { ...x, image } : x)),
                    }),
                    { silent: true }
                  )
                }
                folder="hero"
              />
            </div>
          ))}
        </div>
      )}

      {/* STATS */}
      {subTab === 'stats' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                updateContent((prev) => ({
                  ...prev,
                  stats: [
                    ...prev.stats,
                    { id: generateId('st'), number: 30, suffix: '+', label: 'New Stat', icon: 'Award', visible: true },
                  ],
                }))
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#E1601C] text-white text-xs uppercase rounded-[3px]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Stat</span>
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {content.stats.map((st) => (
              <div key={st.id} className="bg-white border border-[#1A2545]/12 p-4 rounded-[3px] grid grid-cols-12 gap-2 items-center">
                <input
                  type="number"
                  value={st.number}
                  onChange={(e) =>
                    updateContent(
                      (prev) => ({
                        ...prev,
                        stats: prev.stats.map((x) => (x.id === st.id ? { ...x, number: Number(e.target.value) } : x)),
                      }),
                      { silent: true }
                    )
                  }
                  className="col-span-4 px-2.5 py-2 border border-[#1A2545]/20 rounded-[3px] text-sm font-bold"
                />
                <input
                  type="text"
                  value={st.suffix}
                  placeholder="+"
                  onChange={(e) =>
                    updateContent(
                      (prev) => ({
                        ...prev,
                        stats: prev.stats.map((x) => (x.id === st.id ? { ...x, suffix: e.target.value } : x)),
                      }),
                      { silent: true }
                    )
                  }
                  className="col-span-2 px-2.5 py-2 border border-[#1A2545]/20 rounded-[3px] text-sm"
                />
                <input
                  type="text"
                  value={st.label}
                  onChange={(e) =>
                    updateContent(
                      (prev) => ({
                        ...prev,
                        stats: prev.stats.map((x) => (x.id === st.id ? { ...x, label: e.target.value } : x)),
                      }),
                      { silent: true }
                    )
                  }
                  className="col-span-5 px-2.5 py-2 border border-[#1A2545]/20 rounded-[3px] text-xs"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateContent((prev) => ({ ...prev, stats: prev.stats.filter((x) => x.id !== st.id) }), {
                      recordUndo: true,
                      actionLabel: 'Deleted stat',
                      section: 'Stats',
                    })
                  }
                  className="col-span-1 text-[#6B7080] hover:text-[#E1601C]"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TESTIMONIALS */}
      {subTab === 'testimonials' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                updateContent((prev) => ({
                  ...prev,
                  testimonials: [
                    ...prev.testimonials,
                    {
                      id: generateId('test'),
                      name: 'New Contributor',
                      role: 'Designation',
                      company: 'Organization',
                      quote: '',
                      photo: { url: '', alt: 'Portrait' },
                      visible: true,
                    },
                  ],
                }))
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#E1601C] text-white text-xs uppercase rounded-[3px]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Testimonial</span>
            </button>
          </div>
          {content.testimonials.map((t) => (
            <div key={t.id} className="bg-white border border-[#1A2545]/12 p-5 rounded-[3px] space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={t.name}
                  placeholder="Name"
                  onChange={(e) =>
                    updateContent(
                      (prev) => ({
                        ...prev,
                        testimonials: prev.testimonials.map((x) => (x.id === t.id ? { ...x, name: e.target.value } : x)),
                      }),
                      { silent: true }
                    )
                  }
                  className="px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-xs"
                />
                <input
                  type="text"
                  value={t.role}
                  placeholder="Role"
                  onChange={(e) =>
                    updateContent(
                      (prev) => ({
                        ...prev,
                        testimonials: prev.testimonials.map((x) => (x.id === t.id ? { ...x, role: e.target.value } : x)),
                      }),
                      { silent: true }
                    )
                  }
                  className="px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-xs"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={t.company}
                    placeholder="Company"
                    onChange={(e) =>
                      updateContent(
                        (prev) => ({
                          ...prev,
                          testimonials: prev.testimonials.map((x) =>
                            x.id === t.id ? { ...x, company: e.target.value } : x
                          ),
                        }),
                        { silent: true }
                      )
                    }
                    className="flex-1 px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-xs"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateContent((prev) => ({
                        ...prev,
                        testimonials: prev.testimonials.filter((x) => x.id !== t.id),
                      }), { recordUndo: true, actionLabel: 'Deleted testimonial', section: 'Testimonials' })
                    }
                    className="text-[#6B7080] hover:text-[#E1601C]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <textarea
                rows={2}
                value={t.quote}
                placeholder="Quote..."
                onChange={(e) =>
                  updateContent(
                    (prev) => ({
                      ...prev,
                      testimonials: prev.testimonials.map((x) => (x.id === t.id ? { ...x, quote: e.target.value } : x)),
                    }),
                    { silent: true }
                  )
                }
                className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-xs"
              />
              <ImageUploadField
                label="Photo"
                value={t.photo}
                onChange={(photo) =>
                  updateContent(
                    (prev) => ({
                      ...prev,
                      testimonials: prev.testimonials.map((x) => (x.id === t.id ? { ...x, photo } : x)),
                    }),
                    { silent: true }
                  )
                }
                folder="testimonials"
              />
            </div>
          ))}
        </div>
      )}

      {/* LEADERSHIP TEAM */}
      {subTab === 'team' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                updateContent((prev) => ({
                  ...prev,
                  team: [
                    ...prev.team,
                    {
                      id: generateId('tm'),
                      name: 'New Leader',
                      designation: 'Designation',
                      bio: '',
                      photo: { url: '', alt: 'Leader Portrait' },
                      visible: true,
                    },
                  ],
                }))
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#E1601C] text-white text-xs uppercase rounded-[3px]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Team Member</span>
            </button>
          </div>
          {content.team.map((m) => (
            <div key={m.id} className="bg-white border border-[#1A2545]/12 p-5 rounded-[3px] space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={m.name}
                  placeholder="Name"
                  onChange={(e) =>
                    updateContent(
                      (prev) => ({
                        ...prev,
                        team: prev.team.map((x) => (x.id === m.id ? { ...x, name: e.target.value } : x)),
                      }),
                      { silent: true }
                    )
                  }
                  className="px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-sm font-medium"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={m.designation}
                    placeholder="Designation"
                    onChange={(e) =>
                      updateContent(
                        (prev) => ({
                          ...prev,
                          team: prev.team.map((x) => (x.id === m.id ? { ...x, designation: e.target.value } : x)),
                        }),
                        { silent: true }
                      )
                    }
                    className="flex-1 px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-xs"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateContent((prev) => ({ ...prev, team: prev.team.filter((x) => x.id !== m.id) }), {
                        recordUndo: true,
                        actionLabel: 'Deleted team member',
                        section: 'Team',
                      })
                    }
                    className="text-[#6B7080] hover:text-[#E1601C]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <textarea
                rows={2}
                value={m.bio}
                placeholder="Short institutional bio..."
                onChange={(e) =>
                  updateContent(
                    (prev) => ({
                      ...prev,
                      team: prev.team.map((x) => (x.id === m.id ? { ...x, bio: e.target.value } : x)),
                    }),
                    { silent: true }
                  )
                }
                className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-xs"
              />
              <ImageUploadField
                label="Portrait Photo"
                value={m.photo}
                onChange={(photo) =>
                  updateContent(
                    (prev) => ({
                      ...prev,
                      team: prev.team.map((x) => (x.id === m.id ? { ...x, photo } : x)),
                    }),
                    { silent: true }
                  )
                }
                folder="team"
              />
            </div>
          ))}
        </div>
      )}

      {/* TIMELINE */}
      {subTab === 'timeline' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-white border border-[#1A2545]/12 p-4 rounded-[3px]">
            <p className="text-xs text-[#6B7080]">
              Add verified historical milestones across AITM’s 30-year journey. Empty by default until populated.
            </p>
            <button
              type="button"
              onClick={() =>
                updateContent((prev) => ({
                  ...prev,
                  timeline: [
                    ...prev.timeline,
                    {
                      id: generateId('tl'),
                      year: '2026',
                      title: 'Institutional Milestone',
                      description: '',
                      image: { url: '', alt: 'Milestone photo' },
                      visible: true,
                    },
                  ],
                }))
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#E1601C] text-white text-xs uppercase rounded-[3px]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Milestone</span>
            </button>
          </div>
          {content.timeline.map((tl) => (
            <div key={tl.id} className="bg-white border border-[#1A2545]/12 p-5 rounded-[3px] space-y-3">
              <div className="flex gap-3">
                <input
                  type="text"
                  value={tl.year}
                  placeholder="Year"
                  onChange={(e) =>
                    updateContent(
                      (prev) => ({
                        ...prev,
                        timeline: prev.timeline.map((x) => (x.id === tl.id ? { ...x, year: e.target.value } : x)),
                      }),
                      { silent: true }
                    )
                  }
                  className="w-28 px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-sm font-bold"
                />
                <input
                  type="text"
                  value={tl.title}
                  placeholder="Milestone title"
                  onChange={(e) =>
                    updateContent(
                      (prev) => ({
                        ...prev,
                        timeline: prev.timeline.map((x) => (x.id === tl.id ? { ...x, title: e.target.value } : x)),
                      }),
                      { silent: true }
                    )
                  }
                  className="flex-1 px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-sm"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateContent((prev) => ({ ...prev, timeline: prev.timeline.filter((x) => x.id !== tl.id) }), {
                      recordUndo: true,
                      actionLabel: 'Deleted timeline milestone',
                      section: 'Timeline',
                    })
                  }
                  className="text-[#6B7080] hover:text-[#E1601C]"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <textarea
                rows={2}
                value={tl.description}
                placeholder="Milestone details..."
                onChange={(e) =>
                  updateContent(
                    (prev) => ({
                      ...prev,
                      timeline: prev.timeline.map((x) => (x.id === tl.id ? { ...x, description: e.target.value } : x)),
                    }),
                    { silent: true }
                  )
                }
                className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-xs"
              />
            </div>
          ))}
        </div>
      )}

      {/* CSR PROJECTS */}
      {subTab === 'csr' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                updateContent((prev) => ({
                  ...prev,
                  csrProjects: [
                    ...prev.csrProjects,
                    {
                      id: generateId('csr'),
                      slug: slugify(`csr-project-${Date.now().toString(36)}`),
                      title: 'New CSR Initiative',
                      description: '',
                      fullContent: '',
                      location: '',
                      date: '',
                      beneficiaries: '',
                      partnerOrg: '',
                      coverImage: { url: '', alt: 'CSR Project' },
                      galleryImages: [],
                      visible: true,
                    },
                  ],
                }))
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#E1601C] text-white text-xs uppercase rounded-[3px]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add CSR Project</span>
            </button>
          </div>
          {content.csrProjects.map((proj) => (
            <div key={proj.id} className="bg-white border border-[#1A2545]/12 p-5 rounded-[3px] space-y-3">
              <div className="flex justify-between gap-2">
                <input
                  type="text"
                  value={proj.title}
                  onChange={(e) =>
                    updateContent(
                      (prev) => ({
                        ...prev,
                        csrProjects: prev.csrProjects.map((x) =>
                          x.id === proj.id ? { ...x, title: e.target.value, slug: slugify(e.target.value) } : x
                        ),
                      }),
                      { silent: true }
                    )
                  }
                  className="font-display text-2xl font-bold text-[#1A2545] flex-1 border-b border-[#1A2545]/15"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateContent((prev) => ({
                      ...prev,
                      csrProjects: prev.csrProjects.filter((x) => x.id !== proj.id),
                    }), { recordUndo: true, actionLabel: 'Deleted CSR project', section: 'CSR' })
                  }
                  className="text-[#6B7080] hover:text-[#E1601C]"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <input
                  type="text"
                  value={proj.location}
                  placeholder="Location"
                  onChange={(e) =>
                    updateContent(
                      (prev) => ({
                        ...prev,
                        csrProjects: prev.csrProjects.map((x) =>
                          x.id === proj.id ? { ...x, location: e.target.value } : x
                        ),
                      }),
                      { silent: true }
                    )
                  }
                  className="px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-xs"
                />
                <input
                  type="date"
                  value={proj.date}
                  onChange={(e) =>
                    updateContent(
                      (prev) => ({
                        ...prev,
                        csrProjects: prev.csrProjects.map((x) =>
                          x.id === proj.id ? { ...x, date: e.target.value } : x
                        ),
                      }),
                      { silent: true }
                    )
                  }
                  className="px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-xs"
                />
                <input
                  type="text"
                  value={proj.beneficiaries}
                  placeholder="Beneficiaries count"
                  onChange={(e) =>
                    updateContent(
                      (prev) => ({
                        ...prev,
                        csrProjects: prev.csrProjects.map((x) =>
                          x.id === proj.id ? { ...x, beneficiaries: e.target.value } : x
                        ),
                      }),
                      { silent: true }
                    )
                  }
                  className="px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-xs"
                />
                <input
                  type="text"
                  value={proj.partnerOrg}
                  placeholder="Partner organization"
                  onChange={(e) =>
                    updateContent(
                      (prev) => ({
                        ...prev,
                        csrProjects: prev.csrProjects.map((x) =>
                          x.id === proj.id ? { ...x, partnerOrg: e.target.value } : x
                        ),
                      }),
                      { silent: true }
                    )
                  }
                  className="px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-xs"
                />
              </div>
              <textarea
                rows={2}
                value={proj.description}
                onChange={(e) =>
                  updateContent(
                    (prev) => ({
                      ...prev,
                      csrProjects: prev.csrProjects.map((x) =>
                        x.id === proj.id ? { ...x, description: e.target.value } : x
                      ),
                    }),
                    { silent: true }
                  )
                }
                className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-xs"
              />
              <ImageUploadField
                label="Project Cover Photo"
                value={proj.coverImage}
                onChange={(coverImage) =>
                  updateContent(
                    (prev) => ({
                      ...prev,
                      csrProjects: prev.csrProjects.map((x) => (x.id === proj.id ? { ...x, coverImage } : x)),
                    }),
                    { silent: true }
                  )
                }
                folder="csr"
              />
            </div>
          ))}
        </div>
      )}

      {/* FAQS */}
      {subTab === 'faqs' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                updateContent((prev) => ({
                  ...prev,
                  faqs: [
                    ...prev.faqs,
                    { id: generateId('faq'), category: 'General', question: 'New Question', answer: '', visible: true },
                  ],
                }))
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#E1601C] text-white text-xs uppercase rounded-[3px]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add FAQ</span>
            </button>
          </div>
          {content.faqs.map((f) => (
            <div key={f.id} className="bg-white border border-[#1A2545]/12 p-5 rounded-[3px] space-y-2.5">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={f.category}
                  placeholder="Category"
                  onChange={(e) =>
                    updateContent(
                      (prev) => ({
                        ...prev,
                        faqs: prev.faqs.map((x) => (x.id === f.id ? { ...x, category: e.target.value } : x)),
                      }),
                      { silent: true }
                    )
                  }
                  className="w-48 px-3 py-1.5 border border-[#1A2545]/20 rounded-[3px] text-xs"
                />
                <input
                  type="text"
                  value={f.question}
                  placeholder="Question"
                  onChange={(e) =>
                    updateContent(
                      (prev) => ({
                        ...prev,
                        faqs: prev.faqs.map((x) => (x.id === f.id ? { ...x, question: e.target.value } : x)),
                      }),
                      { silent: true }
                    )
                  }
                  className="flex-1 px-3 py-1.5 border border-[#1A2545]/20 rounded-[3px] text-sm font-medium"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateContent((prev) => ({ ...prev, faqs: prev.faqs.filter((x) => x.id !== f.id) }), {
                      recordUndo: true,
                      actionLabel: 'Deleted FAQ',
                      section: 'FAQs',
                    })
                  }
                  className="text-[#6B7080] hover:text-[#E1601C]"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <textarea
                rows={2}
                value={f.answer}
                onChange={(e) =>
                  updateContent(
                    (prev) => ({
                      ...prev,
                      faqs: prev.faqs.map((x) => (x.id === f.id ? { ...x, answer: e.target.value } : x)),
                    }),
                    { silent: true }
                  )
                }
                className="w-full px-3 py-2 border border-[#1A2545]/20 rounded-[3px] text-xs"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
