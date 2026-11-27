import React from 'react';
import { useContent } from '../store/contentStore';
import { SectionRenderer } from '../components/SectionRenderer';
import { SeoHead } from '../components/Effects';

export const DynamicPage: React.FC<{ pageId: string }> = ({ pageId }) => {
  const { content, loading } = useContent();
  const page = content.pages[pageId];
  const headOffice = content.offices.find((o) => o.isHeadOffice) || content.offices[0];

  if (loading && !page) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 space-y-6 animate-pulse">
        <div className="h-4 w-48 bg-[#F8F7F5]" />
        <div className="h-14 w-3/4 bg-[#F8F7F5]" />
        <div className="h-64 w-full bg-[#F8F7F5]" />
      </div>
    );
  }

  if (!page) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h1 className="font-display text-4xl font-bold text-[#1A2545]">PAGE NOT CONFIGURED</h1>
      </div>
    );
  }

  return (
    <>
      <SeoHead seo={page.seo} settings={content.settings} headOffice={headOffice} />
      {page.sections
        .filter((s) => s.visible)
        .map((section) => (
          <SectionRenderer key={section.id} section={section} />
        ))}
    </>
  );
};
