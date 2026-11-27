import React, { useState } from 'react';
import { ChevronDown, Search, Phone, Mail } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useContent } from '../store/contentStore';
import { DiagonalSlashMotif } from '../components/BrandMotifs';
import { MagneticButton, SeoHead } from '../components/Effects';
import { EnquiryForm } from '../components/EnquiryForm';

export const FaqsPage: React.FC = () => {
  const { content } = useContent();
  const visibleFaqs = content.faqs.filter((f) => f.visible);
  const categories = ['All', ...Array.from(new Set(visibleFaqs.map((f) => f.category)))];
  const [selectedCat, setSelectedCat] = useState('All');
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>(visibleFaqs[0]?.id || null);
  const headOffice = content.offices.find((o) => o.isHeadOffice) || content.offices[0];

  const filtered = visibleFaqs.filter((f) => {
    const matchCat = selectedCat === 'All' || f.category === selectedCat;
    const matchText =
      !query.trim() ||
      f.question.toLowerCase().includes(query.toLowerCase()) ||
      f.answer.toLowerCase().includes(query.toLowerCase());
    return matchCat && matchText;
  });

  return (
    <>
      <SeoHead
        seo={{
          title: `Frequently Asked Questions | ${content.settings.shortName}`,
          description: 'Answers about NAPS, NATS, Learn & Earn, Skill Development training, certification and placement.',
        }}
        settings={content.settings}
        headOffice={headOffice}
      />

      <section className="relative bg-white border-b border-[#1A2545]/10 py-16 md:py-22 overflow-hidden">
        <DiagonalSlashMotif variant="banner" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="font-label text-[11px] tracking-[0.26em] text-[#E1601C] block mb-3">
            HELP & GUIDANCE
          </span>
          <h1 className="font-display font-extrabold text-[#1A2545]">FREQUENTLY ASKED QUESTIONS</h1>
          <p className="mt-3 text-base sm:text-lg text-[#1C1C1A] font-light max-w-2xl">
            Find answers to common questions about our skill development programs, certification, and placement services.
          </p>
        </div>
      </section>

      <section className="py-14 md:py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-stretch sm:items-center">
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCat(cat)}
                  className={`px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] rounded-[3px] border transition-colors ${
                    selectedCat === cat
                      ? 'bg-[#1A2545] text-white border-[#1A2545]'
                      : 'bg-white text-[#1A2545] border-[#1A2545]/15 hover:border-[#E1601C]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="relative sm:w-64">
              <Search className="w-4 h-4 text-[#6B7080] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search questions..."
                className="w-full pl-9 pr-3 py-2.5 text-sm border border-[#1A2545]/20 rounded-[3px] focus:border-[#E1601C] focus:outline-none"
              />
            </div>
          </div>

          <div className="divide-y divide-[#1A2545]/12 border-y border-[#1A2545]/12">
            {filtered.map((faq) => {
              const isOpen = openId === faq.id;
              return (
                <div key={faq.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? null : faq.id)}
                    className="w-full text-left py-5 px-4 flex items-center justify-between gap-4 hover:bg-[#F8F7F5]"
                  >
                    <div>
                      <span className="font-label text-[10px] tracking-[0.2em] text-[#E1601C] block mb-1">
                        {faq.category}
                      </span>
                      <span className="font-display text-xl font-bold text-[#1A2545]">{faq.question}</span>
                    </div>
                    <ChevronDown
                      className={`w-5 h-5 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180 text-[#E1601C]' : 'text-[#1A2545]'
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="px-4 pb-5 text-sm sm:text-base text-[#1C1C1A] font-light leading-relaxed">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
            {filtered.length === 0 && (
              <p className="py-10 text-center text-sm text-[#6B7080]">No matching questions found.</p>
            )}
          </div>

          <div className="bg-[#F8F7F5] border border-[#1A2545]/12 p-7 rounded-[3px] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#1A2545]">STILL HAVE A QUESTION</h2>
              <p className="text-sm text-[#6B7080]">Speak directly with our counselling and compliance desk.</p>
            </div>
            <MagneticButton to="/contact" variant="primary">
              Contact Us
            </MagneticButton>
          </div>
        </div>
      </section>
    </>
  );
};

export const ApplyPage: React.FC = () => {
  const { content } = useContent();
  const headOffice = content.offices.find((o) => o.isHeadOffice) || content.offices[0];

  return (
    <>
      <SeoHead
        seo={{
          title: `Apply Now | ${content.settings.shortName}`,
          description: 'Unified application form for Candidates and Employers across NAPS, NATS, Learn & Earn and Skill Development.',
        }}
        settings={content.settings}
        headOffice={headOffice}
      />

      <section className="relative bg-white border-b border-[#1A2545]/10 py-16 md:py-22 overflow-hidden">
        <DiagonalSlashMotif variant="banner" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="font-label text-[11px] tracking-[0.26em] text-[#E1601C] block mb-3">
            UNIFIED REGISTRATION DESK
          </span>
          <h1 className="font-display font-extrabold text-[#1A2545]">APPLY OR PARTNER WITH AITM</h1>
          <p className="mt-3 text-base sm:text-lg text-[#1C1C1A] font-light max-w-2xl">
            Submit your details for NAPS, NATS, Learn & Earn, government skill training batches or corporate partnerships.
          </p>
        </div>
      </section>

      <section className="py-14 md:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 bg-[#F8F7F5] border border-[#1A2545]/12 p-6 sm:p-8 rounded-[3px]">
            <h2 className="font-display text-3xl font-bold text-[#1A2545] mb-6">APPLICATION & ENQUIRY FORM</h2>
            <EnquiryForm defaultType="Apprenticeship" sourcePage="Apply Page" />
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="bg-[#1A2545] text-white p-7 rounded-[3px] space-y-4">
              <span className="font-label text-[10px] tracking-[0.24em] text-[#E1601C] block">
                DIRECT ASSISTANCE
              </span>
              <h3 className="font-display text-2xl font-bold text-white">NEED IMMEDIATE GUIDANCE</h3>
              <p className="text-sm text-white/80 font-light">
                Our admissions and employer compliance teams operate {content.settings.hours}.
              </p>
              <div className="space-y-2.5 pt-2 border-t border-white/15 text-sm">
                <a
                  href={`tel:${content.settings.phone.replace(/\s+/g, '')}`}
                  className="flex items-center gap-2.5 hover:text-[#E1601C]"
                >
                  <Phone className="w-4 h-4 text-[#E1601C]" />
                  <span className="tabular-nums">{content.settings.phone}</span>
                </a>
                <a href={`mailto:${content.settings.email}`} className="flex items-center gap-2.5 hover:text-[#E1601C]">
                  <Mail className="w-4 h-4 text-[#E1601C]" />
                  <span>{content.settings.email}</span>
                </a>
              </div>
            </div>

            <div className="bg-[#F8F7F5] border border-[#1A2545]/12 p-7 rounded-[3px] space-y-3">
              <span className="font-label text-[10px] tracking-[0.22em] text-[#E1601C] block">
                AVAILABLE PATHWAYS
              </span>
              <ul className="space-y-2 text-sm text-[#1A2545]">
                {content.apprenticeshipSchemes
                  .filter((s) => s.visible)
                  .map((s) => (
                    <li key={s.id} className="pb-2 border-b border-[#1A2545]/10 last:border-b-0">
                      <span className="font-medium block">{s.name}</span>
                      <span className="text-xs text-[#6B7080]">{s.duration}</span>
                    </li>
                  ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export const NotFoundPage: React.FC = () => {
  return (
    <section className="relative bg-white py-28 md:py-36 overflow-hidden">
      <DiagonalSlashMotif variant="cta" />
      <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
        <span className="font-label text-xs tracking-[0.28em] text-[#E1601C] block">ERROR 404</span>
        <h1 className="font-display font-extrabold text-[#1A2545]">PAGE NOT FOUND</h1>
        <p className="text-base text-[#6B7080] max-w-lg mx-auto">
          The institutional page or document path you requested does not exist or has been moved.
        </p>
        <div className="pt-4 flex flex-wrap justify-center gap-4">
          <MagneticButton to="/" variant="primary">
            Return Home
          </MagneticButton>
          <MagneticButton to="/contact" variant="secondary">
            Contact AITM
          </MagneticButton>
        </div>
      </div>
    </section>
  );
};
