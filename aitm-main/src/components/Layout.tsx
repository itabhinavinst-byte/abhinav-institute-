import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Phone,
  Mail,
  Menu,
  X,
  ArrowUp,
  MessageCircle,
  Facebook,
  Linkedin,
  Instagram,
  Youtube,
  Twitter,
  FileText,
  Clock,
  ChevronRight,
} from 'lucide-react';
import { useContent } from '../store/contentStore';
import { BrandLogo } from './BrandMotifs';
import { ScrollProgress, CustomCursor, SplashLoader } from './Effects';
import type { SocialLink } from '../types/content';

const SocialIcon: React.FC<{ platform: SocialLink['platform']; className?: string }> = ({
  platform,
  className = 'w-4 h-4',
}) => {
  switch (platform) {
    case 'facebook':
      return <Facebook className={className} aria-hidden="true" />;
    case 'linkedin':
      return <Linkedin className={className} aria-hidden="true" />;
    case 'instagram':
      return <Instagram className={className} aria-hidden="true" />;
    case 'youtube':
      return <Youtube className={className} aria-hidden="true" />;
    default:
      return <Twitter className={className} aria-hidden="true" />;
  }
};

export const PublicLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { content } = useContent();
  const { settings, news, programs, documents, offices } = content;
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showBackTop, setShowBackTop] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 28);
      setShowBackTop(window.scrollY > 420);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    if (!location.hash) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const now = new Date();
  const tickerItems = news.filter((item) => {
    if (!item.published || !item.showInTicker) return false;
    if (item.expiryDate) {
      const exp = new Date(item.expiryDate);
      if (!Number.isNaN(exp.getTime()) && exp < now) return false;
    }
    return true;
  });

  const visibleNav = settings.navItems.filter((n) => n.visible);
  const visibleSocial = settings.socialLinks.filter((s) => s.visible && s.url);
  const headOffice = offices.find((o) => o.isHeadOffice && o.visible) || offices[0];
  const whatsappUrl = `https://wa.me/${settings.whatsappNumber.replace(/\D/g, '')}`;

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1C1C1A]">
      <SplashLoader settings={settings} />
      <CustomCursor />
      <ScrollProgress />

      {/* Global Sticky Header */}
      <header className="sticky top-0 z-50 w-full">
        {/* Thin Deep Navy Top Bar */}
        <div
          className={`bg-[#111B36] text-white transition-all duration-200 overflow-hidden ${
            scrolled ? 'max-h-0 opacity-0' : 'max-h-12 opacity-100'
          }`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-5 min-w-0">
              <a
                href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-1.5 text-white/90 hover:text-[#E1601C] transition-colors whitespace-nowrap shrink-0"
              >
                <Phone className="w-3.5 h-3.5 text-[#E1601C]" aria-hidden="true" />
                <span className="tabular-nums">{settings.phone}</span>
              </a>
              <a
                href={`mailto:${settings.email}`}
                className="hidden sm:inline-flex items-center gap-1.5 text-white/90 hover:text-[#E1601C] transition-colors whitespace-nowrap shrink-0"
              >
                <Mail className="w-3.5 h-3.5 text-[#E1601C]" aria-hidden="true" />
                <span>{settings.email}</span>
              </a>
            </div>

            <div className="hidden lg:block font-label text-[10px] tracking-[0.24em] text-white/80 truncate">
              {settings.topBarLabel}
            </div>

            <div className="flex items-center gap-3 shrink-0">
              {visibleSocial.map((soc) => (
                <a
                  key={soc.id}
                  href={soc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`AITM on ${soc.platform}`}
                  className="text-white/80 hover:text-[#E1601C] transition-colors p-1"
                >
                  <SocialIcon platform={soc.platform} className="w-3.5 h-3.5" />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Main White Navigation Bar */}
        <div
          className={`bg-white border-b border-[#1A2545]/10 transition-all duration-200 ${
            scrolled ? 'shadow-md py-2' : 'py-3.5'
          }`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-6">
            <Link to="/" aria-label={settings.orgName} className="shrink-0">
              <BrandLogo settings={settings} />
            </Link>

            <nav aria-label="Primary navigation" className="hidden xl:flex items-center gap-6">
              {visibleNav.map((item) => {
                const isActive =
                  item.path === '/'
                    ? location.pathname === '/'
                    : location.pathname.startsWith(item.path);
                return (
                  <Link
                    key={item.id}
                    to={item.path}
                    className={`relative py-2 text-sm font-medium tracking-[0.04em] whitespace-nowrap shrink-0 transition-colors ${
                      isActive ? 'text-[#1A2545]' : 'text-[#6B7080] hover:text-[#1A2545]'
                    }`}
                  >
                    {item.label}
                    {isActive && (
                      <motion.span
                        layoutId="aitm-nav-underline"
                        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                        className="absolute left-0 right-0 bottom-0 h-[2.5px] bg-[#E1601C]"
                      />
                    )}
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-3 shrink-0">
              <Link
                to={settings.enquireButtonLink || '/contact'}
                className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 bg-[#E1601C] hover:bg-[#C95214] text-white text-xs font-medium uppercase tracking-[0.14em] rounded-[3px] whitespace-nowrap shrink-0 transition-all duration-200 hover:-translate-y-[1px] min-h-[40px]"
              >
                {settings.enquireButtonLabel || 'ENQUIRE NOW'}
              </Link>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="xl:hidden inline-flex items-center justify-center w-11 h-11 rounded-[3px] border border-[#1A2545]/20 text-[#1A2545] hover:bg-[#F8F7F5]"
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Global News / Latest Program Ticker */}
        {tickerItems.length > 0 && (
          <div className="bg-[#F8F7F5] border-b border-[#1A2545]/10 overflow-hidden">
            <div className="max-w-7xl mx-auto flex items-center">
              <div className="bg-[#1A2545] text-white px-3.5 py-2 font-label text-[10px] tracking-[0.22em] shrink-0 z-10">
                UPDATES
              </div>
              <div className="overflow-hidden flex-1 py-2">
                <div className="animate-aitm-ticker items-center">
                  {[...tickerItems, ...tickerItems].map((item, idx) => (
                    <Link
                      key={`${item.id}-${idx}`}
                      to={`/news/${item.slug}`}
                      className="inline-flex items-center gap-3 px-6 text-xs sm:text-sm text-[#1A2545] hover:text-[#E1601C] transition-colors whitespace-nowrap shrink-0"
                    >
                      <span className="font-label text-[10px] text-[#E1601C] tracking-[0.2em]">
                        {item.category}
                      </span>
                      <span className="font-medium">{item.title}</span>
                      {item.location && (
                        <span className="text-[#6B7080] hidden sm:inline">· {item.location}</span>
                      )}
                      <span aria-hidden="true" className="text-[#1A2545]/25 ml-3">
                        /
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Mobile Full-Screen Navy Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-[110] bg-[#111B36] text-white flex flex-col justify-between p-6 overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <BrandLogo settings={settings} reversed />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="w-11 h-11 inline-flex items-center justify-center rounded-[3px] border border-white/25 text-white hover:border-[#E1601C] hover:text-[#E1601C]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav aria-label="Mobile navigation" className="my-8 flex flex-col gap-1">
              {visibleNav.map((item, i) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.04 * i, duration: 0.25 }}
                >
                  <Link
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center justify-between py-3.5 border-b border-white/10 font-display text-3xl font-bold tracking-wide ${
                      location.pathname === item.path ? 'text-[#E1601C]' : 'text-white hover:text-[#E1601C]'
                    }`}
                  >
                    <span>{item.label}</span>
                    <ChevronRight className="w-5 h-5 opacity-60" />
                  </Link>
                </motion.div>
              ))}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.04 * visibleNav.length, duration: 0.25 }}
                className="pt-4"
              >
                <Link
                  to="/apply"
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex w-full items-center justify-center py-3.5 bg-[#E1601C] text-white font-medium uppercase tracking-[0.16em] text-sm rounded-[3px]"
                >
                  {settings.enquireButtonLabel || 'ENQUIRE NOW'}
                </Link>
              </motion.div>
            </nav>

            <div className="grid grid-cols-2 gap-3 pt-4 border-t border-white/15">
              <a
                href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                className="flex items-center justify-center gap-2 py-3.5 rounded-[3px] border border-white/25 text-sm font-medium text-white hover:border-[#E1601C]"
              >
                <Phone className="w-4 h-4 text-[#E1601C]" />
                <span>Call Office</span>
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 py-3.5 rounded-[3px] bg-white text-[#1A2545] text-sm font-medium hover:bg-[#F8F7F5]"
              >
                <MessageCircle className="w-4 h-4 text-[#E1601C]" />
                <span>WhatsApp</span>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content with Subtle Diagonal Page Wipe */}
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Global Deep Navy Footer */}
      <footer className="bg-[#111B36] text-white border-t-4 border-[#E1601C]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
            {/* Brand Column */}
            <div className="lg:col-span-4 space-y-5">
              <BrandLogo settings={settings} reversed />
              <p className="font-display text-lg font-bold tracking-wide text-white leading-snug">
                {settings.primaryTagline}
              </p>
              <p className="text-sm text-white/75 leading-relaxed font-light">
                {settings.footerAbout}
              </p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-label tracking-[0.22em] text-[#E1601C] pt-1">
                {settings.footerBadges.map((badge, i) => (
                  <React.Fragment key={badge}>
                    {i > 0 && <span aria-hidden="true" className="text-white/30">·</span>}
                    <span>{badge}</span>
                  </React.Fragment>
                ))}
              </div>
              <div className="flex items-center gap-3 pt-2">
                {visibleSocial.map((soc) => (
                  <a
                    key={soc.id}
                    href={soc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={soc.platform}
                    className="w-9 h-9 rounded-[3px] border border-white/20 flex items-center justify-center text-white/80 hover:border-[#E1601C] hover:bg-[#E1601C] hover:text-white transition-colors"
                  >
                    <SocialIcon platform={soc.platform} className="w-4 h-4" />
                  </a>
                ))}
              </div>
            </div>

            {/* Quick Links */}
            <div className="lg:col-span-2">
              <h3 className="font-display text-base font-bold tracking-[0.12em] text-white mb-5">
                QUICK LINKS
              </h3>
              <ul className="space-y-2.5 text-sm text-white/75">
                {settings.footerQuickLinks.map((link) => (
                  <li key={link.id}>
                    <Link
                      to={link.path}
                      className="hover:text-[#E1601C] transition-colors inline-flex items-center gap-1.5"
                    >
                      <span className="w-1 h-1 bg-[#E1601C] inline-block" />
                      <span>{link.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Programs */}
            <div className="lg:col-span-3">
              <h3 className="font-display text-base font-bold tracking-[0.12em] text-white mb-5">
                SKILLING PROGRAMS
              </h3>
              <ul className="space-y-2.5 text-sm text-white/75">
                {programs
                  .filter((p) => p.visible)
                  .slice(0, 6)
                  .map((p) => (
                    <li key={p.id}>
                      <Link
                        to={`/programs/${p.slug}`}
                        className="hover:text-[#E1601C] transition-colors inline-flex items-center gap-1.5"
                      >
                        <span className="w-1 h-1 bg-[#E1601C] inline-block" />
                        <span>{p.name}</span>
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>

            {/* Contact & Official Documents */}
            <div className="lg:col-span-3 space-y-6">
              <div>
                <h3 className="font-display text-base font-bold tracking-[0.12em] text-white mb-5">
                  HEAD OFFICE
                </h3>
                <div className="space-y-3 text-sm text-white/75">
                  {headOffice && <p className="leading-relaxed">{headOffice.address}</p>}
                  <a
                    href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                    className="flex items-center gap-2 hover:text-[#E1601C] transition-colors"
                  >
                    <Phone className="w-4 h-4 text-[#E1601C] shrink-0" />
                    <span className="tabular-nums">{settings.phone}</span>
                  </a>
                  <a
                    href={`mailto:${settings.email}`}
                    className="flex items-center gap-2 hover:text-[#E1601C] transition-colors"
                  >
                    <Mail className="w-4 h-4 text-[#E1601C] shrink-0" />
                    <span>{settings.email}</span>
                  </a>
                  <p className="flex items-center gap-2 text-xs text-white/65">
                    <Clock className="w-3.5 h-3.5 text-[#E1601C] shrink-0" />
                    <span>{settings.hours}</span>
                  </p>
                </div>
              </div>

              <div>
                <h4 className="font-label text-[10px] tracking-[0.24em] text-white/60 mb-3">
                  KEY DOCUMENTS
                </h4>
                <ul className="space-y-1.5 text-xs text-white/75">
                  {documents
                    .filter((d) => d.visible)
                    .slice(0, 4)
                    .map((d) => (
                      <li key={d.id}>
                        <a
                          href={d.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:text-[#E1601C] inline-flex items-center gap-1.5 transition-colors"
                        >
                          <FileText className="w-3.5 h-3.5 text-[#E1601C] shrink-0" />
                          <span>{d.title}</span>
                        </a>
                      </li>
                    ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-14 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/60">
            <p>{settings.copyright}</p>
            <div className="flex items-center gap-6">
              <Link to="/privacy" className="hover:text-white transition-colors">
                Privacy Policy
              </Link>
              <Link to="/terms" className="hover:text-white transition-colors">
                Terms of Service
              </Link>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp & Back-to-Top Buttons */}
      <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2.5">
        <AnimatePresence>
          {showBackTop && (
            <motion.button
              type="button"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              aria-label="Back to top"
              className="w-11 h-11 rounded-[4px] bg-[#E1601C] hover:bg-[#C95214] text-white flex items-center justify-center shadow-lg transition-colors"
            >
              <ArrowUp className="w-5 h-5" />
            </motion.button>
          )}
        </AnimatePresence>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with AITM on WhatsApp"
          className="w-11 h-11 rounded-[4px] bg-[#1A2545] hover:bg-[#111B36] border border-[#E1601C] text-white flex items-center justify-center shadow-lg transition-colors"
        >
          <MessageCircle className="w-5 h-5 text-[#E1601C]" />
        </a>
      </div>
    </div>
  );
};
