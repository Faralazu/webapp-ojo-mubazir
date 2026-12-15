import React, { useEffect, useMemo, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import { Layers, RotateCcw } from 'lucide-react';
import {
  SIDOARJO_CAMERA_PRESETS,
  SIDOARJO_HUBS,
  SIDOARJO_HUBS_MAP
} from '../../data/sidoarjoHubs';
import { buildRouteArcCoordinates } from '../../engine/geoUtils';
import type { MapFilter, RescueMission, SurplusBatch } from '../../types/domain';
import { isCriticalTtl } from '../../utils/formatters';
import { SidoarjoIsometricFallback } from './SidoarjoIsometricFallback';

interface Props {
  selectedHubId: string | null;
  onSelectHub: (hubId: string | null) => void;
  batches: SurplusBatch[];
  missions: RescueMission[];
  selectedMissionId: string | null;
  mapFilter: MapFilter;
  now: number;
}

const OPENFREEMAP_POSITRON_STYLE = 'https://tiles.openfreemap.org/styles/positron';

function buildBuildingsGeoJson(selectedHubId: string | null) {
  const features = [];
  for (const hub of SIDOARJO_HUBS) {
    for (const tier of hub.tiers) {
      features.push({
        type: 'Feature' as const,
        properties: {
          hubId: hub.id,
          kind: hub.kind,
          height: tier.height,
          base: tier.base,
          color: selectedHubId === hub.id ? '#142220' : tier.color
        },
        geometry: {
          type: 'Polygon' as const,
          coordinates: [tier.polygon]
        }
      });
    }
  }
  return { type: 'FeatureCollection' as const, features };
}

function buildRoutesGeoJson(
  missions: RescueMission[],
  selectedMissionId: string | null
) {
  const active = missions.filter(
    (m) => m.status === 'open' || m.status === 'accepted' || m.status === 'picked_up'
  );
  const features = active.map((m) => {
    const pts = [
      ...m.stops.map((s) => ({ lat: s.lat, lng: s.lng })),
      { lat: m.targetLat, lng: m.targetLng }
    ];
    return {
      type: 'Feature' as const,
      properties: {
        missionId: m.id,
        isSelected: m.id === selectedMissionId ? 1 : 0,
        isAccepted: m.status === 'accepted' || m.status === 'picked_up' ? 1 : 0
      },
      geometry: {
        type: 'LineString' as const,
        coordinates: buildRouteArcCoordinates(pts)
      }
    };
  });
  return { type: 'FeatureCollection' as const, features };
}

function isWebGlSupported(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

export const Sidoarjo3DMap: React.FC<Props> = ({
  selectedHubId,
  onSelectHub,
  batches,
  missions,
  selectedMissionId,
  mapFilter,
  now
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<Record<string, maplibregl.Marker>>({});
  const onSelectHubRef = useRef(onSelectHub);
  onSelectHubRef.current = onSelectHub;

  const webglAvailable = useMemo(() => isWebGlSupported(), []);
  const [renderMode, setRenderMode] = useState<'3d' | 'isometric'>(() =>
    webglAvailable ? '3d' : 'isometric'
  );
  const [fallbackReason, setFallbackReason] = useState<string | null>(() =>
    webglAvailable ? null : 'Menampilkan peta vektor 2.5D Sidoarjo'
  );
  const [mapReady, setMapReady] = useState(false);

  const activeBatchStats = useMemo(() => {
    const map = new Map<string, { count: number; critical: boolean }>();
    for (const b of batches) {
      if (b.status === 'expired' || b.status === 'delivered') continue;
      if (mapFilter === 'thrift' && b.channel !== 'thrift') continue;
      if (mapFilter === 'donation' && b.channel !== 'donation') continue;
      const crit = isCriticalTtl(b.expiresAt, now);
      if (mapFilter === 'critical' && !crit) continue;
      const prev = map.get(b.hubId) ?? { count: 0, critical: false };
      map.set(b.hubId, { count: prev.count + 1, critical: prev.critical || crit });
    }
    return map;
  }, [batches, mapFilter, now]);

  useEffect(() => {
    if (renderMode !== '3d' || !containerRef.current) return;

    let map: maplibregl.Map;
    try {
      const initial = SIDOARJO_CAMERA_PRESETS.all;
      map = new maplibregl.Map({
        container: containerRef.current,
        style: OPENFREEMAP_POSITRON_STYLE,
        center: [initial.lng, initial.lat],
        zoom: initial.zoom,
        pitch: initial.pitch,
        bearing: initial.bearing,
        maxPitch: 68,
        minZoom: 10,
        maxZoom: 16.5,
        attributionControl: false
      });
    } catch {
      setRenderMode('isometric');
      setFallbackReason('Menampilkan peta vektor 2.5D Sidoarjo');
      return;
    }

    mapRef.current = map;
    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'bottom-right');
    map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-left');

    let styleFailed = false;
    const loadTimeout = window.setTimeout(() => {
      if (!map.loaded() && !styleFailed) {
        styleFailed = true;
        setRenderMode('isometric');
        setFallbackReason('Peta vektor luring diaktifkan karena koneksi peta lambat.');
      }
    }, 6500);

    let tileErrors = 0;
    map.on('error', () => {
      tileErrors += 1;
      if (tileErrors >= 6 && !map.loaded() && !styleFailed) {
        styleFailed = true;
        setRenderMode('isometric');
        setFallbackReason('Peta vektor luring diaktifkan.');
      }
    });

    map.on('load', () => {
      window.clearTimeout(loadTimeout);
      map.setLight({
        anchor: 'viewport',
        color: '#FFFDF7',
        intensity: 0.45,
        position: [1.5, 180, 45]
      });

      map.addSource('sidoarjo-routes', {
        type: 'geojson',
        data: buildRoutesGeoJson(missions, selectedMissionId)
      });

      map.addLayer({
        id: 'routes-halo',
        type: 'line',
        source: 'sidoarjo-routes',
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': '#FFFFFF',
          'line-width': ['case', ['==', ['get', 'isSelected'], 1], 7, 5],
          'line-opacity': 0.92
        }
      });

      map.addLayer({
        id: 'routes-line',
        type: 'line',
        source: 'sidoarjo-routes',
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': ['case', ['==', ['get', 'isAccepted'], 1], '#0D5C54', '#2E7D73'],
          'line-width': ['case', ['==', ['get', 'isSelected'], 1], 4.5, 3],
          'line-dasharray': [2, 1.5]
        }
      });

      map.addSource('sidoarjo-buildings', {
        type: 'geojson',
        data: buildBuildingsGeoJson(selectedHubId)
      });

      map.addLayer({
        id: 'hub-buildings-3d',
        type: 'fill-extrusion',
        source: 'sidoarjo-buildings',
        paint: {
          'fill-extrusion-color': ['get', 'color'],
          'fill-extrusion-height': ['get', 'height'],
          'fill-extrusion-base': ['get', 'base'],
          'fill-extrusion-opacity': 0.94
        }
      });

      map.on('click', 'hub-buildings-3d', (e) => {
        const hubId = e.features?.[0]?.properties?.hubId as string | undefined;
        if (hubId) {
          onSelectHubRef.current(hubId);
        }
      });

      map.on('mouseenter', 'hub-buildings-3d', () => {
        map.getCanvas().style.cursor = 'pointer';
      });
      map.on('mouseleave', 'hub-buildings-3d', () => {
        map.getCanvas().style.cursor = '';
      });

      for (const hub of SIDOARJO_HUBS) {
        const el = document.createElement('button');
        el.type = 'button';
        el.className =
          'group flex items-center gap-1.5 rounded border border-[#D5E0DD] bg-white/95 px-2 py-1 text-[11px] font-semibold text-[#142220] shadow-sm transition-transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-[#0D5C54]';
        el.setAttribute('aria-label', `Pilih lokasi ${hub.name}`);
        el.innerHTML = `<span class="h-2 w-2 rounded-full ${
          hub.kind === 'landfill'
            ? 'bg-[#BA3228]'
            : hub.kind === 'pantry' || hub.kind === 'flood_post'
              ? 'bg-[#0D5C54]'
              : 'bg-[#C88212]'
        }"></span><span>${hub.shortName}</span><span data-badge class="hidden rounded-sm px-1.5 py-0.5 text-[10px] font-bold text-white"></span>`;
        el.addEventListener('click', (ev) => {
          ev.stopPropagation();
          onSelectHubRef.current(hub.id);
        });

        const marker = new maplibregl.Marker({ element: el, anchor: 'bottom', offset: [0, -8] })
          .setLngLat([hub.lng, hub.lat])
          .addTo(map);
        markersRef.current[hub.id] = marker;
      }

      setMapReady(true);
    });

    return () => {
      window.clearTimeout(loadTimeout);
      setMapReady(false);
      Object.values(markersRef.current).forEach((m) => m.remove());
      markersRef.current = {};
      map.remove();
      mapRef.current = null;
    };
  }, [renderMode]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    const bSrc = map.getSource('sidoarjo-buildings') as maplibregl.GeoJSONSource | undefined;
    bSrc?.setData(buildBuildingsGeoJson(selectedHubId));

    const rSrc = map.getSource('sidoarjo-routes') as maplibregl.GeoJSONSource | undefined;
    rSrc?.setData(buildRoutesGeoJson(missions, selectedMissionId));

    for (const hub of SIDOARJO_HUBS) {
      const marker = markersRef.current[hub.id];
      if (!marker) continue;
      const el = marker.getElement();
      const stat = activeBatchStats.get(hub.id);
      const badge = el.querySelector('[data-badge]') as HTMLElement | null;

      if (selectedHubId === hub.id) {
        el.style.backgroundColor = '#142220';
        el.style.color = '#FFFFFF';
        el.style.borderColor = '#142220';
      } else {
        el.style.backgroundColor = 'rgba(255,255,255,0.95)';
        el.style.color = '#142220';
        el.style.borderColor = '#D5E0DD';
      }

      if (badge) {
        if (stat && stat.count > 0) {
          badge.classList.remove('hidden');
          badge.textContent = String(stat.count);
          badge.style.backgroundColor = stat.critical ? '#BA3228' : '#0D5C54';
        } else {
          badge.classList.add('hidden');
        }
      }
    }
  }, [mapReady, selectedHubId, missions, selectedMissionId, activeBatchStats]);

  // Geser kamera secara halus setiap kali selectedHubId dipilih dari mana pun
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady || !selectedHubId) return;
    const hub = SIDOARJO_HUBS_MAP[selectedHubId];
    if (!hub) return;
    map.easeTo({
      center: [hub.lng, hub.lat],
      zoom: Math.max(map.getZoom(), 12.4),
      pitch: 52,
      padding: { top: 56, bottom: 32, left: 20, right: 20 },
      duration: 600
    });
  }, [selectedHubId, mapReady]);

  const applyCameraPreset = (key: keyof typeof SIDOARJO_CAMERA_PRESETS) => {
    if (key === 'all') {
      onSelectHubRef.current(null);
    }
    const p = SIDOARJO_CAMERA_PRESETS[key];
    mapRef.current?.easeTo({
      center: [p.lng, p.lat],
      zoom: p.zoom,
      pitch: p.pitch,
      bearing: p.bearing,
      padding: { top: 52, bottom: 28, left: 20, right: 20 },
      duration: 650
    });
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#E9F0EE]">
      {renderMode === 'isometric' ? (
        <SidoarjoIsometricFallback
          selectedHubId={selectedHubId}
          onSelectHub={onSelectHub}
          batches={batches}
          missions={missions}
          mapFilter={mapFilter}
          now={now}
          fallbackReason={fallbackReason}
        />
      ) : (
        <>
          <div
            ref={containerRef}
            className="h-full w-full"
            aria-label="Peta Lokasi Kabupaten Sidoarjo"
          />
          {!mapReady && (
            <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-[#E9F0EE]/85">
              <div className="rounded border border-delta-border bg-atlas-white px-4 py-2.5 text-xs font-semibold text-delta-ink shadow-sm">
                Memuat peta lokasi Kabupaten Sidoarjo...
              </div>
            </div>
          )}
        </>
      )}

      {/* Bilah Kontrol Peta Ringkas (Anti-Tabrakan) */}
      <div className="pointer-events-none absolute inset-x-2.5 top-2.5 z-20 flex items-center justify-between gap-2">
        <div className="pointer-events-auto flex items-center gap-2 rounded border border-delta-border bg-atlas-white/95 px-3 py-1.5 text-xs font-semibold text-delta-ink shadow-sm backdrop-blur-sm">
          <span className="h-2 w-2 rounded-full bg-turmeric-amber" />
          <span className="hidden sm:inline">Pasar &amp; Kuliner</span>
          <span className="h-2 w-2 rounded-full bg-estuary-teal" />
          <span className="hidden sm:inline">Panti &amp; Posko</span>
          <span className="h-2 w-2 rounded-full bg-cinnabar-urgent" />
          <span className="hidden sm:inline">TPA Jabon</span>
          <span className="sm:hidden">Peta Lokasi Sidoarjo</span>
        </div>

        <div className="pointer-events-auto flex shrink-0 items-center gap-1.5">
          {renderMode === '3d' && (
            <button
              type="button"
              onClick={() => applyCameraPreset('all')}
              className="flex min-h-[34px] shrink-0 items-center gap-1 whitespace-nowrap rounded border border-delta-border bg-atlas-white/95 px-2.5 py-1 text-xs font-semibold text-delta-ink shadow-sm hover:bg-estuary-light"
              title="Kembalikan posisi kamera awal"
              aria-label="Reset sudut pandang peta"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>Reset</span>
            </button>
          )}
          {webglAvailable && (
            <button
              type="button"
              onClick={() => {
                setFallbackReason(null);
                setRenderMode((prev) => (prev === '3d' ? 'isometric' : '3d'));
              }}
              className="flex min-h-[34px] shrink-0 items-center gap-1 whitespace-nowrap rounded border border-delta-border bg-atlas-white/95 px-2.5 py-1 text-xs font-semibold text-delta-ink shadow-sm hover:bg-estuary-light"
            >
              <Layers className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>{renderMode === '3d' ? 'Mode 2.5D' : 'Mode 3D'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
