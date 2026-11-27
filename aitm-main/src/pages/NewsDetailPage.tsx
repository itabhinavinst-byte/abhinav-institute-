import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, MapPin, Check } from 'lucide-react';
import { useContent } from '../store/contentStore';
import { BrandImage, DiagonalSlashMotif } from '../components/BrandMotifs';
import { MagneticButton, SeoHead } from '../components/Effects';
import { formatDisplayDate } from '../utils/crypto';

export const NewsDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { content } = useContent();
  const item = content.news.find((n) => n.slug === slug && n.published);
  const headOffice = content.offices.find((o) => o.isHeadOffice) || content.offices[0];

  if (!item) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center space-y-5">
        <span className="font-label text-xs tracking-[0.24em] text-[#E1601C]">NOT FOUND</span>
        <h1 className="font-display text-5xl font-extrabold text-[#1A2545]">ANNOUNCEMENT NOT FOUND</h1>
        <p className="text-base text-[#6B7080]">This event or program notice is no longer available.</p>
        <MagneticButton to="/gallery" variant="primary">
          Back to Events & Gallery
        </MagneticButton>
      </div>
    );
  }

  const related = content.news.filter((n) => n.published && n.id !== item.id).slice(0, 3);

  return (
    <>
      <SeoHead
        seo={{
          title: `${item.title} | ${content.settings.shortName}`,
          description: item.summary,
          ogImage: item.coverImage.url,
        }}
        settings={content.settings}
        headOffice={headOffice}
      />

      <section className="relative bg-white border-b border-[#1A2545]/10 py-14 md:py-20 overflow-hidden">
        <DiagonalSlashMotif variant="banner" />
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <Link
            to="/gallery"
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-[#6B7080] hover:text-[#E1601C]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Events & Gallery</span>
          </Link>

          <div className="flex flex-wrap items-center gap-3 text-[11px] font-label tracking-[0.22em]">
            <span className="text-[#E1601C]">{item.category}</span>
            {item.date && (
              <>
                <span className="text-[#6B7080]">·</span>
                <span className="text-[#1A2545] inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-[#E1601C]" />
                  {formatDisplayDate(item.date)}
                </span>
              </>
            )}
            {item.location && (
              <>
                <span className="text-[#6B7080]">·</span>
                <span className="text-[#6B7080] inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#E1601C]" />
                  {item.location}
                </span>
              </>
            )}
          </div>

          <h1 className="font-display font-extrabold text-[#1A2545]">{item.title}</h1>
          <p className="text-lg text-[#1C1C1A] font-light max-w-3xl">{item.summary}</p>
        </div>
      </section>

      <section className="py-12 md:py-16 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="aspect-[16/9] rounded-[3px] overflow-hidden border border-[#1A2545]/12">
            <BrandImage
              src={item.coverImage.url}
              alt={item.coverImage.alt || item.title}
              label={item.title}
              className="w-full h-full"
            />
          </div>

          {item.metaHighlights && item.metaHighlights.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {item.metaHighlights.map((hl, i) => (
                <div
                  key={i}
                  className="bg-[#F8F7F5] border border-[#1A2545]/10 p-4 rounded-[3px] flex items-center gap-2.5 text-sm font-medium text-[#1A2545]"
                >
                  <Check className="w-4 h-4 text-[#E1601C] shrink-0" />
                  <span>{hl}</span>
                </div>
              ))}
            </div>
          )}

          <div
            className="aitm-prose max-w-3xl text-base sm:text-lg"
            dangerouslySetInnerHTML={{ __html: item.content }}
          />

          {item.extraImages && item.extraImages.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 pt-4">
              {item.extraImages.map((img, i) => (
                <div key={i} className="aspect-[4/3] rounded-[3px] overflow-hidden border border-[#1A2545]/10">
                  <BrandImage src={img.url} alt={img.alt || `${item.title} photo ${i + 1}`} className="w-full h-full" />
                </div>
              ))}
            </div>
          )}

          <div className="bg-[#F8F7F5] border border-[#1A2545]/12 p-6 sm:p-8 rounded-[3px] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <span className="font-label text-[10px] tracking-[0.22em] text-[#E1601C]">
                INTERESTED IN PARTICIPATING
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1A2545] mt-1">
                REGISTER WITH AITM
              </h2>
            </div>
            <MagneticButton to="/apply" variant="primary">
              Apply or Enquire
            </MagneticButton>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="py-14 bg-[#F8F7F5] border-t border-[#1A2545]/10">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-display text-2xl font-bold text-[#1A2545] mb-6">MORE EVENTS & UPDATES</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {related.map((rel) => (
                <Link
                  key={rel.id}
                  to={`/news/${rel.slug}`}
                  className="bg-white border border-[#1A2545]/10 hover:border-[#E1601C] transition-colors p-5 rounded-[3px] space-y-2"
                >
                  <span className="font-label text-[10px] tracking-[0.2em] text-[#E1601C] block">
                    {rel.category} · {formatDisplayDate(rel.date)}
                  </span>
                  <h3 className="font-display text-xl font-bold text-[#1A2545]">{rel.title}</h3>
                  <p className="text-xs text-[#6B7080] line-clamp-2">{rel.summary}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
};
