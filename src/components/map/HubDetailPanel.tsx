import React, { useState } from 'react';
import { Clock, MapPin, ShieldAlert, Truck } from 'lucide-react';
import { SIDOARJO_HUBS_MAP } from '../../data/sidoarjoHubs';
import { FOOD_CATEGORY_PROFILES, PANTRY_FOCUS_LABELS } from '../../engine/nutritionEstimator';
import { useLumbungStore } from '../../store/useLumbungStore';
import type { LocationHub, SurplusBatch } from '../../types/domain';
import {
  formatFriendlyCountdown,
  formatIdr,
  getBatchImage,
  isCriticalTtl
} from '../../utils/formatters';
import { PickupPassModal } from '../thrift/PickupPassModal';

interface Props {
  hub: LocationHub;
  onOpenUploadForHub: (hubId: string) => void;
}

export const HubDetailPanel: React.FC<Props> = ({ hub, onOpenUploadForHub }) => {
  const {
    snapshot,
    now,
    mapFilter,
    setActiveTab,
    openImpactTab,
    selectMission,
    takeMission,
    activeVolunteerId,
    showToast
  } = useLumbungStore();
  const [claimingBatch, setClaimingBatch] = useState<SurplusBatch | null>(null);

  const hubBatches = Object.values(snapshot.batches).filter((b) => {
    if (b.hubId !== hub.id || b.status === 'expired' || b.status === 'delivered' || b.portionsLeft <= 0) {
      return false;
    }
    if (mapFilter === 'thrift') return b.channel === 'thrift';
    if (mapFilter === 'donation') return b.channel === 'donation';
    if (mapFilter === 'critical') return isCriticalTtl(b.expiresAt, now);
    return true;
  });

  const hubRequests = Object.values(snapshot.pantryRequests).filter(
    (r) => r.hubId === hub.id && !r.fulfilled
  );

  const relatedMissions = Object.values(snapshot.missions).filter(
    (m) =>
      (m.status === 'open' || m.status === 'accepted' || m.status === 'picked_up') &&
      (m.targetHubId === hub.id || m.stops.some((s) => s.hubId === hub.id))
  );

  const kindLabel =
    hub.kind === 'landfill'
      ? 'TPA Kabupaten Sidoarjo'
      : hub.kind === 'pantry'
        ? 'Panti & Posko Gizi'
        : hub.kind === 'flood_post'
          ? 'Posko Tanggap Banjir'
          : hub.kind === 'market'
            ? 'Pasar Tradisional'
            : 'Sentra Kuliner & Warung';

  const heroImage =
    hub.kind === 'pantry' || hub.kind === 'flood_post'
      ? '/images/pantry-sharing.jpg'
      : hubBatches[0]
        ? getBatchImage(hubBatches[0])
        : '/images/hero-sidoarjo-rescue.jpg';

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-md border border-delta-border bg-warm-sand">
        {hub.kind !== 'landfill' && (
          <img src={heroImage} alt={hub.name} className="h-28 w-full object-cover" />
        )}
        <div className="p-3.5">
          <span
            className={`inline-block rounded-md px-2 py-0.5 text-xs font-semibold ${
              hub.kind === 'landfill'
                ? 'bg-cinnabar-light text-cinnabar-urgent'
                : hub.kind === 'pantry' || hub.kind === 'flood_post'
                  ? 'bg-estuary-light text-estuary-teal'
                  : 'bg-turmeric-light text-turmeric-amber'
            }`}
          >
            {kindLabel}
          </span>
          <h2 className="mt-1.5 text-base font-bold text-delta-ink">{hub.name}</h2>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-silt-muted">
            <MapPin className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
            <span>{hub.addressHint}</span>
          </p>
          <p className="mt-2 text-xs leading-relaxed text-silt-muted">{hub.description}</p>

          {hub.kind === 'landfill' ? (
            <div className="mt-3 space-y-2.5 rounded border border-cinnabar-urgent/30 bg-atlas-white p-3 text-xs">
              <div className="font-semibold text-cinnabar-urgent">
                Sampah makanan yang berhasil dicegah masuk ke sini:
              </div>
              <div className="text-lg font-extrabold text-delta-ink tabular-nums">
                {snapshot.impactStats.totalSavedKg.toLocaleString('id-ID')} kg makanan diselamatkan
              </div>
              <p className="text-silt-muted">
                Membantu mengurangi timbulan gunungan 15 meter TPA Jabon bersama warga Sidoarjo.
              </p>
              <button
                type="button"
                onClick={() => openImpactTab('impact')}
                className="min-h-[38px] w-full rounded bg-estuary-teal px-3 py-1.5 text-xs font-bold text-white hover:bg-delta-pine"
              >
                Lihat dampak &amp; traktir bensin relawan
              </button>
            </div>
          ) : (
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onOpenUploadForHub(hub.id)}
                className="min-h-[38px] rounded bg-estuary-teal px-3.5 py-1.5 text-xs font-bold text-white hover:bg-delta-pine"
              >
                Bagi makanan dari sini
              </button>
              {(hub.kind === 'pantry' || hub.kind === 'flood_post') && (
                <button
                  type="button"
                  onClick={() => openImpactTab('pantry')}
                  className="min-h-[38px] rounded border border-delta-border bg-atlas-white px-3.5 py-1.5 text-xs font-semibold text-delta-ink hover:bg-estuary-light"
                >
                  Kelola kebutuhan posko
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Kebutuhan Posko Aktif */}
      {hubRequests.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-xs font-bold text-delta-ink">Kebutuhan Posko Saat Ini</h3>
          {hubRequests.map((req) => (
            <div
              key={req.id}
              className="rounded border border-delta-border bg-atlas-white p-3 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-estuary-teal">
                  {PANTRY_FOCUS_LABELS[req.priorityNeed]}
                </span>
                <span className="rounded bg-cinnabar-light px-2 py-0.5 font-semibold text-cinnabar-urgent tabular-nums">
                  Butuh {req.portionsNeeded} porsi
                </span>
              </div>
              <p className="mt-1.5 text-silt-muted">{req.note}</p>
            </div>
          ))}
        </div>
      )}

      {/* Makanan Tersedia di Lokasi Ini */}
      {hub.kind !== 'landfill' && (
        <div className="space-y-2">
          <h3 className="text-xs font-bold text-delta-ink">
            Tersedia di Lokasi Ini ({hubBatches.length})
          </h3>
          {hubBatches.length === 0 ? (
            <div className="rounded border border-dashed border-delta-border bg-atlas-white p-3.5 text-xs text-silt-muted">
              Belum ada makanan sesuai filter ini di {hub.shortName}. Kamu bisa memilih lokasi lain
              atau langsung bagikan makanan dari titik ini.
            </div>
          ) : (
            hubBatches.map((batch) => {
              const critical = isCriticalTtl(batch.expiresAt, now);
              const matchingMission = relatedMissions.find((m) => m.batchIds.includes(batch.id));
              return (
                <div
                  key={batch.id}
                  className="rounded border border-delta-border bg-atlas-white p-3"
                >
                  <div className="flex items-start gap-2.5">
                    <img
                      src={getBatchImage(batch)}
                      alt={batch.title}
                      className="h-14 w-14 shrink-0 rounded-lg object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <span
                          className={`inline-block rounded px-1.5 py-0.5 text-[11px] font-semibold ${
                            batch.channel === 'thrift'
                              ? 'bg-turmeric-light text-turmeric-amber'
                              : 'bg-estuary-light text-estuary-teal'
                          }`}
                        >
                          {batch.channel === 'thrift' ? 'Makanan hemat' : 'Gratis untuk posko'}
                        </span>
                        <span
                          className={`inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                            critical
                              ? 'bg-cinnabar-light text-cinnabar-urgent'
                              : 'bg-delta-canvas text-delta-ink'
                          }`}
                        >
                          <Clock className="h-3 w-3" strokeWidth={1.75} />
                          {formatFriendlyCountdown(batch.expiresAt, now)}
                        </span>
                      </div>
                      <div className="mt-1 text-sm font-bold text-delta-ink">{batch.title}</div>
                      <div className="text-xs text-silt-muted">
                        {batch.donorName} ({FOOD_CATEGORY_PROFILES[batch.category].shortLabel})
                      </div>
                    </div>
                  </div>

                  <div className="mt-2.5 flex items-center justify-between border-t border-delta-border/70 pt-2 text-xs">
                    <div className="tabular-nums text-silt-muted">
                      <strong className="text-delta-ink">{batch.portionsLeft} porsi</strong>
                    </div>
                    {batch.channel === 'thrift' ? (
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-estuary-teal tabular-nums">
                          {formatIdr(batch.thriftPrice)}
                        </span>
                        <button
                          type="button"
                          onClick={() => setClaimingBatch(batch)}
                          className="min-h-[36px] rounded-lg bg-estuary-teal px-3 py-1 text-xs font-bold text-white hover:bg-delta-pine"
                        >
                          Pesan sekarang
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          if (matchingMission) selectMission(matchingMission.id);
                          setActiveTab('volunteer');
                        }}
                        className="min-h-[34px] rounded-lg border border-estuary-teal bg-estuary-light px-3 py-1 text-xs font-bold text-estuary-teal hover:bg-estuary-teal hover:text-white"
                      >
                        Antar sebagai relawan
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Antaran Relawan Terkait Lokasi */}
      {relatedMissions.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-xs font-bold text-delta-ink">
            Antaran Terkait ({relatedMissions.length})
          </h3>
          {relatedMissions.map((m) => (
            <div
              key={m.id}
              className="rounded border border-delta-border bg-atlas-white p-3 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 font-bold text-delta-ink">
                  <Truck className="h-3.5 w-3.5 text-estuary-teal" strokeWidth={1.75} />
                  Menuju {SIDOARJO_HUBS_MAP[m.targetHubId]?.shortName ?? m.targetHubName}
                </span>
                <span className="font-semibold text-estuary-teal tabular-nums">
                  {m.optimizedDistanceKm} km
                </span>
              </div>
              <div className="mt-1 text-silt-muted">
                Ambil dari:{' '}
                {m.stops.map((s) => SIDOARJO_HUBS_MAP[s.hubId]?.shortName ?? s.hubName).join(', ')}
              </div>
              <div className="mt-2 flex items-center justify-between">
                <span className="font-semibold text-delta-ink tabular-nums">
                  Uang bensin {formatIdr(m.bbmAllowanceIdr)}
                </span>
                {m.status === 'open' ? (
                  <button
                    type="button"
                    onClick={() => {
                      selectMission(m.id);
                      if (activeVolunteerId && snapshot.volunteers[activeVolunteerId]) {
                        void takeMission(m.id);
                      } else {
                        showToast('Isi namamu dulu untuk mengambil antaran ini.', 'info');
                        setActiveTab('volunteer');
                      }
                    }}
                    className="min-h-[36px] rounded-lg bg-estuary-teal px-3 py-1 font-bold text-white hover:bg-delta-pine"
                  >
                    {activeVolunteerId ? 'Ambil antaran' : 'Gabung & antar'}
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1 font-semibold text-turmeric-amber">
                    <ShieldAlert className="h-3.5 w-3.5" strokeWidth={1.75} />
                    Diantar {m.assignedVolunteerName}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {claimingBatch && (
        <PickupPassModal batch={claimingBatch} onClose={() => setClaimingBatch(null)} />
      )}
    </div>
  );
};
