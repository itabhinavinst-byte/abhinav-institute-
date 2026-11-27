import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Check, Award, Clock, Users, Briefcase } from 'lucide-react';
import { useContent } from '../store/contentStore';
import { BrandImage, DiagonalSlashMotif } from '../components/BrandMotifs';
import { MagneticButton, SeoHead } from '../components/Effects';
import { EnquiryForm } from '../components/EnquiryForm';

export const ProgramDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { content } = useContent();
  const program = content.programs.find((p) => p.slug === slug && p.visible);
  const headOffice = content.offices.find((o) => o.isHeadOffice) || content.offices[0];

  if (!program) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center space-y-5">
        <span className="font-label text-xs tracking-[0.24em] text-[#E1601C]">NOT FOUND</span>
        <h1 className="font-display text-5xl font-extrabold text-[#1A2545]">PROGRAM NOT FOUND</h1>
        <p className="text-base text-[#6B7080]">This skill development program could not be located.</p>
        <MagneticButton to="/skill-development" variant="primary">
          View All Programs
        </MagneticButton>
      </div>
    );
  }

  return (
    <>
      <SeoHead
        seo={{
          title: `${program.name} | Skill Development | ${content.settings.shortName}`,
          description: program.summary,
          ogImage: program.coverImage.url,
        }}
        settings={content.settings}
        headOffice={headOffice}
      />

      <section className="relative bg-white border-b border-[#1A2545]/10 py-14 md:py-20 overflow-hidden">
        <DiagonalSlashMotif variant="banner" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <Link
            to="/skill-development"
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-[#6B7080] hover:text-[#E1601C]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Skill Development</span>
          </Link>
          <span className="font-label text-[11px] tracking-[0.24em] text-[#E1601C] block">
            {program.sector} · {program.linkedScheme}
          </span>
          <h1 className="font-display font-extrabold text-[#1A2545]">{program.name}</h1>
          <p className="text-lg text-[#1C1C1A] font-light max-w-3xl leading-relaxed">{program.summary}</p>
        </div>
      </section>

      <section className="py-14 md:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Main Specification Column */}
            <div className="lg:col-span-7 space-y-8">
              <div className="aspect-[16/10] rounded-[3px] overflow-hidden border border-[#1A2545]/12">
                <BrandImage
                  src={program.coverImage.url}
                  alt={program.coverImage.alt || program.name}
                  label={program.name}
                  className="w-full h-full"
                />
              </div>

              {/* Key Specifications Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-[#F8F7F5] border border-[#1A2545]/10 p-5 rounded-[3px] flex items-start gap-3">
                  <Clock className="w-5 h-5 text-[#E1601C] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-label text-[10px] tracking-[0.2em] text-[#6B7080] block">DURATION</span>
                    <span className="text-sm font-medium text-[#1A2545]">{program.duration}</span>
                  </div>
                </div>
                <div className="bg-[#F8F7F5] border border-[#1A2545]/10 p-5 rounded-[3px] flex items-start gap-3">
                  <Users className="w-5 h-5 text-[#E1601C] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-label text-[10px] tracking-[0.2em] text-[#6B7080] block">ELIGIBILITY</span>
                    <span className="text-sm font-medium text-[#1A2545]">{program.eligibility}</span>
                  </div>
                </div>
                <div className="bg-[#F8F7F5] border border-[#1A2545]/10 p-5 rounded-[3px] flex items-start gap-3">
                  <Award className="w-5 h-5 text-[#E1601C] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-label text-[10px] tracking-[0.2em] text-[#6B7080] block">CERTIFICATION</span>
                    <span className="text-sm font-medium text-[#1A2545]">{program.certification}</span>
                  </div>
                </div>
                <div className="bg-[#F8F7F5] border border-[#1A2545]/10 p-5 rounded-[3px] flex items-start gap-3">
                  <Briefcase className="w-5 h-5 text-[#E1601C] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-label text-[10px] tracking-[0.2em] text-[#6B7080] block">FEE / STIPEND</span>
                    <span className="text-sm font-medium text-[#1A2545]">{program.feeStipend}</span>
                  </div>
                </div>
              </div>

              <div>
                <h2 className="font-display text-3xl font-bold text-[#1A2545] mb-4">PROGRAM OVERVIEW</h2>
                <div
                  className="aitm-prose text-base"
                  dangerouslySetInnerHTML={{ __html: program.description }}
                />
              </div>

              {program.modules.length > 0 && (
                <div className="bg-[#F8F7F5] border border-[#1A2545]/10 p-6 sm:p-7 rounded-[3px]">
                  <h2 className="font-display text-2xl font-bold text-[#1A2545] mb-4">
                    CURRICULUM & MODULES
                  </h2>
                  <ul className="space-y-3">
                    {program.modules.map((mod, idx) => (
                      <li key={idx} className="flex items-start gap-3 text-sm sm:text-base text-[#1C1C1A]">
                        <span className="font-display text-base font-bold text-[#E1601C] tabular-nums">
                          0{idx + 1}
                        </span>
                        <span>{mod}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {program.outcomes.length > 0 && (
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#1A2545] mb-4">
                    CAREER OUTCOMES
                  </h2>
                  <ul className="space-y-2.5">
                    {program.outcomes.map((out, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm sm:text-base text-[#1C1C1A]">
                        <Check className="w-5 h-5 text-[#E1601C] shrink-0 mt-0.5" />
                        <span>{out}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {program.galleryImages.length > 0 && (
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#1A2545] mb-4">PROGRAM GALLERY</h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {program.galleryImages.map((img, i) => (
                      <BrandImage key={i} src={img.url} alt={img.alt} className="aspect-[4/3] rounded-[3px]" />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Sticky Program Enquiry Form */}
            <div className="lg:col-span-5">
              <div className="sticky top-28 bg-[#F8F7F5] border border-[#1A2545]/12 p-6 sm:p-8 rounded-[3px]">
                <span className="font-label text-[10px] tracking-[0.22em] text-[#E1601C] block mb-2">
                  ADMISSIONS & BATCH ENQUIRY
                </span>
                <h2 className="font-display text-3xl font-bold text-[#1A2545] mb-2">
                  ENQUIRE ABOUT {program.name}
                </h2>
                <p className="text-sm text-[#6B7080] mb-6">
                  Submit your contact details to check eligibility, centre availability and upcoming batch dates.
                </p>
                <EnquiryForm
                  compact
                  defaultType="Skill Development"
                  defaultSubject={`Program Enquiry: ${program.name}`}
                  sourcePage={`Program: ${program.name}`}
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
