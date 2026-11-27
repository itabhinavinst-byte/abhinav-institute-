import React, { useState, useEffect } from 'react';
import type { SiteSettings } from '../types/content';

/**
 * Motif 1: Layered sinusoidal SVG waves — Brand Navy (larger, primary) + Brand Orange (smaller, secondary) on White.
 * Used exclusively in Home Hero and wide banners. Supports subtle mouse parallax.
 */
export const WaveMotif: React.FC<{ parallaxX?: number; parallaxY?: number; className?: string }> = ({
  parallaxX = 0,
  parallaxY = 0,
  className = '',
}) => {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none overflow-hidden ${className}`}
    >
      <svg
        viewBox="0 0 1440 220"
        preserveAspectRatio="none"
        className="w-[106%] -ml-[3%] h-full"
        fill="none"
      >
        <g
          style={{
            transform: `translate3d(${parallaxX * 14}px, ${parallaxY * 8}px, 0)`,
            transition: 'transform 220ms ease-out',
          }}
          className="animate-wave-slow"
        >
          <path
            d="M0,124 C240,188 480,46 720,114 C960,182 1200,52 1440,112 L1440,220 L0,220 Z"
            fill="#1A2545"
            fillOpacity="0.08"
          />
          <path
            d="M0,152 C280,104 540,204 820,148 C1080,96 1280,174 1440,142 L1440,220 L0,220 Z"
            fill="#1A2545"
            fillOpacity="0.14"
          />
        </g>
        <g
          style={{
            transform: `translate3d(${-parallaxX * 20}px, ${parallaxY * 12}px, 0)`,
            transition: 'transform 260ms ease-out',
          }}
          className="animate-wave-slower"
        >
          <path
            d="M0,178 C320,136 620,210 940,164 C1160,132 1320,182 1440,168"
            stroke="#E1601C"
            strokeWidth="3.5"
            strokeOpacity="0.72"
            fill="none"
          />
          <path
            d="M0,192 C360,158 680,216 1020,176 C1220,152 1340,196 1440,184 L1440,220 L0,220 Z"
            fill="#E1601C"
            fillOpacity="0.12"
          />
        </g>
      </svg>
    </div>
  );
};

/**
 * Motif 2: Bold diagonal geometric split — Navy triangle in one corner, Orange triangle in opposite corner on White.
 * Used for inner page banners and CTA panels. Always diagonal, never horizontal/vertical.
 */
export const DiagonalSlashMotif: React.FC<{ variant?: 'banner' | 'cta' }> = ({ variant = 'banner' }) => {
  if (variant === 'cta') {
    return (
      <div aria-hidden="true" className="pointer-events-none select-none absolute inset-0 overflow-hidden">
        <svg viewBox="0 0 1440 420" preserveAspectRatio="none" className="w-full h-full">
          <polygon points="0,0 260,0 0,340" fill="#1A2545" />
          <polygon points="1440,420 1160,420 1440,110" fill="#E1601C" />
          <polygon points="1440,420 1245,420 1440,205" fill="#111B36" fillOpacity="0.22" />
        </svg>
      </div>
    );
  }
  return (
    <div aria-hidden="true" className="pointer-events-none select-none absolute inset-0 overflow-hidden">
      <svg viewBox="0 0 1440 320" preserveAspectRatio="none" className="w-full h-full">
        <polygon points="1160,0 1440,0 1440,320 1040,320" fill="#1A2545" />
        <polygon points="1120,0 1168,0 1048,320 1000,320" fill="#E1601C" />
        <polygon points="0,320 110,320 0,215" fill="#E1601C" fillOpacity="0.92" />
      </svg>
    </div>
  );
};

/**
 * Motif 3: 45° Orange diagonal stripe / hatch (15-30% opacity) restricted to small accent zones.
 */
export const OrangeHatchAccent: React.FC<{ className?: string }> = ({ className = 'w-28 h-28' }) => (
  <div aria-hidden="true" className={`aitm-orange-hatch pointer-events-none select-none ${className}`} />
);

/**
 * Resilient institutional image component.
 * Never renders stock photos or broken images.
 * When empty or failed, renders the branded Off-White placeholder with faint orange hatch corner
 * and "UPLOAD PHOTO FROM ADMIN".
 */
export const BrandImage: React.FC<{
  src?: string;
  alt: string;
  label?: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
}> = ({ src, alt, label, className = '', imgClassName = 'w-full h-full object-cover', priority = false }) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt || 'Upload photo from admin'}
        className={`relative bg-[#F8F7F5] border border-[#1A2545]/10 flex flex-col items-center justify-center text-center p-6 overflow-hidden ${className}`}
      >
        <div
          aria-hidden="true"
          className="absolute top-0 right-0 w-20 h-20 aitm-orange-hatch-subtle"
          style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%)' }}
        />
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-0 w-10 h-1 bg-[#E1601C]"
        />
        <span className="font-label text-[10px] text-[#6B7080] tracking-[0.22em]">
          UPLOAD PHOTO FROM ADMIN
        </span>
        {label && (
          <span className="mt-2 font-display text-sm font-bold text-[#1A2545] tracking-wider">
            {label}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#F8F7F5] ${className}`}>
      <img
        src={src}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={imgClassName}
      />
    </div>
  );
};

/**
 * Official AITM Logo component adhering strictly to Brand Guidelines v2.1:
 * - Minimum width 120px on desktop, clear space around it
 * - Reversed version on navy/dark; normal version on white/off-white
 * - Never stretched, rotated, or shadowed
 * - Fallback: Clean Barlow Condensed 800 wordmark "AITM" with small orange bar
 */
export const BrandLogo: React.FC<{
  settings: SiteSettings;
  reversed?: boolean;
  className?: string;
}> = ({ settings, reversed = false, className = '' }) => {
  const [imgError, setImgError] = useState(false);
  const logoObj = reversed ? settings.logoReversed : settings.logoNormal;

  useEffect(() => {
    setImgError(false);
  }, [logoObj?.url]);

  const showWordmark = !logoObj?.url || imgError;

  return (
    <div className={`inline-flex flex-col items-start shrink-0 ${className}`}>
      {showWordmark ? (
        <div className="inline-flex items-center gap-2.5 min-w-[120px]">
          <span className="w-1.5 h-8 bg-[#E1601C] inline-block shrink-0" />
          <div className="leading-none">
            <span
              className={`font-display font-extrabold text-3xl tracking-[0.06em] block ${
                reversed ? 'text-white' : 'text-[#1A2545]'
              }`}
            >
              {settings.shortName || 'AITM'}
            </span>
          </div>
        </div>
      ) : (
        <div
          className={`inline-flex items-center min-w-[120px] ${
            reversed ? 'bg-white px-3 py-1.5 rounded-[2px]' : ''
          }`}
        >
          <img
            src={logoObj.url}
            alt={logoObj.alt || settings.shortName || 'AITM Logo'}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-11 md:h-12 w-auto max-w-[190px] object-contain"
          />
        </div>
      )}
      {settings.showLogoSubline && settings.logoSubline && (
        <span
          className={`text-[10px] tracking-[0.16em] uppercase mt-1 ${
            reversed ? 'text-white/75' : 'text-[#6B7080]'
          }`}
        >
          {settings.logoSubline}
        </span>
      )}
    </div>
  );
};
