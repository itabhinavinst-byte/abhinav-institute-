import React, { useState } from 'react';
import { MapPin, Users, Building2 } from 'lucide-react';
import type { IndiaStateReach } from '../types/content';

export const IndiaReachMap: React.FC<{
  regions: IndiaStateReach[];
  totalLabel: string;
}> = ({ regions, totalLabel }) => {
  const visible = regions.filter((r) => r.visible);
  const [activeId, setActiveId] = useState<string>(visible[0]?.id || '');
  const activeRegion = visible.find((r) => r.id === activeId) || visible[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
      {/* Interactive Stylized Map of India */}
      <div className="lg:col-span-7 bg-white border border-[#1A2545]/12 p-6 sm:p-8 rounded-[3px] relative flex flex-col justify-between">
        <div className="flex items-center justify-between gap-4 border-b border-[#1A2545]/10 pb-4 mb-4">
          <div>
            <span className="font-label text-[10px] tracking-[0.24em] text-[#E1601C] block">
              VERIFIED REGIONAL FOOTPRINT
            </span>
            <p className="font-display text-2xl font-bold text-[#1A2545] mt-1">{totalLabel}</p>
          </div>
          <span className="text-xs text-[#6B7080] hidden sm:inline">Select a state marker</span>
        </div>

        <div className="relative w-full max-w-[440px] mx-auto aspect-[4/4.3]">
          {/* Simplified architectural silhouette of India */}
          <svg
            viewBox="0 0 400 430"
            className="w-full h-full"
            role="img"
            aria-label="Map of India showing AITM regional training centres"
          >
            <path
              d="M148,18 L182,16 L205,36 L220,56 L212,78 L236,96 L266,114 L298,118 L322,108 L345,112 L364,128 L354,152 L334,154 L322,174 L305,162 L292,184 L268,205 L242,235 L218,266 L194,306 L176,348 L158,396 L142,408 L128,384 L118,342 L106,304 L92,262 L72,226 L58,198 L40,180 L54,160 L72,158 L64,132 L88,108 L108,82 L124,52 Z"
              fill="#F8F7F5"
              stroke="#1A2545"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {/* Grid reference lines */}
            <line x1="20" y1="125" x2="380" y2="125" stroke="#1A2545" strokeOpacity="0.06" strokeDasharray="4 4" />
            <line x1="20" y1="220" x2="380" y2="220" stroke="#1A2545" strokeOpacity="0.06" strokeDasharray="4 4" />
            <line x1="20" y1="315" x2="380" y2="315" stroke="#1A2545" strokeOpacity="0.06" strokeDasharray="4 4" />
            <line x1="150" y1="15" x2="150" y2="415" stroke="#1A2545" strokeOpacity="0.06" strokeDasharray="4 4" />
            <line x1="250" y1="15" x2="250" y2="415" stroke="#1A2545" strokeOpacity="0.06" strokeDasharray="4 4" />

            {/* Connecting corridor lines between centres */}
            {visible.length > 1 &&
              visible.slice(1).map((reg) => {
                const origin = visible[0];
                return (
                  <line
                    key={`line-${reg.id}`}
                    x1={(origin.mapX / 100) * 400}
                    y1={(origin.mapY / 100) * 430}
                    x2={(reg.mapX / 100) * 400}
                    y2={(reg.mapY / 100) * 430}
                    stroke="#E1601C"
                    strokeOpacity="0.45"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                  />
                );
              })}

            {/* Interactive Markers */}
            {visible.map((reg) => {
              const cx = (reg.mapX / 100) * 400;
              const cy = (reg.mapY / 100) * 430;
              const isSelected = activeRegion?.id === reg.id;
              return (
                <g
                  key={reg.id}
                  onClick={() => setActiveId(reg.id)}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  aria-label={`${reg.state}: ${reg.candidatesTrained} candidates trained`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveId(reg.id);
                    }
                  }}
                >
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isSelected ? 18 : 13}
                    fill="#E1601C"
                    fillOpacity={isSelected ? 0.22 : 0.12}
                  />
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isSelected ? 8 : 6}
                    fill={isSelected ? '#E1601C' : '#1A2545'}
                    stroke="#FFFFFF"
                    strokeWidth="2.5"
                  />
                  <text
                    x={cx + 14}
                    y={cy + 4}
                    fill="#1A2545"
                    fontSize="12"
                    fontWeight="700"
                    fontFamily="Barlow Condensed, sans-serif"
                    letterSpacing="0.06em"
                  >
                    {reg.state.toUpperCase()}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* State Detail Cards */}
      <div className="lg:col-span-5 flex flex-col gap-4 justify-between">
        <div className="space-y-3">
          {visible.map((reg) => {
            const isSelected = activeRegion?.id === reg.id;
            return (
              <button
                key={reg.id}
                type="button"
                onClick={() => setActiveId(reg.id)}
                className={`w-full text-left p-5 rounded-[3px] border transition-all ${
                  isSelected
                    ? 'bg-[#1A2545] text-white border-[#1A2545]'
                    : 'bg-white text-[#1A2545] border-[#1A2545]/12 hover:border-[#E1601C]'
                }`}
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2.5">
                    <MapPin className={`w-4 h-4 ${isSelected ? 'text-[#E1601C]' : 'text-[#E1601C]'}`} />
                    <span className="font-display text-2xl font-bold tracking-wide">{reg.state}</span>
                  </div>
                  <span
                    className={`font-display text-2xl font-extrabold tabular-nums ${
                      isSelected ? 'text-[#E1601C]' : 'text-[#E1601C]'
                    }`}
                  >
                    {reg.candidatesTrained}
                  </span>
                </div>

                <div
                  className={`mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs ${
                    isSelected ? 'text-white/80' : 'text-[#6B7080]'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-[#E1601C]" />
                    <span>{reg.centersCount} Regional Centers</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-[#E1601C]" />
                    <span>{reg.candidatesTrained} candidates</span>
                  </span>
                </div>

                <div
                  className={`mt-3 pt-3 border-t text-xs tracking-wide ${
                    isSelected ? 'border-white/15 text-white/85' : 'border-[#1A2545]/10 text-[#1C1C1A]'
                  }`}
                >
                  {reg.cities.join(' · ')}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
