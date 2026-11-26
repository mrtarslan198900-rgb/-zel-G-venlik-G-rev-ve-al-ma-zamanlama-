import React from 'react';
import type { SecurityZone, ServiceVisualType } from '../types/security';

export function HeroShieldEmblem({ compact = false }: { compact?: boolean }) {
  return (
    <svg
      viewBox="0 0 260 240"
      className={compact ? 'w-24 h-24 drop-shadow-md' : 'w-56 h-52 sm:w-64 sm:h-60 drop-shadow-xl'}
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="shieldBodyGrad" x1="55" y1="26" x2="205" y2="205" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="55%" stopColor="#EBF5F4" />
          <stop offset="100%" stopColor="#CBE4E2" />
        </linearGradient>
        <linearGradient id="shieldInnerTeal" x1="88" y1="62" x2="174" y2="174" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#26BABA" />
          <stop offset="100%" stopColor="#0E7C7C" />
        </linearGradient>
        <linearGradient id="orbitTeal" x1="28" y1="120" x2="232" y2="155" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7FDADA" stopOpacity="0.1" />
          <stop offset="50%" stopColor="#1CA6A6" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#7FDADA" stopOpacity="0.1" />
        </linearGradient>
        <radialGradient id="pedestalGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#149B9B" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#149B9B" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Soft ground shadow & ambient glow */}
      <ellipse cx="130" cy="212" rx="76" ry="18" fill="url(#pedestalGlow)" />

      {/* Concentric orbital rings inspired by reference illustration */}
      <ellipse
        cx="130"
        cy="132"
        rx="106"
        ry="32"
        transform="rotate(-12 130 132)"
        stroke="url(#orbitTeal)"
        strokeWidth="2.5"
      />
      <ellipse
        cx="130"
        cy="136"
        rx="94"
        ry="26"
        transform="rotate(8 130 136)"
        stroke="#22B2B2"
        strokeOpacity="0.3"
        strokeWidth="1.5"
      />

      {/* Tactile outer white/pearl shield body */}
      <path
        d="M130 24C102 39 74 44 54 46C52 108 66 168 130 202C194 168 208 108 206 46C186 44 158 39 130 24Z"
        fill="url(#shieldBodyGrad)"
        stroke="#FFFFFF"
        strokeWidth="3"
      />

      {/* Inner beveled highlight */}
      <path
        d="M130 35C106 48 82 52 65 54C64 106 76 157 130 187C184 157 196 106 195 54C178 52 154 48 130 35Z"
        fill="#FFFFFF"
        fillOpacity="0.65"
        stroke="#C6E4E2"
        strokeWidth="1.5"
      />

      {/* Central teal badge crest */}
      <path
        d="M130 66C114 75 98 78 86 80C85 113 94 146 130 167C166 146 175 113 174 80C162 78 146 75 130 66Z"
        fill="url(#shieldInnerTeal)"
      />

      {/* Crisp checkmark / security cross emblem */}
      <path
        d="M113 117L125 129L149 102"
        stroke="#FFFFFF"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Subtle orbiting glass spheres */}
      <circle cx="42" cy="88" r="5" fill="#DDF3F2" stroke="#FFFFFF" strokeWidth="1.5" />
      <circle cx="218" cy="100" r="6" fill="#C7ECEA" stroke="#FFFFFF" strokeWidth="1.5" />
      <circle cx="192" cy="40" r="3.5" fill="#F8E2D4" stroke="#FFFFFF" strokeWidth="1" />
    </svg>
  );
}

export function ServiceIllustration({ type }: { type: ServiceVisualType }) {
  switch (type) {
    case 'guard':
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12" fill="none" aria-hidden="true">
          <rect x="10" y="10" width="44" height="44" rx="14" fill="#EAF6F5" />
          <path
            d="M32 14C25 18 19 19 15 20C15 34 19 46 32 52C45 46 49 34 49 20C45 19 39 18 32 14Z"
            fill="#FFFFFF"
            stroke="#149B9B"
            strokeWidth="2.2"
          />
          <path
            d="M32 22C28 24 24 25 21 25C21 33 24 41 32 45C40 41 43 33 43 25C40 25 36 24 32 22Z"
            fill="#149B9B"
          />
          <path d="M27.5 33.5L30.5 36.5L36.5 30" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'vip':
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12" fill="none" aria-hidden="true">
          <rect x="10" y="10" width="44" height="44" rx="14" fill="#FBF0E9" />
          <circle cx="32" cy="24" r="7" fill="#FFFFFF" stroke="#149B9B" strokeWidth="2.2" />
          <path
            d="M19 46C19 39 24.8 34 32 34C39.2 34 45 39 45 46"
            fill="#FFFFFF"
            stroke="#149B9B"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="44" cy="22" r="5" fill="#149B9B" />
          <path d="M42 22L43.5 23.5L46.5 20.5" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'cctv':
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12" fill="none" aria-hidden="true">
          <rect x="10" y="10" width="44" height="44" rx="14" fill="#EAF6F5" />
          <rect x="17" y="21" width="30" height="10" rx="5" fill="#FFFFFF" stroke="#149B9B" strokeWidth="2.2" />
          <path d="M20 31C20 38.7 25.4 45 32 45C38.6 45 44 38.7 44 31H20Z" fill="#149B9B" fillOpacity="0.18" stroke="#149B9B" strokeWidth="2.2" />
          <circle cx="32" cy="37" r="4.5" fill="#149B9B" />
          <circle cx="33.5" cy="35.5" r="1.3" fill="#FFFFFF" />
        </svg>
      );
    case 'patrol':
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12" fill="none" aria-hidden="true">
          <rect x="10" y="10" width="44" height="44" rx="14" fill="#EAF6F5" />
          <circle cx="32" cy="32" r="15" fill="#FFFFFF" stroke="#149B9B" strokeWidth="2" />
          <circle cx="32" cy="32" r="9" stroke="#149B9B" strokeOpacity="0.35" strokeWidth="2" />
          <path d="M32 32L42 23" stroke="#149B9B" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="32" cy="32" r="3" fill="#149B9B" />
          <circle cx="42" cy="23" r="2.5" fill="#D97745" />
        </svg>
      );
    case 'xray':
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12" fill="none" aria-hidden="true">
          <rect x="10" y="10" width="44" height="44" rx="14" fill="#EEF3F9" />
          <path d="M20 48V20C20 17.8 21.8 16 24 16H40C42.2 16 44 17.8 44 20V48" stroke="#149B9B" strokeWidth="2.4" strokeLinecap="round" />
          <rect x="24" y="21" width="16" height="27" rx="2" fill="#FFFFFF" stroke="#B7DFDD" strokeWidth="1.5" />
          <line x1="22" y1="33" x2="42" y2="33" stroke="#149B9B" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'audit':
      return (
        <svg viewBox="0 0 64 64" className="w-12 h-12" fill="none" aria-hidden="true">
          <rect x="10" y="10" width="44" height="44" rx="14" fill="#FBF0E9" />
          <rect x="20" y="16" width="24" height="32" rx="4" fill="#FFFFFF" stroke="#149B9B" strokeWidth="2.2" />
          <line x1="25" y1="25" x2="39" y2="25" stroke="#149B9B" strokeWidth="2" strokeLinecap="round" />
          <line x1="25" y1="32" x2="35" y2="32" stroke="#85C7C7" strokeWidth="2" strokeLinecap="round" />
          <path d="M26 39L29.5 42L37 36" stroke="#149B9B" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
}

interface FacilityPerimeterVisualProps {
  zones: SecurityZone[];
  selectedZoneId: string;
  onSelectZone: (zoneId: string) => void;
}

const ZONE_POSITIONS: Record<string, { x: number; y: number; angleLabel: string }> = {
  'zn-1': { x: 160, y: 52, angleLabel: 'Kuzey Ana Giriş' },
  'zn-2': { x: 254, y: 102, angleLabel: 'Kuzeydoğu Hat' },
  'zn-3': { x: 254, y: 204, angleLabel: 'Güney Otopark' },
  'zn-4': { x: 160, y: 254, angleLabel: 'Lobi & Turnike' },
  'zn-5': { x: 66, y: 204, angleLabel: 'Yükleme Rampası' },
  'zn-6': { x: 66, y: 102, angleLabel: 'İzleme Merkezi' },
};

export function FacilityPerimeterVisual({
  zones,
  selectedZoneId,
  onSelectZone,
}: FacilityPerimeterVisualProps) {
  return (
    <div className="relative flex items-center justify-center">
      <svg
        viewBox="0 0 320 306"
        className="w-full max-w-[300px] select-none"
        role="img"
        aria-label="Tesis çevre güvenlik bölgeleri haritası"
      >
        <defs>
          <radialGradient id="plinthOuter" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="65%" stopColor="#E1F2F1" />
            <stop offset="100%" stopColor="#BEE3E1" />
          </radialGradient>
          <linearGradient id="coreHubGrad" x1="120" y1="110" x2="200" y2="196" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#26BABA" />
            <stop offset="100%" stopColor="#0E7C7C" />
          </linearGradient>
        </defs>

        {/* Circular glass plinth matching reference Screen 5 */}
        <circle cx="160" cy="153" r="134" fill="url(#plinthOuter)" stroke="#FFFFFF" strokeWidth="4" />
        <circle cx="160" cy="153" r="112" fill="none" stroke="#149B9B" strokeOpacity="0.18" strokeWidth="1.5" strokeDasharray="5 5" />
        <circle cx="160" cy="153" r="68" fill="#FFFFFF" fillOpacity="0.72" stroke="#D1E8E6" strokeWidth="1.5" />

        {/* Connection spokes */}
        {zones.map((zone) => {
          const pos = ZONE_POSITIONS[zone.id];
          if (!pos) return null;
          const isSelected = zone.id === selectedZoneId;
          return (
            <line
              key={`line-${zone.id}`}
              x1="160"
              y1="153"
              x2={pos.x}
              y2={pos.y}
              stroke={isSelected ? '#149B9B' : '#B7D9D7'}
              strokeWidth={isSelected ? 3 : 1.5}
              strokeDasharray={zone.status === 'Uyarı' ? '4 3' : undefined}
            />
          );
        })}

        {/* Central Facility Core */}
        <circle cx="160" cy="153" r="40" fill="url(#coreHubGrad)" />
        <path
          d="M160 128C154 131.5 148.5 133 145 133.5C144.8 142 147.8 150 160 155.5C172.2 150 175.2 142 175 133.5C171.5 133 166 131.5 160 128Z"
          fill="#FFFFFF"
          fillOpacity="0.24"
          stroke="#FFFFFF"
          strokeWidth="1.8"
        />
        <text
          x="160"
          y="172"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="10"
          fontWeight="700"
          letterSpacing="0.06em"
        >
          MERKEZ
        </text>

        {/* Clickable Zone Nodes */}
        {zones.map((zone) => {
          const pos = ZONE_POSITIONS[zone.id];
          if (!pos) return null;
          const isSelected = zone.id === selectedZoneId;

          const fillColor =
            zone.status === 'Uyarı'
              ? '#D96B38'
              : zone.status === 'Kontrol Bekliyor'
                ? '#C68A1E'
                : '#149B9B';

          const bgRing =
            zone.status === 'Uyarı'
              ? '#FDECE4'
              : zone.status === 'Kontrol Bekliyor'
                ? '#FDF4E1'
                : '#FFFFFF';

          return (
            <g
              key={zone.id}
              onClick={() => onSelectZone(zone.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectZone(zone.id);
                }
              }}
              role="button"
              tabIndex={0}
              aria-label={`${zone.name} (${zone.code}) — Durum: ${zone.status}`}
              className="cursor-pointer focus:outline-none"
            >
              {isSelected && (
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r="30"
                  fill="none"
                  stroke={fillColor}
                  strokeWidth="2.5"
                  strokeOpacity="0.45"
                />
              )}
              <circle
                cx={pos.x}
                cy={pos.y}
                r="23"
                fill={isSelected ? fillColor : bgRing}
                stroke={fillColor}
                strokeWidth="2.5"
              />
              <text
                x={pos.x}
                y={pos.y + 4}
                textAnchor="middle"
                fill={isSelected ? '#FFFFFF' : '#102325'}
                fontSize="12"
                fontWeight="700"
              >
                {zone.code}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
