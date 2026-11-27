import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useSpring, useInView } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { formatStatNumber } from '../utils/crypto';
import type { PageSeo, SiteSettings, OfficeLocation } from '../types/content';
import { BrandLogo } from './BrandMotifs';

/**
 * Custom desktop cursor: small orange dot + larger navy ring with lerp lag.
 * Expands and turns orange-outlined over interactive controls; displays "VIEW"
 * over gallery items and "DRAG" over sliders. Hidden on touch and reduced-motion.
 */
export const CustomCursor: React.FC = () => {
  const [enabled, setEnabled] = useState(false);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const [cursorMode, setCursorMode] = useState<'default' | 'pointer' | 'view' | 'drag'>('default');

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) return;

    setEnabled(true);
    document.body.classList.add('aitm-custom-cursor-active');

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let rafId = 0;

    const onMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX - 4}px, ${mouseY - 4}px, 0)`;
      }
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest('[data-cursor="view"]')) {
        setCursorMode('view');
      } else if (target.closest('[data-cursor="drag"]')) {
        setCursorMode('drag');
      } else if (target.closest('a, button, input, select, textarea, [role="button"]')) {
        setCursorMode('pointer');
      } else {
        setCursorMode('default');
      }
    };

    const tick = () => {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      document.body.classList.remove('aitm-custom-cursor-active');
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(rafId);
    };
  }, []);

  if (!enabled) return null;

  const isExpanded = cursorMode !== 'default';
  const label = cursorMode === 'view' ? 'VIEW' : cursorMode === 'drag' ? 'DRAG' : '';

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[200] hidden lg:block">
      <div
        ref={dotRef}
        className={`fixed top-0 left-0 w-2 h-2 rounded-full bg-[#E1601C] transition-opacity duration-150 ${
          label ? 'opacity-0' : 'opacity-100'
        }`}
        style={{ willChange: 'transform' }}
      />
      <div
        ref={ringRef}
        className={`fixed top-0 left-0 -ml-5 -mt-5 rounded-full flex items-center justify-center transition-[width,height,margin,border-color,background-color] duration-200 ${
          label
            ? 'w-14 h-14 -ml-7 -mt-7 bg-[#1A2545] border-2 border-[#E1601C] text-white'
            : isExpanded
            ? 'w-11 h-11 -ml-[22px] -mt-[22px] border-2 border-[#E1601C] bg-[#E1601C]/10'
            : 'w-9 h-9 -ml-[18px] -mt-[18px] border border-[#1A2545]/70'
        }`}
        style={{ willChange: 'transform' }}
      >
        {label && <span className="font-label text-[9px] tracking-[0.2em] text-white">{label}</span>}
      </div>
    </div>
  );
};

/**
 * Thin orange scroll progress bar at the very top of the viewport.
 */
export const ScrollProgress: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });
  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[3px] bg-[#E1601C] origin-left z-[100]"
      style={{ scaleX }}
    />
  );
};

/**
 * First-load institutional splash loader (max ~0.9s) with AITM logo and filling orange line.
 */
export const SplashLoader: React.FC<{ settings: SiteSettings }> = ({ settings }) => {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    if (sessionStorage.getItem('aitm_splash_seen') === '1') return false;
    return true;
  });

  useEffect(() => {
    if (!visible) return;
    sessionStorage.setItem('aitm_splash_seen', '1');
    const t = window.setTimeout(() => setVisible(false), 880);
    return () => window.clearTimeout(t);
  }, [visible]);

  if (!visible) return null;

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: 0 }}
      transition={{ delay: 0.65, duration: 0.25, ease: 'easeOut' }}
      className="fixed inset-0 z-[150] bg-[#111B36] flex flex-col items-center justify-center px-6"
    >
      <BrandLogo settings={settings} reversed />
      <div className="mt-6 w-56 h-[3px] bg-white/15 overflow-hidden">
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="h-full bg-[#E1601C] origin-left"
        />
      </div>
      <p className="mt-4 font-label text-[10px] text-white/70 tracking-[0.28em] text-center">
        {settings.shortName} · THREE DECADES OF EXCELLENCE
      </p>
    </motion.div>
  );
};

/**
 * Brand Button with subtle magnetic cursor pull (within ~40px), strict 0-4px border radius,
 * zero gradients, 2px lift and sliding arrow on hover.
 */
export const MagneticButton: React.FC<{
  to?: string;
  href?: string;
  onClick?: () => void;
  type?: 'button' | 'submit';
  variant?: 'primary' | 'secondary' | 'outline-white';
  children: React.ReactNode;
  className?: string;
  showArrow?: boolean;
  disabled?: boolean;
}> = ({
  to,
  href,
  onClick,
  type = 'button',
  variant = 'primary',
  children,
  className = '',
  showArrow = true,
  disabled = false,
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (disabled || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = Math.max(-8, Math.min(8, (e.clientX - cx) * 0.16));
    const dy = Math.max(-5, Math.min(5, (e.clientY - cy) * 0.16));
    setOffset({ x: dx, y: dy });
  };

  const reset = () => setOffset({ x: 0, y: 0 });

  const base =
    'group inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-[3px] font-medium text-sm uppercase tracking-[0.12em] whitespace-nowrap shrink-0 transition-all duration-200 hover:-translate-y-[2px] disabled:opacity-50 disabled:pointer-events-none min-h-[44px]';

  const variantStyle =
    variant === 'primary'
      ? 'bg-[#E1601C] text-white hover:bg-[#C95214]'
      : variant === 'outline-white'
      ? 'border border-white text-white hover:bg-white hover:text-[#1A2545]'
      : 'border border-[#1A2545] text-[#1A2545] bg-transparent hover:bg-[#1A2545] hover:text-white';

  const inner = (
    <>
      <span>{children}</span>
      {showArrow && (
        <ArrowRight
          className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1 shrink-0"
          aria-hidden="true"
        />
      )}
    </>
  );

  const isExternal = href || (to && (to.startsWith('http') || to.startsWith('tel:') || to.startsWith('mailto:')));

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={reset}
      style={{
        transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
        transition: 'transform 180ms ease-out',
      }}
      className="inline-block"
    >
      {isExternal ? (
        <a
          href={href || to}
          target={(href || to)?.startsWith('http') ? '_blank' : undefined}
          rel={(href || to)?.startsWith('http') ? 'noopener noreferrer' : undefined}
          className={`${base} ${variantStyle} ${className}`}
        >
          {inner}
        </a>
      ) : to ? (
        <Link to={to} className={`${base} ${variantStyle} ${className}`}>
          {inner}
        </Link>
      ) : (
        <button type={type} onClick={onClick} disabled={disabled} className={`${base} ${variantStyle} ${className}`}>
          {inner}
        </button>
      )}
    </div>
  );
};

/**
 * Card with subtle 3D tilt (max 6 deg), cursor sheen, and orange top-border growing from left.
 */
export const TiltCard: React.FC<{
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}> = ({ children, className = '', onClick }) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, mx: 50, my: 50, hovering: false });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const ry = (x - 0.5) * 9; // max ~4.5 deg
    const rx = (0.5 - y) * 9;
    setTilt({ rx, ry, mx: x * 100, my: y * 100, hovering: true });
  };

  const handleLeave = () => setTilt({ rx: 0, ry: 0, mx: 50, my: 50, hovering: false });

  return (
    <div
      ref={cardRef}
      onClick={onClick}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{
        transform: tilt.hovering
          ? `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`
          : 'perspective(900px) rotateX(0deg) rotateY(0deg)',
        transition: tilt.hovering ? 'transform 120ms ease-out' : 'transform 280ms ease-out',
      }}
      className={`group relative overflow-hidden ${className}`}
    >
      {/* Growing orange top border */}
      <span
        aria-hidden="true"
        className="absolute top-0 left-0 right-0 h-[3px] bg-[#E1601C] scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-300 z-20"
      />
      {/* Subtle sheen following cursor */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-200 z-10"
        style={{
          opacity: tilt.hovering ? 1 : 0,
          background: `radial-gradient(280px circle at ${tilt.mx}% ${tilt.my}%, rgba(225,96,28,0.06), transparent 70%)`,
        }}
      />
      {children}
    </div>
  );
};

/**
 * Dark navy section with subtle cursor-following radial spotlight.
 */
export const SpotlightSection: React.FC<{
  children: React.ReactNode;
  className?: string;
  id?: string;
}> = ({ children, className = '', id }) => {
  const ref = useRef<HTMLElement | null>(null);
  const [pos, setPos] = useState({ x: 50, y: 50, active: false });

  const onMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    setPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  };

  return (
    <section
      id={id}
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={() => setPos((p) => ({ ...p, active: false }))}
      className={`relative overflow-hidden ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: pos.active ? 1 : 0,
          background: `radial-gradient(520px circle at ${pos.x}px ${pos.y}px, rgba(255,255,255,0.06), transparent 65%)`,
        }}
      />
      <div className="relative z-10">{children}</div>
    </section>
  );
};

/**
 * Animated count-up statistic number on scroll.
 */
export const CountUpNumber: React.FC<{
  target: number;
  suffix?: string;
  format?: 'indian' | 'standard';
}> = ({ target, suffix = '', format = 'standard' }) => {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setValue(target);
      return;
    }
    const duration = 1200;
    const start = performance.now();
    let raf = 0;

    const frame = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) {
        raf = requestAnimationFrame(frame);
      }
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [inView, target]);

  return (
    <span ref={ref} className="tabular-nums">
      {formatStatNumber(value, format)}
      {suffix}
    </span>
  );
};

/**
 * Dynamic SEO metadata + EducationalOrganization JSON-LD manager.
 */
export const SeoHead: React.FC<{
  seo?: Partial<PageSeo>;
  settings: SiteSettings;
  headOffice?: OfficeLocation;
}> = ({ seo, settings, headOffice }) => {
  useEffect(() => {
    const title = seo?.title || settings.seoDefaults.title || settings.orgName;
    const description = seo?.description || settings.seoDefaults.description;
    document.title = title;

    const setMeta = (selector: string, attr: 'name' | 'property', key: string, value: string) => {
      let el = document.querySelector(selector) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', value);
    };

    setMeta('meta[name="description"]', 'name', 'description', description);
    setMeta('meta[property="og:title"]', 'property', 'og:title', title);
    setMeta('meta[property="og:description"]', 'property', 'og:description', description);
    if (seo?.ogImage || settings.seoDefaults.ogImage) {
      setMeta(
        'meta[property="og:image"]',
        'property',
        'og:image',
        seo?.ogImage || settings.seoDefaults.ogImage || ''
      );
    }

    if (settings.faviconUrl) {
      let link = document.querySelector('link[rel="icon"]') as HTMLLinkElement | null;
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      link.href = settings.faviconUrl;
    }

    // JSON-LD EducationalOrganization schema
    const ldId = 'aitm-json-ld';
    let script = document.getElementById(ldId) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = ldId;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'EducationalOrganization',
      name: settings.orgName,
      alternateName: settings.shortName,
      url: 'https://www.abhinavinst.com',
      logo: settings.logoNormal.url,
      description,
      telephone: settings.phone,
      email: settings.email,
      address: headOffice
        ? {
            '@type': 'PostalAddress',
            streetAddress: headOffice.address,
            addressLocality: 'Thane West',
            addressRegion: 'Maharashtra',
            postalCode: '400602',
            addressCountry: 'IN',
          }
        : undefined,
      sameAs: settings.socialLinks.filter((s) => s.visible && s.url).map((s) => s.url),
    };
    script.textContent = JSON.stringify(jsonLd);
  }, [seo, settings, headOffice]);

  return null;
};
