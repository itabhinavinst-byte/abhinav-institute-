import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  FileText,
  MapPin,
  Phone,
  Mail,
  Clock,
  ExternalLink,
  Factory,
  Monitor,
  Hotel,
  Heart,
  Banknote,
  ShoppingBag,
  Car,
  Sprout,
  Building,
  Utensils,
  Gem,
  Briefcase,
  Award,
  Handshake,
  GraduationCap,
  Building2,
  Users,
  FileCheck,
  Calendar,
  X,
} from 'lucide-react';
import { useContent } from '../store/contentStore';
import {
  WaveMotif,
  DiagonalSlashMotif,
  OrangeHatchAccent,
  BrandImage,
} from './BrandMotifs';
import {
  MagneticButton,
  TiltCard,
  SpotlightSection,
  CountUpNumber,
} from './Effects';
import { DocumentModal } from './DocumentModal';
import { IndiaReachMap } from './IndiaReachMap';
import { GalleryShowcase } from './GalleryShowcase';
import { EnquiryForm } from './EnquiryForm';
import { formatDisplayDate } from '../utils/crypto';
import type {
  PageSection,
  ApprovedBg,
  DocumentItem,
  CsrProject,
  EnquiryType,
} from '../types/content';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Factory,
  Monitor,
  Hotel,
  Heart,
  Phone,
  Banknote,
  ShoppingBag,
  Car,
  Sprout,
  Building,
  Utensils,
  Gem,
  Briefcase,
  Award,
  Handshake,
  GraduationCap,
  Building2,
  Users,
  FileCheck,
  Calendar,
};

function getBgClasses(bg: ApprovedBg): { wrapper: string; heading: string; sub: string; dark: boolean } {
  switch (bg) {
    case 'off-white':
      return {
        wrapper: 'bg-[#F8F7F5] text-[#1C1C1A]',
        heading: 'text-[#1A2545]',
        sub: 'text-[#6B7080]',
        dark: false,
      };
    case 'navy':
      return {
        wrapper: 'bg-[#1A2545] text-white',
        heading: 'text-white',
        sub: 'text-white/80',
        dark: true,
      };
    case 'deep-navy':
      return {
        wrapper: 'bg-[#111B36] text-white',
        heading: 'text-white',
        sub: 'text-white/80',
        dark: true,
      };
    case 'orange':
      return {
        wrapper: 'bg-[#E1601C] text-white',
        heading: 'text-white',
        sub: 'text-white/90',
        dark: true,
      };
    default:
      return {
        wrapper: 'bg-white text-[#1C1C1A]',
        heading: 'text-[#1A2545]',
        sub: 'text-[#6B7080]',
        dark: false,
      };
  }
}

const SectionHeading: React.FC<{
  label?: string;
  heading?: string;
  subheading?: string;
  dark?: boolean;
  align?: 'left' | 'center';
}> = ({ label, heading, subheading, dark = false, align = 'left' }) => {
  if (!label && !heading && !subheading) return null;
  return (
    <div className={`mb-10 md:mb-12 ${align === 'center' ? 'text-center max-w-3xl mx-auto' : 'max-w-3xl'}`}>
      {label && (
        <span
          className={`font-label text-[11px] tracking-[0.26em] block mb-3 ${
            dark ? 'text-[#E1601C]' : 'text-[#E1601C]'
          }`}
        >
          {label}
        </span>
      )}
      {heading && (
        <h2 className={`font-display font-bold ${dark ? 'text-white' : 'text-[#1A2545]'}`}>
          {heading}
        </h2>
      )}
      {subheading && (
        <p className={`mt-3 text-base font-light leading-relaxed ${dark ? 'text-white/80' : 'text-[#6B7080]'}`}>
          {subheading}
        </p>
      )}
    </div>
  );
};

/* ---------------- HERO SECTION ---------------- */
const HeroSection: React.FC<{ section: PageSection }> = ({ section }) => {
  const { content } = useContent();
  const slides = content.heroSlides.filter((s) => s.visible);
  const stats = content.stats.filter((s) => s.visible);
  const [slideIdx, setSlideIdx] = useState(0);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (slides.length <= 1 || paused) return;
    const t = window.setInterval(() => {
      setSlideIdx((i) => (i + 1) % slides.length);
    }, 6000);
    return () => window.clearInterval(t);
  }, [slides.length, paused]);

  const activeSlide = slides[slideIdx] || slides[0];

  return (
    <section
      id={section.id}
      onMouseMove={(e) => {
        const x = e.clientX / window.innerWidth - 0.5;
        const y = e.clientY / window.innerHeight - 0.5;
        setParallax({ x, y });
      }}
      className="relative bg-white overflow-hidden border-b border-[#1A2545]/10"
    >
      {/* Signature Wave Motif */}
      {section.motif === 'wave' && (
        <WaveMotif
          parallaxX={parallax.x}
          parallaxY={parallax.y}
          className="absolute bottom-0 left-0 right-0 h-44 md:h-56 z-0"
        />
      )}

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 md:pt-14 pb-12 md:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-stretch">
          {/* Left Institutional Statement */}
          <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
            {section.label && (
              <p className="font-label text-[10px] sm:text-[11px] tracking-[0.24em] text-[#E1601C]">
                {section.label}
              </p>
            )}

            <h1 className="font-display font-extrabold text-[#1A2545]">
              {section.heading}{' '}
              {section.headingAccent && (
                <span className="text-[#E1601C]">{section.headingAccent}</span>
              )}
            </h1>

            {section.subheading && (
              <p className="text-base sm:text-lg text-[#1C1C1A] font-light max-w-2xl leading-relaxed">
                {section.subheading}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-4 pt-2">
              {(section.buttons || []).map((btn, i) => (
                <MagneticButton key={i} to={btn.link} variant={btn.variant || (i === 0 ? 'primary' : 'secondary')}>
                  {btn.label}
                </MagneticButton>
              ))}
            </div>
          </div>

          {/* Right Admin-Managed Program Slider with Diagonal Mask */}
          <div
            className="lg:col-span-5 flex flex-col"
            data-cursor="drag"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            {activeSlide && (
              <div className="bg-[#111B36] text-white rounded-[3px] overflow-hidden flex-1 flex flex-col border border-[#1A2545]">
                <div className="relative aspect-[16/10] bg-[#1A2545] overflow-hidden">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeSlide.id}
                      initial={{ opacity: 0.25, scale: 1.03 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0.25 }}
                      transition={{ duration: 0.45, ease: 'easeOut' }}
                      className="w-full h-full"
                    >
                      <BrandImage
                        src={activeSlide.image.url}
                        alt={activeSlide.image.alt || activeSlide.title}
                        label={activeSlide.title}
                        priority
                        className="w-full h-full"
                        imgClassName="w-full h-full object-cover"
                      />
                    </motion.div>
                  </AnimatePresence>
                  {/* Signature diagonal geometric corner mask */}
                  <div
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 right-0 h-10 bg-[#111B36]"
                    style={{ clipPath: 'polygon(0 100%, 100% 0, 100% 100%)' }}
                  />
                  <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10">
                    <button
                      type="button"
                      onClick={() => setSlideIdx((i) => (i - 1 + slides.length) % slides.length)}
                      aria-label="Previous slide"
                      className="w-9 h-9 bg-[#111B36]/85 hover:bg-[#E1601C] text-white rounded-[2px] flex items-center justify-center transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSlideIdx((i) => (i + 1) % slides.length)}
                      aria-label="Next slide"
                      className="w-9 h-9 bg-[#111B36]/85 hover:bg-[#E1601C] text-white rounded-[2px] flex items-center justify-center transition-colors"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <span className="font-label text-[10px] tracking-[0.22em] text-[#E1601C]">
                      {activeSlide.subtitle}
                    </span>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
                      {activeSlide.title}
                    </h2>
                    <p className="mt-2.5 text-sm text-white/80 font-light leading-relaxed line-clamp-4">
                      {activeSlide.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 pt-3 border-t border-white/10">
                    <Link
                      to={activeSlide.ctaLink}
                      className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-[#E1601C] hover:text-white transition-colors"
                    >
                      <span>{activeSlide.ctaLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>

                    <div className="flex items-center gap-1.5" role="tablist" aria-label="Hero slides">
                      {slides.map((s, idx) => (
                        <button
                          key={s.id}
                          type="button"
                          aria-label={`Slide ${idx + 1}: ${s.title}`}
                          aria-selected={idx === slideIdx}
                          onClick={() => setSlideIdx(idx)}
                          className={`h-1.5 transition-all rounded-[1px] ${
                            idx === slideIdx ? 'w-7 bg-[#E1601C]' : 'w-2.5 bg-white/30 hover:bg-white/60'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Full-Width Animated Institutional Stats Strip */}
        {stats.length > 0 && (
          <div className="mt-10 md:mt-12 grid grid-cols-2 lg:grid-cols-4 border border-[#1A2545]/12 bg-white">
            {stats.map((st, idx) => (
              <div
                key={st.id}
                className={`p-5 sm:p-6 ${
                  idx < stats.length - 1 ? 'border-b lg:border-b-0 border-r border-[#1A2545]/10' : ''
                }`}
              >
                <div className="font-display font-extrabold text-3xl sm:text-4xl text-[#E1601C]">
                  <CountUpNumber target={st.number} suffix={st.suffix} format={st.displayFormat} />
                </div>
                <div className="mt-1 font-label text-[10px] tracking-[0.2em] text-[#1A2545]">
                  {st.label}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

/* ---------------- APPRENTICESHIP TABS SECTION ---------------- */
const ApprenticeshipTabsSection: React.FC<{ section: PageSection }> = ({ section }) => {
  const { content } = useContent();
  const location = useLocation();
  const schemes = content.apprenticeshipSchemes.filter((s) => s.visible);
  const [activeId, setActiveId] = useState(schemes[0]?.id || '');

  useEffect(() => {
    const hash = location.hash.replace('#', '');
    if (hash) {
      const matched = schemes.find((s) => s.anchor === hash);
      if (matched) {
        setActiveId(matched.id);
        const el = document.getElementById(section.id);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }, [location.hash, schemes, section.id]);

  const active = schemes.find((s) => s.id === activeId) || schemes[0];

  return (
    <section id={section.id} className="py-16 md:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading label={section.label} heading={section.heading} subheading={section.subheading} />

        {/* Scheme Tabs */}
        <div
          className="flex flex-wrap gap-2 border-b border-[#1A2545]/15 pb-4 mb-8"
          role="tablist"
          aria-label="Apprenticeship schemes"
        >
          {schemes.map((sch) => {
            const isActive = active?.id === sch.id;
            return (
              <button
                key={sch.id}
                id={sch.anchor}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveId(sch.id)}
                className={`px-5 py-3 text-xs font-medium uppercase tracking-[0.16em] rounded-[3px] transition-colors min-h-[44px] ${
                  isActive
                    ? 'bg-[#1A2545] text-white'
                    : 'bg-[#F8F7F5] text-[#1A2545] hover:bg-[#1A2545]/10'
                }`}
              >
                {sch.code}
              </button>
            );
          })}
        </div>

        {/* Active Scheme Details */}
        {active && (
          <motion.div
            key={active.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8"
          >
            <div className="lg:col-span-7 space-y-6">
              <div className="flex flex-wrap items-center gap-5">
                {active.logo.url && (
                  <div className="bg-[#F8F7F5] border border-[#1A2545]/10 p-3 rounded-[3px] shrink-0">
                    <img
                      src={active.logo.url}
                      alt={active.logo.alt || active.name}
                      referrerPolicy="no-referrer"
                      className="h-12 w-auto object-contain"
                    />
                  </div>
                )}
                <div>
                  <span className="font-label text-[10px] tracking-[0.22em] text-[#E1601C]">
                    {active.code} FRAMEWORK
                  </span>
                  <h3 className="font-display text-3xl font-bold text-[#1A2545] mt-1">{active.name}</h3>
                </div>
              </div>

              <p className="text-base text-[#1C1C1A] font-light leading-relaxed">{active.overview}</p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div className="bg-[#F8F7F5] p-4 rounded-[3px] border border-[#1A2545]/10">
                  <span className="font-label text-[10px] tracking-[0.2em] text-[#6B7080] block">
                    ELIGIBILITY
                  </span>
                  <p className="text-sm text-[#1A2545] font-medium mt-1.5">{active.eligibility}</p>
                </div>
                <div className="bg-[#F8F7F5] p-4 rounded-[3px] border border-[#1A2545]/10">
                  <span className="font-label text-[10px] tracking-[0.2em] text-[#6B7080] block">
                    DURATION
                  </span>
                  <p className="text-sm text-[#1A2545] font-medium mt-1.5">{active.duration}</p>
                </div>
                <div className="bg-[#F8F7F5] p-4 rounded-[3px] border border-[#1A2545]/10">
                  <span className="font-label text-[10px] tracking-[0.2em] text-[#6B7080] block">
                    STIPEND / TERMS
                  </span>
                  <p className="text-sm text-[#1A2545] font-medium mt-1.5">{active.stipendInfo}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <MagneticButton to="/apply" variant="primary">
                  Apply as Candidate
                </MagneticButton>
                <MagneticButton to="/contact?type=Corporate%20Partnership" variant="secondary">
                  Partner as Employer
                </MagneticButton>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-5">
              <div className="bg-[#F8F7F5] p-6 rounded-[3px] border border-[#1A2545]/10">
                <h4 className="font-display text-xl font-bold text-[#1A2545] mb-3">
                  BENEFITS FOR CANDIDATES
                </h4>
                <ul className="space-y-2.5">
                  {active.candidateBenefits.map((b, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-[#1C1C1A]">
                      <Check className="w-4 h-4 text-[#E1601C] mt-0.5 shrink-0" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-[#1A2545] text-white p-6 rounded-[3px]">
                <h4 className="font-display text-xl font-bold text-white mb-3">
                  BENEFITS FOR EMPLOYERS
                </h4>
                <ul className="space-y-2.5">
                  {active.employerBenefits.map((b, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-white/85">
                      <Check className="w-4 h-4 text-[#E1601C] mt-0.5 shrink-0" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
};

/* ---------------- MAIN SECTION RENDERER ---------------- */
export const SectionRenderer: React.FC<{
  section: PageSection;
  isPreview?: boolean;
}> = ({ section, isPreview = false }) => {
  const { content } = useContent();
  const [viewerDoc, setViewerDoc] = useState<DocumentItem | null>(null);
  const [openFaqId, setOpenFaqId] = useState<string | null>(content.faqs[0]?.id || null);
  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const [activeSkillId, setActiveSkillId] = useState(content.programs[0]?.id || '');
  const [activeCsrModal, setActiveCsrModal] = useState<CsrProject | null>(null);
  const [branchesOpen, setBranchesOpen] = useState(false);
  const [selectedMapOfficeId, setSelectedMapOfficeId] = useState(content.offices[0]?.id || '');

  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const queryEnquiryType = (searchParams.get('type') as EnquiryType) || 'Apprenticeship';

  if (!section.visible && !isPreview) return null;

  const bg = getBgClasses(section.background);

  const revealProps = isPreview
    ? {}
    : {
        initial: { opacity: 0, y: 20 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.12 },
        transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
      };

  switch (section.type) {
    case 'hero':
      return <HeroSection section={section} />;

    case 'page-banner':
      return (
        <section
          id={section.id}
          className="relative bg-white border-b border-[#1A2545]/10 overflow-hidden py-16 md:py-24"
        >
          {section.motif === 'diagonal-slash' && <DiagonalSlashMotif variant="banner" />}
          {section.motif === 'wave' && <WaveMotif className="absolute bottom-0 left-0 right-0 h-36" />}
          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              {section.label && (
                <span className="font-label text-[11px] tracking-[0.26em] text-[#E1601C] block mb-3">
                  {section.label}
                </span>
              )}
              <h1 className="font-display font-extrabold text-[#1A2545]">{section.heading}</h1>
              {section.subheading && (
                <p className="mt-4 text-base sm:text-lg text-[#1C1C1A] font-light max-w-2xl leading-relaxed">
                  {section.subheading}
                </p>
              )}
            </div>
          </div>
        </section>
      );

    case 'trust-strip':
    case 'logo-strip': {
      const types = section.partnerTypes;
      const logos = content.partners.filter(
        (p) => p.visible && (!types || types.length === 0 || types.includes(p.type))
      );
      return (
        <section id={section.id} className={`py-10 md:py-12 border-b border-[#1A2545]/10 ${bg.wrapper}`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {section.label && (
              <p className="font-label text-[10px] tracking-[0.26em] text-[#6B7080] text-center mb-6">
                {section.label}
              </p>
            )}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 items-center">
              {logos.map((partner) => (
                <div
                  key={partner.id}
                  className="bg-white border border-[#1A2545]/10 rounded-[3px] h-20 px-4 flex items-center justify-center"
                >
                  {partner.logo.url ? (
                    <img
                      src={partner.logo.url}
                      alt={partner.logo.alt || partner.name}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="max-h-11 max-w-full object-contain"
                    />
                  ) : (
                    <span className="font-display text-base font-bold text-[#1A2545] tracking-wider text-center">
                      {partner.name}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    }

    case 'about-snapshot':
    case 'text-image':
      return (
        <section id={section.id} className={`py-16 md:py-24 relative overflow-hidden ${bg.wrapper}`}>
          <motion.div {...revealProps} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div className="lg:col-span-6 relative">
                {section.motif === 'orange-hatch' && (
                  <OrangeHatchAccent className="w-28 h-28 absolute -bottom-5 -left-5 z-0" />
                )}
                <div className="relative z-10 aspect-[4/3] rounded-[3px] overflow-hidden border border-[#1A2545]/12">
                  <BrandImage
                    src={section.image?.url}
                    alt={section.image?.alt || section.heading || 'AITM'}
                    label={section.heading}
                    className="w-full h-full"
                  />
                </div>
              </div>

              <div className="lg:col-span-6 space-y-5">
                {section.label && (
                  <span className="font-label text-[11px] tracking-[0.26em] text-[#E1601C] block">
                    {section.label}
                  </span>
                )}
                {section.heading && (
                  <h2 className={`font-display font-bold ${bg.heading}`}>{section.heading}</h2>
                )}
                {(section.paragraphs || []).map((p, idx) => (
                  <p key={idx} className={`text-base font-light leading-relaxed ${bg.dark ? 'text-white/85' : 'text-[#1C1C1A]'}`}>
                    {p}
                  </p>
                ))}
                {section.bullets && section.bullets.length > 0 && (
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    {section.bullets.map((b, idx) => (
                      <li
                        key={idx}
                        className={`flex items-start gap-2.5 text-sm font-medium ${
                          bg.dark ? 'text-white' : 'text-[#1A2545]'
                        }`}
                      >
                        <Check className="w-4 h-4 text-[#E1601C] mt-0.5 shrink-0" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {section.buttons && section.buttons.length > 0 && (
                  <div className="pt-3 flex flex-wrap gap-3">
                    {section.buttons.map((btn, i) => (
                      <MagneticButton key={i} to={btn.link} variant={btn.variant || 'primary'}>
                        {btn.label}
                      </MagneticButton>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </section>
      );

    case 'what-we-do':
    case 'cards-grid':
      return (
        <section id={section.id} className={`py-16 md:py-24 ${bg.wrapper}`}>
          <motion.div {...revealProps} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading
              label={section.label}
              heading={section.heading}
              subheading={section.subheading}
              dark={bg.dark}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {(section.cards || []).map((card) => {
                const IconComp = card.icon ? ICON_MAP[card.icon] : null;
                return (
                  <TiltCard
                    key={card.id}
                    className="bg-white border border-[#1A2545]/10 rounded-[3px] p-6 flex flex-col justify-between min-h-[280px]"
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        {card.metric ? (
                          <span className="font-display text-2xl font-bold text-[#E1601C] tabular-nums">
                            {card.metric}
                          </span>
                        ) : (
                          <span className="w-8 h-1 bg-[#E1601C]" />
                        )}
                        {IconComp && <IconComp className="w-5 h-5 text-[#1A2545]" />}
                      </div>
                      <div>
                        {card.subtitle && (
                          <span className="font-label text-[10px] tracking-[0.2em] text-[#6B7080] block mb-1">
                            {card.subtitle}
                          </span>
                        )}
                        <h3 className="font-display text-2xl font-bold text-[#1A2545]">{card.title}</h3>
                      </div>
                      <p className="text-sm text-[#1C1C1A] font-light leading-relaxed">{card.description}</p>
                    </div>
                    {card.link && (
                      <Link
                        to={card.link}
                        className="mt-6 pt-4 border-t border-[#1A2545]/10 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-[#1A2545] hover:text-[#E1601C] transition-colors"
                      >
                        <span>{card.linkLabel || 'Learn More'}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    )}
                  </TiltCard>
                );
              })}
            </div>
          </motion.div>
        </section>
      );

    case 'latest-news': {
      const items = content.news
        .filter((n) => n.published && n.featuredOnHome)
        .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
        .slice(0, 3);
      return (
        <section id={section.id} className={`py-16 md:py-24 ${bg.wrapper}`}>
          <motion.div {...revealProps} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <SectionHeading
                label={section.label}
                heading={section.heading}
                subheading={section.subheading}
                dark={bg.dark}
              />
              {section.buttons?.[0] && (
                <div className="mb-10 md:mb-12">
                  <MagneticButton to={section.buttons[0].link} variant="secondary">
                    {section.buttons[0].label}
                  </MagneticButton>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {items.map((item) => (
                <TiltCard
                  key={item.id}
                  className="bg-[#F8F7F5] border border-[#1A2545]/10 rounded-[3px] flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-[16/10] overflow-hidden">
                      <BrandImage
                        src={item.coverImage.url}
                        alt={item.coverImage.alt || item.title}
                        label={item.title}
                        className="w-full h-full"
                        imgClassName="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-6 space-y-3">
                      <div className="flex items-center gap-2 text-[10px] font-label tracking-[0.2em]">
                        <span className="text-[#E1601C]">{item.category}</span>
                        {item.date && (
                          <>
                            <span className="text-[#6B7080]">·</span>
                            <span className="text-[#6B7080]">{formatDisplayDate(item.date)}</span>
                          </>
                        )}
                      </div>
                      <h3 className="font-display text-2xl font-bold text-[#1A2545]">{item.title}</h3>
                      <p className="text-sm text-[#1C1C1A] font-light leading-relaxed">{item.summary}</p>
                      {item.location && (
                        <p className="text-xs text-[#6B7080] flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#E1601C]" />
                          <span>{item.location}</span>
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="px-6 pb-6 pt-3 border-t border-[#1A2545]/10">
                    <Link
                      to={`/news/${item.slug}`}
                      className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-[#1A2545] hover:text-[#E1601C]"
                    >
                      <span>Read More</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </TiltCard>
              ))}
            </div>
          </motion.div>
        </section>
      );
    }

    case 'partners-marquee': {
      const types = section.partnerTypes;
      const partners = content.partners.filter(
        (p) => p.visible && (!types || types.length === 0 || types.includes(p.type))
      );
      return (
        <section id={section.id} className={`py-16 md:py-20 overflow-hidden ${bg.wrapper}`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading
              label={section.label}
              heading={section.heading}
              subheading={section.subheading}
              dark={bg.dark}
            />
          </div>
          <div className="relative overflow-hidden py-4">
            <div className="animate-aitm-marquee items-center gap-6">
              {[...partners, ...partners].map((partner, idx) => (
                <div
                  key={`${partner.id}-${idx}`}
                  className="bg-white border border-[#1A2545]/10 rounded-[3px] w-48 h-24 px-5 flex items-center justify-center shrink-0 group transition-colors hover:border-[#E1601C]"
                >
                  {partner.logo.url ? (
                    <img
                      src={partner.logo.url}
                      alt={partner.logo.alt || partner.name}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="max-h-12 max-w-full object-contain grayscale opacity-80 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-300"
                    />
                  ) : (
                    <span className="font-display text-lg font-bold text-[#1A2545] tracking-wider text-center">
                      {partner.name}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    }

    case 'why-aitm':
      return (
        <SpotlightSection id={section.id} className="py-16 md:py-24 bg-[#1A2545] text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading
              label={section.label}
              heading={section.heading}
              subheading={section.subheading}
              dark
            />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {(section.cards || []).map((c) => (
                <div
                  key={c.id}
                  className="bg-[#111B36] border border-white/10 hover:border-[#E1601C] transition-colors p-6 rounded-[3px] space-y-3"
                >
                  {c.metric && (
                    <span className="font-display text-3xl font-extrabold text-[#E1601C] block tabular-nums">
                      {c.metric}
                    </span>
                  )}
                  <h3 className="font-display text-xl font-bold text-white">{c.title}</h3>
                  <p className="text-sm text-white/75 font-light leading-relaxed">{c.description}</p>
                </div>
              ))}
            </div>
          </div>
        </SpotlightSection>
      );

    case 'testimonials': {
      const items = content.testimonials.filter((t) => t.visible);
      if (items.length === 0) return null;
      const current = items[testimonialIdx % items.length];
      return (
        <section id={section.id} className={`py-16 md:py-24 ${bg.wrapper}`}>
          <motion.div {...revealProps} className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading label={section.label} heading={section.heading} dark={bg.dark} align="center" />
            <div
              data-cursor="drag"
              className="bg-[#F8F7F5] border border-[#1A2545]/12 p-8 md:p-12 rounded-[3px] relative"
            >
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                <div className="md:col-span-4">
                  <div className="aspect-square max-w-[220px] mx-auto rounded-[3px] overflow-hidden border border-[#1A2545]/12">
                    <BrandImage
                      src={current.photo.url}
                      alt={current.photo.alt || current.name}
                      label={current.name}
                      className="w-full h-full"
                    />
                  </div>
                </div>
                <div className="md:col-span-8 space-y-5">
                  <span className="block w-10 h-1 bg-[#E1601C]" />
                  <blockquote className="font-display text-2xl sm:text-3xl font-bold text-[#1A2545] leading-snug">
                    “{current.quote}”
                  </blockquote>
                  <div className="pt-2">
                    <p className="font-display text-xl font-bold text-[#1A2545]">{current.name}</p>
                    <p className="font-label text-[10px] tracking-[0.22em] text-[#6B7080] mt-0.5">
                      {current.role} · {current.company}
                    </p>
                  </div>
                </div>
              </div>

              {items.length > 1 && (
                <div className="flex items-center justify-end gap-2 mt-6 pt-4 border-t border-[#1A2545]/10">
                  <button
                    type="button"
                    aria-label="Previous testimonial"
                    onClick={() => setTestimonialIdx((i) => (i - 1 + items.length) % items.length)}
                    className="w-10 h-10 rounded-[3px] border border-[#1A2545]/20 hover:border-[#E1601C] text-[#1A2545] flex items-center justify-center"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next testimonial"
                    onClick={() => setTestimonialIdx((i) => (i + 1) % items.length)}
                    className="w-10 h-10 rounded-[3px] border border-[#1A2545]/20 hover:border-[#E1601C] text-[#1A2545] flex items-center justify-center"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </section>
      );
    }

    case 'documents': {
      const docs = content.documents.filter(
        (d) => d.visible && (!section.documentIds || section.documentIds.includes(d.id))
      );
      return (
        <section id={section.id} className={`py-16 md:py-24 ${bg.wrapper}`}>
          <motion.div {...revealProps} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading
              label={section.label}
              heading={section.heading}
              subheading={section.subheading}
              dark={bg.dark}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {docs.map((docItem) => (
                <div
                  key={docItem.id}
                  className="bg-[#F8F7F5] border border-[#1A2545]/10 rounded-[3px] p-6 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-label text-[10px] tracking-[0.22em] text-[#E1601C]">
                        {docItem.fileType} · {docItem.fileSize}
                      </span>
                      <FileText className="w-5 h-5 text-[#1A2545]" />
                    </div>
                    <h3 className="font-display text-xl font-bold text-[#1A2545]">{docItem.title}</h3>
                    {docItem.description && (
                      <p className="text-sm text-[#6B7080] font-light leading-relaxed">{docItem.description}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2.5 pt-3 border-t border-[#1A2545]/10">
                    <button
                      type="button"
                      onClick={() => setViewerDoc(docItem)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 bg-[#1A2545] hover:bg-[#111B36] text-white text-xs font-medium uppercase tracking-[0.12em] rounded-[3px] transition-colors min-h-[40px]"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View</span>
                    </button>
                    <a
                      href={docItem.url}
                      download
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 border border-[#1A2545] hover:bg-[#E1601C] hover:border-[#E1601C] hover:text-white text-[#1A2545] text-xs font-medium uppercase tracking-[0.12em] rounded-[3px] transition-colors min-h-[40px]"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
          <DocumentModal document={viewerDoc} onClose={() => setViewerDoc(null)} />
        </section>
      );
    }

    case 'faq': {
      const faqs = content.faqs.filter((f) => f.visible);
      return (
        <section id={section.id} className={`py-16 md:py-24 ${bg.wrapper}`}>
          <motion.div {...revealProps} className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading
              label={section.label}
              heading={section.heading}
              subheading={section.subheading}
              dark={bg.dark}
            />
            <div className="divide-y divide-[#1A2545]/12 border-y border-[#1A2545]/12 bg-white">
              {faqs.map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div key={faq.id}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                      className="w-full text-left px-5 py-5 flex items-center justify-between gap-4 hover:bg-[#F8F7F5] transition-colors"
                    >
                      <div>
                        <span className="font-label text-[10px] tracking-[0.2em] text-[#E1601C] block mb-1">
                          {faq.category}
                        </span>
                        <span className="font-display text-xl font-bold text-[#1A2545]">{faq.question}</span>
                      </div>
                      <ChevronDown
                        className={`w-5 h-5 text-[#1A2545] shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[#E1601C]' : ''
                        }`}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.22 }}
                          className="overflow-hidden"
                        >
                          <div className="px-5 pb-5 text-sm sm:text-base text-[#1C1C1A] font-light leading-relaxed">
                            {faq.answer}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
            {section.buttons && section.buttons.length > 0 && (
              <div className="mt-8">
                {section.buttons.map((b, i) => (
                  <MagneticButton key={i} to={b.link} variant={b.variant || 'secondary'}>
                    {b.label}
                  </MagneticButton>
                ))}
              </div>
            )}
          </motion.div>
        </section>
      );
    }

    case 'cta-band':
      return (
        <section
          id={section.id}
          className="relative bg-white border-t border-[#1A2545]/10 py-20 md:py-28 overflow-hidden"
        >
          {section.motif === 'diagonal-slash' && <DiagonalSlashMotif variant="cta" />}
          {section.motif === 'wave' && <WaveMotif className="absolute bottom-0 left-0 right-0 h-32" />}
          <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
            {section.label && (
              <span className="font-label text-[11px] tracking-[0.26em] text-[#E1601C] block">
                {section.label}
              </span>
            )}
            <h2 className="font-display font-extrabold text-[#1A2545]">{section.heading}</h2>
            {section.subheading && (
              <p className="text-base sm:text-lg text-[#1C1C1A] font-light max-w-2xl mx-auto leading-relaxed">
                {section.subheading}
              </p>
            )}
            <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
              {(section.buttons || []).map((btn, i) => (
                <MagneticButton key={i} to={btn.link} variant={btn.variant || (i === 0 ? 'primary' : 'secondary')}>
                  {btn.label}
                </MagneticButton>
              ))}
            </div>
          </div>
        </section>
      );

    case 'stats-strip': {
      const stats = content.stats.filter((s) => s.visible);
      return (
        <SpotlightSection id={section.id} className="py-16 md:py-20 bg-[#1A2545] text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading label={section.label} heading={section.heading} dark />
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {stats.map((st) => (
                <div key={st.id} className="bg-[#111B36] border border-white/10 p-6 rounded-[3px]">
                  <div className="font-display text-4xl sm:text-5xl font-extrabold text-[#E1601C]">
                    <CountUpNumber target={st.number} suffix={st.suffix} format={st.displayFormat} />
                  </div>
                  <div className="mt-2 font-label text-[10px] tracking-[0.22em] text-white/80">
                    {st.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </SpotlightSection>
      );
    }

    case 'mission-vision':
      return (
        <section id={section.id} className={`py-16 md:py-24 ${bg.wrapper}`}>
          <motion.div {...revealProps} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading label={section.label} heading={section.heading} dark={bg.dark} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white border border-[#1A2545]/12 p-8 rounded-[3px] space-y-3">
                <span className="font-label text-[11px] tracking-[0.26em] text-[#E1601C] block">
                  OUR VISION
                </span>
                <h3 className="font-display text-3xl font-bold text-[#1A2545]">NATIONAL STANDARD</h3>
                <p className="text-base text-[#1C1C1A] font-light leading-relaxed">
                  {content.settings.visionText}
                </p>
              </div>
              <div className="bg-[#1A2545] text-white p-8 rounded-[3px] space-y-3">
                <span className="font-label text-[11px] tracking-[0.26em] text-[#E1601C] block">
                  OUR MISSION
                </span>
                <h3 className="font-display text-3xl font-bold text-white">NATION BUILDING</h3>
                <p className="text-base text-white/85 font-light leading-relaxed">
                  {content.settings.missionText}
                </p>
              </div>
            </div>
          </motion.div>
        </section>
      );

    case 'core-values':
      return (
        <section id={section.id} className={`py-16 md:py-24 ${bg.wrapper}`}>
          <motion.div {...revealProps} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading label={section.label} heading={section.heading} dark={bg.dark} />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
              {content.settings.coreValues.map((cv, idx) => (
                <div
                  key={cv.id}
                  className="bg-[#F8F7F5] border border-[#1A2545]/10 p-6 rounded-[3px] flex flex-col justify-between"
                >
                  <div>
                    <span className="font-display text-2xl font-bold text-[#E1601C] tabular-nums">
                      0{idx + 1}
                    </span>
                    <h3 className="font-display text-2xl font-bold text-[#1A2545] mt-2">{cv.title}</h3>
                    <p className="mt-2 text-sm text-[#1C1C1A] font-light leading-relaxed">{cv.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </section>
      );

    case 'positioning':
      return (
        <SpotlightSection id={section.id} className="py-16 md:py-24 bg-[#111B36] text-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
            {section.label && (
              <span className="font-label text-[11px] tracking-[0.26em] text-[#E1601C] block">
                {section.label}
              </span>
            )}
            <h2 className="font-display font-extrabold text-white">{section.heading}</h2>
            <p className="text-lg sm:text-xl text-white/85 font-light leading-relaxed">
              {content.settings.brandPositioning}
            </p>
            <div className="pt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[10px] font-label tracking-[0.22em] text-white/60">
              {content.settings.brandAnchorLines.slice(0, 3).map((line, i) => (
                <React.Fragment key={line}>
                  {i > 0 && <span className="text-[#E1601C]">·</span>}
                  <span>{line}</span>
                </React.Fragment>
              ))}
            </div>
          </div>
        </SpotlightSection>
      );

    case 'industry-verticals': {
      const verts = content.industryVerticals.filter((v) => v.visible);
      return (
        <section id={section.id} className={`py-16 md:py-24 ${bg.wrapper}`}>
          <motion.div {...revealProps} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading
              label={section.label}
              heading={section.heading}
              subheading={section.subheading}
              dark={bg.dark}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {verts.map((v) => {
                const IconComp = ICON_MAP[v.icon] || Factory;
                return (
                  <div
                    key={v.id}
                    className="bg-[#F8F7F5] border border-[#1A2545]/10 hover:border-[#E1601C] transition-colors p-5 rounded-[3px] flex items-center gap-4"
                  >
                    <div className="w-11 h-11 bg-[#1A2545] text-white rounded-[3px] flex items-center justify-center shrink-0">
                      <IconComp className="w-5 h-5 text-[#E1601C]" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-display text-lg font-bold text-[#1A2545] truncate">{v.name}</h3>
                      <p className="text-xs font-medium text-[#6B7080] tabular-nums">{v.trainedCount}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </section>
      );
    }

    case 'india-reach':
      return (
        <section id={section.id} className={`py-16 md:py-24 ${bg.wrapper}`}>
          <motion.div {...revealProps} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading
              label={section.label}
              heading={section.heading}
              subheading={section.subheading}
              dark={bg.dark}
            />
            <IndiaReachMap
              regions={content.indiaReach}
              totalLabel={content.indiaReachTotalLabel}
            />
          </motion.div>
        </section>
      );

    case 'timeline': {
      const items = content.timeline.filter((t) => t.visible);
      return (
        <section id={section.id} className={`py-16 md:py-24 ${bg.wrapper}`}>
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading
              label={section.label}
              heading={section.heading}
              subheading={section.subheading}
              dark={bg.dark}
            />
            {items.length === 0 ? (
              <div className="bg-[#F8F7F5] border border-[#1A2545]/12 p-8 rounded-[3px] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <span className="font-label text-[10px] tracking-[0.22em] text-[#E1601C]">
                    30 YEARS OF INSTITUTIONAL CONTINUITY
                  </span>
                  <p className="text-sm text-[#6B7080] mt-1">
                    Year-by-year historical milestones can be populated from the Admin Timeline Manager.
                  </p>
                </div>
                <span className="font-display text-3xl font-extrabold text-[#1A2545] tabular-nums">
                  1996 — 2026
                </span>
              </div>
            ) : (
              <div className="relative pl-8 sm:pl-12 space-y-10">
                <motion.div
                  initial={{ scaleY: 0 }}
                  whileInView={{ scaleY: 1 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                  className="absolute left-3 sm:left-4 top-2 bottom-2 w-[2px] bg-[#E1601C] origin-top"
                />
                {items.map((item) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: -16 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.35 }}
                    className="relative bg-[#F8F7F5] border border-[#1A2545]/10 p-6 rounded-[3px]"
                  >
                    <span className="absolute -left-[29px] sm:-left-[41px] top-7 w-4 h-4 bg-[#1A2545] border-2 border-[#E1601C]" />
                    <span className="font-display text-2xl font-extrabold text-[#E1601C] tabular-nums">
                      {item.year}
                    </span>
                    <h3 className="font-display text-2xl font-bold text-[#1A2545] mt-1">{item.title}</h3>
                    <p className="text-sm text-[#1C1C1A] font-light mt-2 leading-relaxed">{item.description}</p>
                    {item.image?.url && (
                      <div className="mt-4 max-w-md aspect-[16/9] rounded-[3px] overflow-hidden">
                        <BrandImage src={item.image.url} alt={item.image.alt || item.title} className="w-full h-full" />
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </section>
      );
    }

    case 'leadership': {
      const members = content.team.filter((m) => m.visible);
      return (
        <section id={section.id} className={`py-16 md:py-24 ${bg.wrapper}`}>
          <motion.div {...revealProps} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading label={section.label} heading={section.heading} dark={bg.dark} />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {members.map((m) => (
                <div
                  key={m.id}
                  className="bg-white border border-[#1A2545]/12 rounded-[3px] overflow-hidden flex flex-col"
                >
                  <div className="aspect-[4/3]">
                    <BrandImage
                      src={m.photo.url}
                      alt={m.photo.alt || m.name}
                      label={m.name}
                      className="w-full h-full"
                    />
                  </div>
                  <div className="p-6 space-y-2">
                    <span className="font-label text-[10px] tracking-[0.22em] text-[#E1601C] block">
                      {m.designation}
                    </span>
                    <h3 className="font-display text-2xl font-bold text-[#1A2545]">{m.name}</h3>
                    {m.bio && <p className="text-sm text-[#1C1C1A] font-light leading-relaxed">{m.bio}</p>}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </section>
      );
    }

    case 'apprenticeship-tabs':
      return <ApprenticeshipTabsSection section={section} />;

    case 'apprenticeship-process':
      return (
        <section id={section.id} className={`py-16 md:py-24 ${bg.wrapper}`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading
              label={section.label}
              heading={section.heading}
              subheading={section.subheading}
              dark={bg.dark}
            />
            <div className="relative grid grid-cols-1 md:grid-cols-4 gap-6">
              <motion.div
                aria-hidden="true"
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7 }}
                className="hidden md:block absolute top-8 left-12 right-12 h-[2px] bg-[#E1601C]/40 origin-left z-0"
              />
              {content.apprenticeshipProcessSteps.map((st) => (
                <div
                  key={st.id}
                  className="relative z-10 bg-white border border-[#1A2545]/12 p-6 rounded-[3px] space-y-3"
                >
                  <span className="inline-flex items-center justify-center w-11 h-11 bg-[#1A2545] text-[#E1601C] font-display text-xl font-bold rounded-[3px] tabular-nums">
                    {st.step}
                  </span>
                  <h3 className="font-display text-xl font-bold text-[#1A2545]">{st.title}</h3>
                  <p className="text-sm text-[#1C1C1A] font-light leading-relaxed">{st.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      );

    case 'apprenticeship-benefits':
      return (
        <SpotlightSection id={section.id} className="py-16 md:py-24 bg-[#1A2545] text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading
              label={section.label}
              heading={section.heading}
              subheading={section.subheading}
              dark
            />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {content.apprenticeshipBenefits.map((benefit, i) => (
                <div
                  key={i}
                  className="bg-[#111B36] border border-white/10 p-5 rounded-[3px] flex items-start gap-3"
                >
                  <Check className="w-5 h-5 text-[#E1601C] shrink-0 mt-0.5" />
                  <span className="text-sm sm:text-base text-white/90 font-light">{benefit}</span>
                </div>
              ))}
            </div>
            {section.buttons && section.buttons.length > 0 && (
              <div className="mt-10 flex flex-wrap gap-4">
                {section.buttons.map((b, i) => (
                  <MagneticButton key={i} to={b.link} variant={b.variant || 'primary'}>
                    {b.label}
                  </MagneticButton>
                ))}
              </div>
            )}
          </div>
        </SpotlightSection>
      );

    case 'skill-programs': {
      const programs = content.programs.filter((p) => p.visible);
      const selectedProg = programs.find((p) => p.id === activeSkillId) || programs[0];
      return (
        <section id={section.id} className={`py-16 md:py-24 ${bg.wrapper}`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <SectionHeading
              label={section.label}
              heading={section.heading}
              subheading={section.subheading}
              dark={bg.dark}
            />

            {/* Interactive Master-Detail List */}
            {selectedProg && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-[#F8F7F5] border border-[#1A2545]/12 p-5 sm:p-6 rounded-[3px]">
                <div className="lg:col-span-4 space-y-2">
                  {programs.map((p, idx) => {
                    const active = p.id === selectedProg.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setActiveSkillId(p.id)}
                        className={`w-full text-left px-4 py-3.5 rounded-[3px] flex items-center justify-between gap-3 transition-colors ${
                          active
                            ? 'bg-[#1A2545] text-white'
                            : 'bg-white text-[#1A2545] border border-[#1A2545]/10 hover:border-[#E1601C]'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="font-display text-lg font-bold text-[#E1601C] tabular-nums">
                            0{idx + 1}
                          </span>
                          <span className="font-display text-lg font-bold truncate">{p.name}</span>
                        </div>
                        <ArrowRight className="w-4 h-4 shrink-0" />
                      </button>
                    );
                  })}
                </div>

                <div className="lg:col-span-8 bg-white border border-[#1A2545]/10 p-6 sm:p-8 rounded-[3px] flex flex-col justify-between gap-6">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                    <div className="md:col-span-5 aspect-[4/3] rounded-[3px] overflow-hidden">
                      <BrandImage
                        src={selectedProg.coverImage.url}
                        alt={selectedProg.coverImage.alt || selectedProg.name}
                        label={selectedProg.name}
                        className="w-full h-full"
                      />
                    </div>
                    <div className="md:col-span-7 space-y-3">
                      <span className="font-label text-[10px] tracking-[0.22em] text-[#E1601C] block">
                        {selectedProg.sector}
                      </span>
                      <h3 className="font-display text-3xl font-bold text-[#1A2545]">{selectedProg.name}</h3>
                      <p className="text-sm text-[#1C1C1A] font-light leading-relaxed">
                        {selectedProg.summary}
                      </p>
                      <div className="grid grid-cols-2 gap-3 pt-2 text-xs">
                        <div>
                          <span className="text-[#6B7080] block uppercase">Duration</span>
                          <span className="font-medium text-[#1A2545]">{selectedProg.duration}</span>
                        </div>
                        <div>
                          <span className="text-[#6B7080] block uppercase">Certification</span>
                          <span className="font-medium text-[#1A2545]">{selectedProg.certification}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#1A2545]/10">
                    <span className="text-xs text-[#6B7080]">{selectedProg.linkedScheme}</span>
                    <MagneticButton to={`/programs/${selectedProg.slug}`} variant="primary">
                      View Full Details
                    </MagneticButton>
                  </div>
                </div>
              </div>
            )}

            {/* Complete Program Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {programs.map((prog) => (
                <TiltCard
                  key={prog.id}
                  className="bg-[#F8F7F5] border border-[#1A2545]/10 rounded-[3px] flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-[16/10] overflow-hidden">
                      <BrandImage
                        src={prog.coverImage.url}
                        alt={prog.coverImage.alt || prog.name}
                        label={prog.name}
                        className="w-full h-full"
                        imgClassName="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-6 space-y-2.5">
                      <div className="text-[10px] font-label tracking-[0.2em] text-[#E1601C]">
                        {prog.sector}
                      </div>
                      <h3 className="font-display text-2xl font-bold text-[#1A2545]">{prog.name}</h3>
                      <p className="text-sm text-[#1C1C1A] font-light leading-relaxed line-clamp-3">
                        {prog.summary}
                      </p>
                      <div className="pt-2 text-xs text-[#6B7080] space-y-1">
                        <div>Eligibility: {prog.eligibility}</div>
                        <div>Duration: {prog.duration}</div>
                      </div>
                    </div>
                  </div>
                  <div className="px-6 pb-6 pt-3 border-t border-[#1A2545]/10">
                    <Link
                      to={`/programs/${prog.slug}`}
                      className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-[#1A2545] hover:text-[#E1601C]"
                    >
                      <span>View Details</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </TiltCard>
              ))}
            </div>
          </div>
        </section>
      );
    }

    case 'training-centers': {
      const trainingPhotos = content.gallery
        .filter((g) => g.visible && g.category.toLowerCase() === 'training')
        .slice(0, 4);
      return (
        <section id={section.id} className={`py-16 md:py-24 relative overflow-hidden ${bg.wrapper}`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-5 space-y-5">
                <SectionHeading
                  label={section.label}
                  heading={section.heading}
                  subheading={section.subheading}
                  dark={bg.dark}
                />
                <ul className="space-y-3">
                  {(section.bullets || []).map((b, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm sm:text-base text-[#1C1C1A]">
                      <Check className="w-5 h-5 text-[#E1601C] shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="lg:col-span-7 grid grid-cols-2 gap-4 relative">
                {section.motif === 'orange-hatch' && (
                  <OrangeHatchAccent className="w-24 h-24 absolute -top-4 -right-4 z-0" />
                )}
                {trainingPhotos.map((ph) => (
                  <div
                    key={ph.id}
                    className="relative z-10 aspect-[4/3] rounded-[3px] overflow-hidden border border-[#1A2545]/10 bg-white"
                  >
                    <BrandImage src={ph.url} alt={ph.alt} className="w-full h-full" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      );
    }

    case 'csr-projects': {
      const projects = content.csrProjects.filter((c) => c.visible);
      return (
        <section id={section.id} className={`py-16 md:py-24 ${bg.wrapper}`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading
              label={section.label}
              heading={section.heading}
              subheading={section.subheading}
              dark={bg.dark}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map((proj) => (
                <TiltCard
                  key={proj.id}
                  className="bg-[#F8F7F5] border border-[#1A2545]/10 rounded-[3px] flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-[16/10]">
                      <BrandImage
                        src={proj.coverImage.url}
                        alt={proj.coverImage.alt || proj.title}
                        label={proj.title}
                        className="w-full h-full"
                      />
                    </div>
                    <div className="p-6 space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2 text-[10px] font-label tracking-[0.2em] text-[#E1601C]">
                        <span>CSR INITIATIVE</span>
                        {proj.beneficiaries && (
                          <>
                            <span className="text-[#6B7080]">·</span>
                            <span className="text-[#1A2545]">{proj.beneficiaries}</span>
                          </>
                        )}
                      </div>
                      <h3 className="font-display text-2xl font-bold text-[#1A2545]">{proj.title}</h3>
                      <p className="text-sm text-[#1C1C1A] font-light leading-relaxed">{proj.description}</p>
                      {(proj.location || proj.date) && (
                        <p className="text-xs text-[#6B7080] pt-1">
                          {[proj.location, proj.date ? formatDisplayDate(proj.date) : '']
                            .filter(Boolean)
                            .join(' · ')}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="px-6 pb-6 pt-3 border-t border-[#1A2545]/10">
                    <button
                      type="button"
                      onClick={() => setActiveCsrModal(proj)}
                      className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-[#1A2545] hover:text-[#E1601C]"
                    >
                      <span>View Details</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </TiltCard>
              ))}
            </div>
          </div>

          {/* CSR Project Detail Modal */}
          {activeCsrModal && (
            <div
              role="dialog"
              aria-modal="true"
              aria-label={activeCsrModal.title}
              className="fixed inset-0 z-[130] bg-[#111B36]/85 flex items-center justify-center p-4"
              onClick={() => setActiveCsrModal(null)}
            >
              <div
                className="bg-white max-w-3xl w-full max-h-[88vh] overflow-y-auto rounded-[3px] border border-[#1A2545]/20 shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="bg-[#1A2545] text-white px-6 py-4 flex items-center justify-between gap-4">
                  <div>
                    <span className="font-label text-[10px] tracking-[0.22em] text-[#E1601C]">
                      CSR INITIATIVE
                    </span>
                    <h3 className="font-display text-2xl font-bold text-white">{activeCsrModal.title}</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveCsrModal(null)}
                    aria-label="Close project details"
                    className="w-10 h-10 rounded-[3px] border border-white/25 hover:border-[#E1601C] text-white flex items-center justify-center"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="p-6 space-y-5">
                  <div className="aspect-[16/9] rounded-[3px] overflow-hidden">
                    <BrandImage
                      src={activeCsrModal.coverImage.url}
                      alt={activeCsrModal.coverImage.alt || activeCsrModal.title}
                      label={activeCsrModal.title}
                      className="w-full h-full"
                    />
                  </div>
                  <div className="flex flex-wrap gap-4 text-xs text-[#6B7080] border-b border-[#1A2545]/10 pb-4">
                    {activeCsrModal.beneficiaries && (
                      <span>
                        <strong className="text-[#1A2545]">Beneficiaries:</strong> {activeCsrModal.beneficiaries}
                      </span>
                    )}
                    {activeCsrModal.partnerOrg && (
                      <span>
                        <strong className="text-[#1A2545]">Partner:</strong> {activeCsrModal.partnerOrg}
                      </span>
                    )}
                    {activeCsrModal.location && (
                      <span>
                        <strong className="text-[#1A2545]">Location:</strong> {activeCsrModal.location}
                      </span>
                    )}
                    {activeCsrModal.date && (
                      <span>
                        <strong className="text-[#1A2545]">Date:</strong> {formatDisplayDate(activeCsrModal.date)}
                      </span>
                    )}
                  </div>
                  <div
                    className="aitm-prose text-base"
                    dangerouslySetInnerHTML={{
                      __html: activeCsrModal.fullContent || `<p>${activeCsrModal.description}</p>`,
                    }}
                  />
                  {activeCsrModal.galleryImages.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                      {activeCsrModal.galleryImages.map((img, i) => (
                        <BrandImage key={i} src={img.url} alt={img.alt} className="aspect-[4/3] rounded-[3px]" />
                      ))}
                    </div>
                  )}
                  <div className="pt-2">
                    <MagneticButton to="/contact?type=CSR" variant="primary">
                      Partner for this Initiative
                    </MagneticButton>
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>
      );
    }

    case 'image-gallery':
      return (
        <section id={section.id} className={`py-16 md:py-24 ${bg.wrapper}`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading
              label={section.label}
              heading={section.heading}
              subheading={section.subheading}
              dark={bg.dark}
            />
            <GalleryShowcase fixedCategory={section.galleryCategory} showEventsTab={false} />
          </div>
        </section>
      );

    case 'gallery-showcase':
      return (
        <section id={section.id} className={`py-16 md:py-24 ${bg.wrapper}`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <GalleryShowcase showEventsTab />
          </div>
        </section>
      );

    case 'contact-hub': {
      const visibleOffices = content.offices.filter((o) => o.visible);
      const headOffice = visibleOffices.find((o) => o.isHeadOffice) || visibleOffices[0];
      const branches = visibleOffices.filter((o) => o.id !== headOffice?.id);
      const mapOffice = visibleOffices.find((o) => o.id === selectedMapOfficeId) || headOffice;

      return (
        <section id={section.id} className={`py-16 md:py-24 ${bg.wrapper}`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              {/* Left: Head Office + Expandable Branches */}
              <div className="lg:col-span-5 space-y-6">
                {headOffice && (
                  <div className="bg-[#1A2545] text-white p-7 rounded-[3px] space-y-4">
                    <span className="font-label text-[10px] tracking-[0.24em] text-[#E1601C] block">
                      HEAD OFFICE
                    </span>
                    <h3 className="font-display text-3xl font-bold text-white">{headOffice.name}</h3>
                    <p className="text-sm text-white/85 font-light leading-relaxed flex items-start gap-2.5">
                      <MapPin className="w-4 h-4 text-[#E1601C] shrink-0 mt-1" />
                      <span>{headOffice.address}</span>
                    </p>
                    <div className="space-y-2 pt-2 border-t border-white/15 text-sm">
                      {headOffice.phones.map((p) => (
                        <a
                          key={p}
                          href={`tel:${p.replace(/\s+/g, '')}`}
                          className="flex items-center gap-2.5 text-white/90 hover:text-[#E1601C]"
                        >
                          <Phone className="w-4 h-4 text-[#E1601C]" />
                          <span className="tabular-nums">{p}</span>
                        </a>
                      ))}
                      {headOffice.emails.map((em) => (
                        <a
                          key={em}
                          href={`mailto:${em}`}
                          className="flex items-center gap-2.5 text-white/90 hover:text-[#E1601C]"
                        >
                          <Mail className="w-4 h-4 text-[#E1601C]" />
                          <span>{em}</span>
                        </a>
                      ))}
                      <p className="flex items-center gap-2.5 text-white/75 text-xs pt-1">
                        <Clock className="w-4 h-4 text-[#E1601C]" />
                        <span>{headOffice.hours}</span>
                      </p>
                    </div>
                    <div className="pt-2 flex flex-wrap gap-3">
                      <a
                        href={headOffice.gpsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#E1601C] hover:bg-[#C95214] text-white text-xs font-medium uppercase tracking-[0.14em] rounded-[3px]"
                      >
                        <span>Get Directions</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() => setSelectedMapOfficeId(headOffice.id)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 border border-white/25 hover:border-[#E1601C] text-white text-xs font-medium uppercase tracking-[0.14em] rounded-[3px]"
                      >
                        Show on Map
                      </button>
                    </div>
                  </div>
                )}

                {/* Expandable Regional Branches Panel */}
                {branches.length > 0 && (
                  <div className="bg-[#F8F7F5] border border-[#1A2545]/12 rounded-[3px] overflow-hidden">
                    <button
                      type="button"
                      aria-expanded={branchesOpen}
                      onClick={() => setBranchesOpen((o) => !o)}
                      className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-[#1A2545]/5 transition-colors"
                    >
                      <span className="font-display text-xl font-bold text-[#1A2545]">
                        View Regional Branches ({branches.length})
                      </span>
                      <ChevronDown
                        className={`w-5 h-5 text-[#E1601C] transition-transform duration-200 ${
                          branchesOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {branchesOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden divide-y divide-[#1A2545]/10 border-t border-[#1A2545]/10"
                        >
                          {branches.map((br) => (
                            <div key={br.id} className="p-5 space-y-2.5 bg-white">
                              <h4 className="font-display text-xl font-bold text-[#1A2545]">{br.name}</h4>
                              <p className="text-sm text-[#1C1C1A] font-light leading-relaxed">{br.address}</p>
                              <div className="flex flex-wrap items-center gap-3 pt-1">
                                {br.gpsUrl && (
                                  <a
                                    href={br.gpsUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.12em] text-[#E1601C] hover:underline"
                                  >
                                    <span>Get Directions</span>
                                    <ExternalLink className="w-3.5 h-3.5" />
                                  </a>
                                )}
                                {br.mapEmbedUrl && (
                                  <button
                                    type="button"
                                    onClick={() => setSelectedMapOfficeId(br.id)}
                                    className="text-xs font-medium uppercase tracking-[0.12em] text-[#1A2545] hover:text-[#E1601C]"
                                  >
                                    View Map
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </div>

              {/* Right: Contact & Enquiry Form */}
              <div className="lg:col-span-7 bg-[#F8F7F5] border border-[#1A2545]/12 p-6 sm:p-8 rounded-[3px]">
                <span className="font-label text-[10px] tracking-[0.24em] text-[#E1601C] block mb-2">
                  DIRECT ENQUIRY DESK
                </span>
                <h3 className="font-display text-3xl font-bold text-[#1A2545] mb-6">
                  SEND US A MESSAGE
                </h3>
                <EnquiryForm defaultType={queryEnquiryType} sourcePage="Contact Us" />
              </div>
            </div>

            {/* Embedded Google Map */}
            {mapOffice?.mapEmbedUrl && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-label text-[10px] tracking-[0.24em] text-[#6B7080]">
                    MAP VIEW · {mapOffice.name}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {visibleOffices.map((o) => (
                      <button
                        key={o.id}
                        type="button"
                        onClick={() => setSelectedMapOfficeId(o.id)}
                        className={`px-3 py-1.5 text-xs uppercase tracking-[0.12em] rounded-[3px] border ${
                          mapOffice.id === o.id
                            ? 'bg-[#1A2545] text-white border-[#1A2545]'
                            : 'bg-white text-[#1A2545] border-[#1A2545]/15 hover:border-[#E1601C]'
                        }`}
                      >
                        {o.name}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="w-full h-[380px] border border-[#1A2545]/15 rounded-[3px] overflow-hidden bg-[#F8F7F5]">
                  <iframe
                    title={`Map for ${mapOffice.name}`}
                    src={mapOffice.mapEmbedUrl}
                    className="w-full h-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              </div>
            )}
          </div>
        </section>
      );
    }

    case 'rich-text':
      return (
        <section id={section.id} className={`py-14 md:py-20 ${bg.wrapper}`}>
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            {section.heading && (
              <h2 className={`font-display font-bold mb-6 ${bg.heading}`}>{section.heading}</h2>
            )}
            <div
              className="aitm-prose text-base"
              dangerouslySetInnerHTML={{ __html: section.richHtml || '' }}
            />
          </div>
        </section>
      );

    default:
      return null;
  }
};
