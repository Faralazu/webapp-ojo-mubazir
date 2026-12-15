import React from 'react';
import { SIDOARJO_HUBS } from '../../data/sidoarjoHubs';
import { buildRouteArcCoordinates } from '../../engine/geoUtils';
import type { LocationHub, MapFilter, RescueMission, SurplusBatch } from '../../types/domain';
import { isCriticalTtl } from '../../utils/formatters';

interface Props {
  selectedHubId: string | null;
  onSelectHub: (hubId: string) => void;
  batches: SurplusBatch[];
  missions: RescueMission[];
  mapFilter: MapFilter;
  now: number;
  fallbackReason?: string | null;
}

// Koordinat skematik 2.5D Sidoarjo dengan jarak lega agar bangunan & label pusat kota tidak bertumpuk
const HUB_ISO_COORDS: Record<string, { x: number; y: number }> = {
  'hub-posko-taman': { x: 350, y: 112 },
  'hub-waru': { x: 635, y: 98 },
  'hub-gedangan': { x: 605, y: 175 },
  'hub-krian': { x: 135, y: 240 },
  'hub-posko-buduran': { x: 585, y: 248 },
  'hub-alun-alun': { x: 465, y: 245 },
  'hub-gading-fajar': { x: 325, y: 295 },
  'hub-larangan': { x: 485, y: 332 },
  'hub-posko-candi': { x: 395, y: 404 },
  'hub-posko-banjarasri': { x: 635, y: 408 },
  'hub-posko-kedungbanteng': { x: 505, y: 465 },
  'hub-porong': { x: 345, y: 472 },
  'hub-tpa-jabon': { x: 745, y: 486 }
};

function projectHubPos(hubId: string): { x: number; y: number } {
  return HUB_ISO_COORDS[hubId] ?? { x: 430, y: 280 };
}

function hubFillPalette(kind: LocationHub['kind']): { top: string; left: string; right: string } {
  if (kind === 'landfill') {
    return { top: '#BA3228', left: '#8F2D25', right: '#5C2622' };
  }
  if (kind === 'pantry' || kind === 'flood_post') {
    return { top: '#1F7A70', left: '#0D5C54', right: '#09423C' };
  }
  return { top: '#E29E2B', left: '#C88212', right: '#8E5A09' };
}

export const SidoarjoIsometricFallback: React.FC<Props> = ({
  selectedHubId,
  onSelectHub,
  batches,
  missions,
  mapFilter,
  now,
  fallbackReason
}) => {
  const activeBatchesByHub = new Map<string, SurplusBatch[]>();
  for (const b of batches) {
    if (b.status === 'expired' || b.status === 'delivered') continue;
    if (mapFilter === 'thrift' && b.channel !== 'thrift') continue;
    if (mapFilter === 'donation' && b.channel !== 'donation') continue;
    if (mapFilter === 'critical' && !isCriticalTtl(b.expiresAt, now)) continue;
    const arr = activeBatchesByHub.get(b.hubId) ?? [];
    arr.push(b);
    activeBatchesByHub.set(b.hubId, arr);
  }

  const kaliSurabaya = '80,122 250,104 470,96 710,88';
  const kaliPorong = '80,505 280,498 520,510 780,528';
  const arteriDelta = '635,98 605,175 585,248 485,332 395,404 345,472';

  const openOrActiveMissions = missions.filter(
    (m) => m.status === 'open' || m.status === 'accepted' || m.status === 'picked_up'
  );

  // Urutkan berdasar Y sehingga bangunan di selatan merender di atas bangunan utara secara alami
  const sortedHubs = [...SIDOARJO_HUBS].sort(
    (a, b) => projectHubPos(a.id).y - projectHubPos(b.id).y
  );

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#E9F0EE]">
      {fallbackReason && (
        <div className="absolute left-3 top-14 z-10 rounded-lg border border-delta-border bg-atlas-white/95 px-3 py-1.5 text-xs text-delta-ink shadow-sm">
          {fallbackReason}
        </div>
      )}

      <svg
        viewBox="0 0 860 560"
        className="h-full w-full select-none"
        role="img"
        aria-label="Peta Vektor 2.5D Kabupaten Sidoarjo"
      >
        <defs>
          <pattern id="deltaGrid" width="36" height="36" patternUnits="userSpaceOnUse">
            <path d="M 36 0 L 0 0 0 36" fill="none" stroke="#D5E0DD" strokeWidth="0.7" />
          </pattern>
        </defs>

        <rect width="860" height="560" fill="#EDF3F1" />
        <rect width="860" height="560" fill="url(#deltaGrid)" opacity="0.65" />

        {/* Wilayah pesisir timur */}
        <path
          d="M 725 40 C 760 150, 785 300, 810 535 L 860 535 L 860 40 Z"
          fill="#DCEAE8"
        />
        <text x="765" y="265" fill="#516460" fontSize="11" fontWeight="600">
          Selat Madura
        </text>

        {/* Sungai Kali Surabaya & Kali Porong */}
        <polyline
          points={kaliSurabaya}
          fill="none"
          stroke="#B9D7D5"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <polyline
          points={kaliPorong}
          fill="none"
          stroke="#B9D7D5"
          strokeWidth="14"
          strokeLinecap="round"
        />

        {/* Jalan Arteri Sidoarjo */}
        <polyline
          points={arteriDelta}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <polyline
          points={arteriDelta}
          fill="none"
          stroke="#C8D6D3"
          strokeWidth="2.5"
          strokeDasharray="6 6"
        />

        {/* Garis Rute Pengantaran Aktif */}
        {openOrActiveMissions.map((m) => {
          const pts = [
            ...m.stops.map((s) => projectHubPos(s.hubId)),
            projectHubPos(m.targetHubId)
          ];
          const arc = buildRouteArcCoordinates(
            pts.map((p) => ({ lat: p.y, lng: p.x }))
          ).map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`);
          const isAccepted = m.status === 'accepted' || m.status === 'picked_up';
          return (
            <polyline
              key={m.id}
              points={arc.join(' ')}
              fill="none"
              stroke={isAccepted ? '#0D5C54' : '#3C8B82'}
              strokeWidth={isAccepted ? 3.5 : 2.2}
              strokeDasharray={isAccepted ? undefined : '6 5'}
              strokeLinecap="round"
              opacity={isAccepted ? 0.95 : 0.72}
            />
          );
        })}

        {/* Bangunan 3D Isometrik Tiap Lokasi */}
        {sortedHubs.map((hub) => {
          const { x, y } = projectHubPos(hub.id);
          const pal = hubFillPalette(hub.kind);
          const hubBatches = activeBatchesByHub.get(hub.id) ?? [];
          const hasCritical = hubBatches.some((b) => isCriticalTtl(b.expiresAt, now));
          const isSelected = selectedHubId === hub.id;
          const h = hub.kind === 'landfill' ? 38 : 24;
          const w = hub.kind === 'landfill' ? 24 : 17;

          return (
            <g
              key={hub.id}
              onClick={() => onSelectHub(hub.id)}
              className="cursor-pointer focus:outline-none"
              role="button"
              tabIndex={0}
              aria-label={`Pilih ${hub.name}`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectHub(hub.id);
                }
              }}
            >
              {(hasCritical || isSelected) && (
                <ellipse
                  cx={x}
                  cy={y + 4}
                  rx={w + 11}
                  ry={11}
                  fill={hasCritical ? '#BA3228' : '#0D5C54'}
                  opacity={isSelected ? 0.28 : 0.18}
                />
              )}

              {hub.kind === 'landfill' ? (
                <g>
                  <polygon
                    points={`${x - 25},${y + 4} ${x},${y - 34} ${x + 25},${y + 4}`}
                    fill={pal.left}
                    stroke="#FFFFFF"
                    strokeWidth="1.2"
                  />
                  <polygon
                    points={`${x},${y - 34} ${x + 25},${y + 4} ${x + 5},${y + 8}`}
                    fill={pal.right}
                  />
                  <polygon
                    points={`${x - 10},${y - 16} ${x},${y - 34} ${x + 10},${y - 16}`}
                    fill={pal.top}
                  />
                </g>
              ) : (
                <g>
                  <polygon
                    points={`${x - w},${y} ${x},${y + 8} ${x},${y + 8 - h} ${x - w},${y - h}`}
                    fill={pal.left}
                    stroke={isSelected ? '#142220' : '#FFFFFF'}
                    strokeWidth={isSelected ? 1.8 : 1}
                  />
                  <polygon
                    points={`${x},${y + 8} ${x + w},${y} ${x + w},${y - h} ${x},${y + 8 - h}`}
                    fill={pal.right}
                    stroke={isSelected ? '#142220' : '#FFFFFF'}
                    strokeWidth={isSelected ? 1.8 : 1}
                  />
                  <polygon
                    points={`${x},${y - 8 - h} ${x + w},${y - h} ${x},${y + 8 - h} ${x - w},${y - h}`}
                    fill={pal.top}
                    stroke={isSelected ? '#142220' : '#FFFFFF'}
                    strokeWidth={isSelected ? 1.8 : 1}
                  />
                </g>
              )}

              {hubBatches.length > 0 && (
                <g transform={`translate(${x + w - 1}, ${y - h - 9})`}>
                  <circle
                    r="10"
                    fill={hasCritical ? '#BA3228' : '#0D5C54'}
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                  />
                  <text
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#FFFFFF"
                    fontSize="10"
                    fontWeight="700"
                  >
                    {hubBatches.length}
                  </text>
                </g>
              )}

              <g transform={`translate(${x}, ${y + 21})`}>
                <rect
                  x="-56"
                  y="-9"
                  width="112"
                  height="18"
                  rx="4"
                  fill={isSelected ? '#142220' : '#FFFFFF'}
                  fillOpacity={0.95}
                  stroke={isSelected ? '#142220' : '#D5E0DD'}
                  strokeWidth="1"
                />
                <text
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={isSelected ? '#FFFFFF' : '#142220'}
                  fontSize="10"
                  fontWeight="600"
                >
                  {hub.shortName}
                </text>
              </g>
            </g>
          );
        })}
      </svg>

      {/* Legenda Ringkas */}
      <div className="pointer-events-none absolute bottom-3 right-3 hidden items-center gap-3 rounded-lg border border-delta-border bg-atlas-white/95 px-3 py-1.5 text-xs text-silt-muted sm:flex">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-turmeric-amber" />
          Pasar &amp; Kuliner
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-estuary-teal" />
          Panti &amp; Posko
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-cinnabar-urgent" />
          TPA Jabon 15m
        </span>
      </div>
    </div>
  );
};
