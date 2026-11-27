import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  X,
  Calendar,
  MapPin,
  FolderOpen,
  Grid,
  ArrowRight,
} from 'lucide-react';
import { useContent } from '../store/contentStore';
import { BrandImage } from './BrandMotifs';
import { formatDisplayDate } from '../utils/crypto';
import type { GalleryItem } from '../types/content';

export const GalleryLightbox: React.FC<{
  items: GalleryItem[];
  activeIndex: number | null;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}> = ({ items, activeIndex, onClose, onNavigate }) => {
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onNavigate((activeIndex + 1) % items.length);
      if (e.key === 'ArrowLeft') onNavigate((activeIndex - 1 + items.length) % items.length);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [activeIndex, items.length, onClose, onNavigate]);

  if (activeIndex === null || !items[activeIndex]) return null;
  const current = items[activeIndex];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Gallery photo lightbox"
      className="fixed inset-0 z-[140] bg-[#111B36]/95 flex flex-col justify-between p-4 sm:p-6"
      onClick={onClose}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const delta = e.changedTouches[0].clientX - touchStartX.current;
        if (Math.abs(delta) > 45) {
          if (delta < 0) onNavigate((activeIndex + 1) % items.length);
          else onNavigate((activeIndex - 1 + items.length) % items.length);
        }
        touchStartX.current = null;
      }}
    >
      {/* Top Bar */}
      <div
        className="flex items-center justify-between text-white max-w-6xl w-full mx-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="font-label text-xs tracking-[0.22em] text-white/80 tabular-nums">
          {activeIndex + 1} / {items.length} · {current.category}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close lightbox"
          className="w-11 h-11 rounded-[3px] border border-white/25 hover:border-[#E1601C] text-white inline-flex items-center justify-center"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Image */}
      <div
        className="relative flex-1 flex items-center justify-center my-4 max-w-6xl w-full mx-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {items.length > 1 && (
          <button
            type="button"
            onClick={() => onNavigate((activeIndex - 1 + items.length) % items.length)}
            aria-label="Previous image"
            className="absolute left-0 sm:left-2 z-10 w-11 h-11 rounded-[3px] bg-[#1A2545]/90 border border-white/20 hover:border-[#E1601C] text-white flex items-center justify-center"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
        )}

        <img
          src={current.url}
          alt={current.alt || current.caption || 'AITM gallery photograph'}
          referrerPolicy="no-referrer"
          className="max-h-[72vh] max-w-[85%] object-contain rounded-[2px] shadow-2xl"
        />

        {items.length > 1 && (
          <button
            type="button"
            onClick={() => onNavigate((activeIndex + 1) % items.length)}
            aria-label="Next image"
            className="absolute right-0 sm:right-2 z-10 w-11 h-11 rounded-[3px] bg-[#1A2545]/90 border border-white/20 hover:border-[#E1601C] text-white flex items-center justify-center"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        )}
      </div>

      {/* Caption Bar */}
      <div
        className="max-w-4xl w-full mx-auto text-center text-white space-y-1"
        onClick={(e) => e.stopPropagation()}
      >
        {current.caption && <p className="text-base font-medium text-white">{current.caption}</p>}
        <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-white/70">
          {current.eventName && <span>{current.eventName}</span>}
          {current.date && <span>{formatDisplayDate(current.date)}</span>}
        </div>
      </div>
    </div>
  );
};

export const GalleryShowcase: React.FC<{
  fixedCategory?: string;
  showEventsTab?: boolean;
}> = ({ fixedCategory, showEventsTab = true }) => {
  const { content } = useContent();
  const [mainTab, setMainTab] = useState<'gallery' | 'events'>('gallery');
  const [viewMode, setViewMode] = useState<'grid' | 'albums'>('grid');
  const [selectedCategory, setSelectedCategory] = useState<string>(fixedCategory || 'All');
  const [selectedAlbumId, setSelectedAlbumId] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState<number>(15);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const visibleGallery = content.gallery.filter((g) => g.visible);
  const categories = content.galleryCategories.length
    ? content.galleryCategories
    : ['All', 'Training', 'Events', 'Partnerships'];

  const filteredPhotos = visibleGallery.filter((item) => {
    if (selectedAlbumId) return item.albumId === selectedAlbumId;
    if (fixedCategory) return item.category.toLowerCase() === fixedCategory.toLowerCase();
    if (selectedCategory === 'All') return true;
    return item.category.toLowerCase() === selectedCategory.toLowerCase();
  });

  const paginatedPhotos = filteredPhotos.slice(0, visibleCount);
  const visibleEvents = content.news.filter((n) => n.published);
  const visibleAlbums = content.galleryAlbums.filter((a) => a.visible);

  return (
    <div className="space-y-8">
      {/* Top Tabs (Gallery vs Events) */}
      {showEventsTab && !fixedCategory && (
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1A2545]/12 pb-4">
          <div className="inline-flex bg-[#F8F7F5] p-1 rounded-[3px] border border-[#1A2545]/10">
            <button
              type="button"
              onClick={() => setMainTab('gallery')}
              className={`px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] rounded-[2px] transition-colors min-h-[40px] ${
                mainTab === 'gallery'
                  ? 'bg-[#1A2545] text-white'
                  : 'text-[#6B7080] hover:text-[#1A2545]'
              }`}
            >
              Gallery ({visibleGallery.length})
            </button>
            <button
              type="button"
              onClick={() => setMainTab('events')}
              className={`px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] rounded-[2px] transition-colors min-h-[40px] ${
                mainTab === 'events'
                  ? 'bg-[#1A2545] text-white'
                  : 'text-[#6B7080] hover:text-[#1A2545]'
              }`}
            >
              Events & Job Fairs ({visibleEvents.length})
            </button>
          </div>

          {mainTab === 'gallery' && (
            <div className="inline-flex items-center gap-1 bg-[#F8F7F5] p-1 rounded-[3px] border border-[#1A2545]/10">
              <button
                type="button"
                onClick={() => {
                  setViewMode('grid');
                  setSelectedAlbumId(null);
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs uppercase tracking-[0.12em] rounded-[2px] ${
                  viewMode === 'grid' && !selectedAlbumId
                    ? 'bg-[#E1601C] text-white'
                    : 'text-[#6B7080] hover:text-[#1A2545]'
                }`}
              >
                <Grid className="w-3.5 h-3.5" />
                <span>All Photos</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setViewMode('albums');
                  setSelectedAlbumId(null);
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs uppercase tracking-[0.12em] rounded-[2px] ${
                  viewMode === 'albums' || selectedAlbumId
                    ? 'bg-[#E1601C] text-white'
                    : 'text-[#6B7080] hover:text-[#1A2545]'
                }`}
              >
                <FolderOpen className="w-3.5 h-3.5" />
                <span>Albums</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* EVENTS TAB */}
      {mainTab === 'events' && showEventsTab && !fixedCategory ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleEvents.map((ev) => (
            <article
              key={ev.id}
              className="bg-[#F8F7F5] border border-[#1A2545]/10 rounded-[3px] overflow-hidden flex flex-col group"
            >
              <div className="aspect-[16/10] overflow-hidden">
                <BrandImage
                  src={ev.coverImage.url}
                  alt={ev.coverImage.alt || ev.title}
                  className="w-full h-full"
                  imgClassName="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2 text-[11px] font-label tracking-[0.2em] text-[#E1601C]">
                    <span>{ev.category}</span>
                    {ev.date && (
                      <>
                        <span aria-hidden="true" className="text-[#6B7080]">·</span>
                        <span className="text-[#6B7080]">{formatDisplayDate(ev.date)}</span>
                      </>
                    )}
                  </div>
                  <h3 className="font-display text-2xl font-bold text-[#1A2545]">{ev.title}</h3>
                  <p className="text-sm text-[#1C1C1A] font-light leading-relaxed">{ev.summary}</p>
                  {ev.location && (
                    <p className="text-xs text-[#6B7080] inline-flex items-center gap-1.5 pt-1">
                      <MapPin className="w-3.5 h-3.5 text-[#E1601C]" />
                      <span>{ev.location}</span>
                    </p>
                  )}
                </div>
                <Link
                  to={`/news/${ev.slug}`}
                  className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-[#1A2545] hover:text-[#E1601C] pt-3 border-t border-[#1A2545]/10"
                >
                  <span>Read Event Details</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <>
          {/* ALBUM OVERVIEW MODE */}
          {viewMode === 'albums' && !selectedAlbumId && !fixedCategory ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {visibleAlbums.map((alb) => {
                const count = visibleGallery.filter((g) => g.albumId === alb.id).length;
                return (
                  <button
                    key={alb.id}
                    type="button"
                    onClick={() => setSelectedAlbumId(alb.id)}
                    className="text-left bg-[#F8F7F5] border border-[#1A2545]/10 rounded-[3px] overflow-hidden group hover:border-[#E1601C] transition-colors"
                  >
                    <div className="aspect-[4/3] overflow-hidden">
                      <BrandImage
                        src={alb.coverImage.url}
                        alt={alb.coverImage.alt || alb.title}
                        label={alb.title}
                        className="w-full h-full"
                        imgClassName="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-5">
                      <span className="font-label text-[10px] tracking-[0.22em] text-[#E1601C]">
                        {count} PHOTOS
                      </span>
                      <h3 className="font-display text-2xl font-bold text-[#1A2545] mt-1">{alb.title}</h3>
                      {alb.description && (
                        <p className="text-sm text-[#6B7080] mt-1.5 font-light">{alb.description}</p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <>
              {/* Album breadcrumb or Category Filters */}
              {selectedAlbumId ? (
                <div className="flex items-center justify-between bg-[#F8F7F5] px-4 py-3 border border-[#1A2545]/10 rounded-[3px]">
                  <span className="font-display text-xl font-bold text-[#1A2545]">
                    {visibleAlbums.find((a) => a.id === selectedAlbumId)?.title || 'Album'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedAlbumId(null)}
                    className="text-xs font-medium uppercase tracking-[0.14em] text-[#E1601C] hover:underline"
                  >
                    Back to Albums
                  </button>
                </div>
              ) : (
                !fixedCategory && (
                  <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Gallery category filter">
                    {categories.map((cat) => {
                      const active = selectedCategory === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => {
                            setSelectedCategory(cat);
                            setVisibleCount(15);
                          }}
                          className={`px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] rounded-[3px] border transition-colors min-h-[40px] ${
                            active
                              ? 'bg-[#E1601C] text-white border-[#E1601C]'
                              : 'bg-white text-[#1A2545] border-[#1A2545]/15 hover:border-[#1A2545]'
                          }`}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>
                )
              )}

              {/* Masonry Grid */}
              {paginatedPhotos.length === 0 ? (
                <div className="bg-[#F8F7F5] border border-[#1A2545]/10 rounded-[3px] p-12 text-center relative overflow-hidden">
                  <div
                    aria-hidden="true"
                    className="absolute top-0 right-0 w-24 h-24 aitm-orange-hatch-subtle"
                    style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%)' }}
                  />
                  <span className="font-label text-[11px] tracking-[0.22em] text-[#6B7080]">
                    UPLOAD PHOTO FROM ADMIN
                  </span>
                  <p className="text-sm text-[#6B7080] mt-2">
                    No photographs uploaded for this category yet.
                  </p>
                </div>
              ) : (
                <motion.div
                  layout
                  className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5"
                >
                  <AnimatePresence>
                    {paginatedPhotos.map((photo, index) => (
                      <motion.button
                        key={photo.id}
                        layout
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        type="button"
                        data-cursor="view"
                        onClick={() => setLightboxIdx(index)}
                        className="break-inside-avoid w-full block relative group overflow-hidden rounded-[3px] bg-[#F8F7F5] border border-[#1A2545]/10 text-left"
                      >
                        <img
                          src={photo.url}
                          alt={photo.alt || photo.caption || `AITM ${photo.category} photo`}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="w-full h-auto block transition-transform duration-500 ease-out group-hover:scale-[1.06]"
                        />
                        <div className="absolute inset-0 bg-[#111B36]/0 group-hover:bg-[#111B36]/70 transition-colors duration-300 flex flex-col justify-end p-5">
                          <div className="translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 text-white space-y-1">
                            <span className="font-label text-[10px] tracking-[0.22em] text-[#E1601C] block">
                              {photo.category}
                            </span>
                            {photo.caption && (
                              <p className="text-sm font-medium text-white leading-snug">{photo.caption}</p>
                            )}
                            {(photo.eventName || photo.date) && (
                              <div className="flex items-center gap-3 text-xs text-white/75">
                                {photo.eventName && <span>{photo.eventName}</span>}
                                {photo.date && (
                                  <span className="inline-flex items-center gap-1">
                                    <Calendar className="w-3 h-3" />
                                    {formatDisplayDate(photo.date)}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </motion.button>
                    ))}
                  </AnimatePresence>
                </motion.div>
              )}

              {/* Load More Pagination */}
              {visibleCount < filteredPhotos.length && (
                <div className="pt-4 text-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((c) => c + 12)}
                    className="inline-flex items-center justify-center px-7 py-3.5 border border-[#1A2545] text-[#1A2545] hover:bg-[#1A2545] hover:text-white text-xs font-medium uppercase tracking-[0.16em] rounded-[3px] transition-colors min-h-[44px]"
                  >
                    Load More Photographs ({filteredPhotos.length - visibleCount} remaining)
                  </button>
                </div>
              )}
            </>
          )}
        </>
      )}

      <GalleryLightbox
        items={filteredPhotos}
        activeIndex={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onNavigate={(next) => setLightboxIdx(next)}
      />
    </div>
  );
};
