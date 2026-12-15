import React, { useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  HeartHandshake,
  Home,
  Map as MapIcon,
  Plus,
  ShoppingBag,
  Truck,
  X
} from 'lucide-react';
import { BRAND_NAME, BRAND_SUBTITLE } from '../../data/brandConfig';
import { useLumbungStore } from '../../store/useLumbungStore';
import type { AppTab } from '../../types/domain';
import { SurplusUploadModal } from '../donor/SurplusUploadModal';
import { PoskoAndImpactView } from '../impact/PoskoAndImpactView';
import { LandingPage } from '../landing/LandingPage';
import { MapSidePanel } from '../map/MapSidePanel';
import { Sidoarjo3DMap } from '../map/Sidoarjo3DMap';
import { ThriftMarketplace } from '../thrift/ThriftMarketplace';
import { VolunteerPortal } from '../volunteer/VolunteerPortal';

const NAV_ITEMS: Array<{
  id: AppTab;
  label: string;
  mobileLabel: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}> = [
  { id: 'home', label: 'Beranda', mobileLabel: 'Beranda', icon: Home },
  { id: 'thrift', label: 'Makanan Diskon', mobileLabel: 'Diskon', icon: ShoppingBag },
  { id: 'map', label: 'Peta Lokasi', mobileLabel: 'Peta', icon: MapIcon },
  { id: 'volunteer', label: 'Relawan', mobileLabel: 'Relawan', icon: Truck },
  { id: 'impact', label: 'Posko & Dampak', mobileLabel: 'Posko', icon: HeartHandshake }
];

export const AppShell: React.FC = () => {
  const {
    snapshot,
    now,
    activeTab,
    setActiveTab,
    selectedHubId,
    selectHub,
    selectedMissionId,
    mapFilter,
    isUploadModalOpen,
    uploadDefaultHubId,
    uploadDefaultChannel,
    setUploadModalOpen,
    toast,
    clearToast
  } = useLumbungStore();

  const [mobileSheetExpanded, setMobileSheetExpanded] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeTab]);

  const batchesList = Object.values(snapshot.batches);
  const missionsList = Object.values(snapshot.missions);

  const openUploadFor = (hubId?: string, channel: 'donation' | 'thrift' = 'donation') => {
    setUploadModalOpen(true, { hubId: hubId ?? selectedHubId ?? null, channel });
  };

  return (
    <div className="flex min-h-screen flex-col bg-delta-canvas text-delta-ink">
      {/* Header Bersih Desktop & Mobile */}
      <header className="sticky top-0 z-30 border-b border-delta-border bg-atlas-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-3 px-3 sm:px-5">
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-2.5 rounded py-1 pr-2 text-left transition-opacity hover:opacity-85"
          >
            <img src="/logo.svg" alt={BRAND_NAME} className="h-8 w-8 rounded" />
            <div>
              <div className="font-display text-sm font-extrabold tracking-tight text-delta-ink sm:text-base">
                {BRAND_NAME}
              </div>
              <div className="hidden text-[11px] text-silt-muted sm:block">
                {BRAND_SUBTITLE}
              </div>
            </div>
          </button>

          {/* Navigasi Desktop */}
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Navigasi utama">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-estuary-light text-estuary-teal'
                      : 'text-silt-muted hover:bg-delta-canvas hover:text-delta-ink'
                  }`}
                >
                  <Icon className="h-4 w-4" strokeWidth={1.75} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Tombol Utama 1-Klik Bagi Makanan */}
          <button
            type="button"
            onClick={() => openUploadFor()}
            className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded bg-turmeric-amber px-4 py-2 text-xs font-extrabold text-white shadow-sm transition-colors hover:bg-[#B4720B] sm:px-5 sm:text-sm"
          >
            <Plus className="h-4 w-4" strokeWidth={2.5} />
            <span>Bagi Makanan</span>
          </button>
        </div>
      </header>

      {/* Area Konten Utama */}
      <main className="flex-1 pb-20 lg:pb-0">
        {activeTab === 'home' ? (
          <LandingPage />
        ) : activeTab === 'map' ? (
          <div className="relative flex h-[calc(100vh-3.5rem-4rem)] flex-col lg:h-[calc(100vh-3.5rem)] lg:flex-row">
            {/* Kanvas Peta Lokasi */}
            <div className="relative h-full w-full flex-1">
              <Sidoarjo3DMap
                selectedHubId={selectedHubId}
                onSelectHub={(id) => {
                  selectHub(id);
                  if (id) setMobileSheetExpanded(true);
                }}
                batches={batchesList}
                missions={missionsList}
                selectedMissionId={selectedMissionId}
                mapFilter={mapFilter}
                now={now}
              />

              {/* Kartu Ringkas Dampak TPA Jabon */}
              <div className="pointer-events-none absolute bottom-10 left-3 z-10 hidden max-w-[245px] rounded-md border border-delta-border bg-atlas-white/95 p-3 shadow-sm lg:block">
                <div className="text-[11px] font-semibold text-cinnabar-urgent">
                  Tercegah masuk TPA Jabon
                </div>
                <div className="mt-0.5 text-base font-extrabold text-delta-ink tabular-nums">
                  {snapshot.impactStats.totalSavedKg.toLocaleString('id-ID')} kg makanan
                </div>
                <div className="mt-0.5 text-[11px] text-silt-muted tabular-nums">
                  {snapshot.impactStats.totalPortions} porsi tersalurkan
                </div>
              </div>
            </div>

            {/* Panel Operasional Kanan (Desktop) */}
            <aside
              className="hidden h-full w-[390px] shrink-0 border-l border-delta-border bg-atlas-white lg:block xl:w-[420px]"
              aria-label="Panel daftar makanan dan rincian lokasi"
            >
              <MapSidePanel onOpenUploadForHub={(id) => openUploadFor(id, 'donation')} />
            </aside>

            {/* Bottom Sheet Interaktif (Mobile HP) */}
            <section
              className={`fixed inset-x-0 bottom-16 z-20 flex flex-col rounded-t-lg border-t border-delta-border bg-atlas-white shadow-lg transition-all duration-200 lg:hidden ${
                mobileSheetExpanded ? 'h-[62vh]' : 'h-[82px]'
              }`}
              aria-label="Panel informasi peta seluler"
            >
              <button
                type="button"
                onClick={() => setMobileSheetExpanded((prev) => !prev)}
                className="flex min-h-[52px] w-full items-center justify-between px-4 py-2 text-left"
                aria-expanded={mobileSheetExpanded}
                aria-label={
                  mobileSheetExpanded
                    ? 'Tutup daftar makanan'
                    : 'Buka daftar makanan dan rincian lokasi Sidoarjo'
                }
              >
                <div>
                  <div className="text-xs font-bold text-delta-ink">
                    {mobileSheetExpanded ? 'Tutup daftar makanan' : 'Lihat makanan & lokasi di peta'}
                  </div>
                  <div className="text-[11px] text-silt-muted tabular-nums">
                    {snapshot.impactStats.totalSavedKg.toLocaleString('id-ID')} kg makanan sudah
                    terselamatkan
                  </div>
                </div>
                <span className="flex h-8 w-8 items-center justify-center rounded bg-delta-canvas text-delta-ink">
                  {mobileSheetExpanded ? (
                    <ChevronDown className="h-4 w-4" strokeWidth={2} />
                  ) : (
                    <ChevronUp className="h-4 w-4" strokeWidth={2} />
                  )}
                </span>
              </button>

              {mobileSheetExpanded && (
                <div className="min-h-0 flex-1 overflow-hidden border-t border-delta-border">
                  <MapSidePanel onOpenUploadForHub={(id) => openUploadFor(id, 'donation')} />
                </div>
              )}
            </section>
          </div>
        ) : activeTab === 'thrift' ? (
          <ThriftMarketplace />
        ) : activeTab === 'volunteer' ? (
          <VolunteerPortal />
        ) : (
          <PoskoAndImpactView />
        )}
      </main>

      {/* Navigasi Bawah Mobile HP */}
      <nav
        className="fixed inset-x-0 bottom-0 z-30 grid h-16 grid-cols-5 border-t border-delta-border bg-atlas-white lg:hidden"
        aria-label="Navigasi seluler"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 px-1 text-[11px] font-semibold ${
                isActive ? 'text-estuary-teal' : 'text-silt-muted'
              }`}
            >
              <Icon className="h-5 w-5" strokeWidth={isActive ? 2.1 : 1.75} />
              <span>{item.mobileLabel}</span>
            </button>
          );
        })}
      </nav>

      {/* Toast Pemberitahuan Aksesibel */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-x-3 top-16 z-50 flex items-center gap-3 rounded-md border border-delta-border bg-delta-ink px-4 py-3 text-xs font-medium text-white shadow-lg sm:inset-x-auto sm:right-4 sm:max-w-sm"
        >
          <span className="flex-1">{toast.text}</span>
          <button
            type="button"
            onClick={clearToast}
            aria-label="Tutup notifikasi"
            className="rounded p-1 text-white/75 hover:text-white"
          >
            <X className="h-3.5 w-3.5" strokeWidth={2} />
          </button>
        </div>
      )}

      {isUploadModalOpen && (
        <SurplusUploadModal
          defaultHubId={uploadDefaultHubId}
          defaultChannel={uploadDefaultChannel}
          onClose={() => setUploadModalOpen(false)}
        />
      )}
    </div>
  );
};
