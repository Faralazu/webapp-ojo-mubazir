import React from 'react';
import { Clock, MapPin } from 'lucide-react';
import { MASCOT_IMAGES, MASCOT_NAME } from '../../data/brandConfig';
import { SIDOARJO_HUBS_MAP } from '../../data/sidoarjoHubs';
import { useLumbungStore } from '../../store/useLumbungStore';
import type { MapFilter } from '../../types/domain';
import {
  formatFriendlyCountdown,
  formatIdr,
  getBatchImage,
  isCriticalTtl
} from '../../utils/formatters';
import { HubDetailPanel } from './HubDetailPanel';

interface Props {
  onOpenUploadForHub: (hubId?: string) => void;
}

const FILTER_OPTIONS: Array<{ id: MapFilter; label: string }> = [
  { id: 'all', label: 'Semua' },
  { id: 'thrift', label: 'Makanan diskon' },
  { id: 'donation', label: 'Donasi panti' }
];

export const MapSidePanel: React.FC<Props> = ({ onOpenUploadForHub }) => {
  const { snapshot, now, selectedHubId, selectHub, mapFilter, setMapFilter } = useLumbungStore();

  const selectedHub = selectedHubId ? SIDOARJO_HUBS_MAP[selectedHubId] : null;

  const filteredBatches = Object.values(snapshot.batches)
    .filter((b) => {
      if (b.status === 'expired' || b.status === 'delivered' || b.portionsLeft <= 0) return false;
      if (mapFilter === 'thrift') return b.channel === 'thrift';
      if (mapFilter === 'donation') return b.channel === 'donation';
      if (mapFilter === 'critical') return isCriticalTtl(b.expiresAt, now);
      return true;
    })
    .sort((a, b) => a.expiresAt - b.expiresAt);

  return (
    <div className="flex h-full flex-col">
      {/* Filter Ringkas */}
      <div className="border-b border-delta-border px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {FILTER_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setMapFilter(opt.id)}
                className={`min-h-[34px] rounded border px-3 py-1 text-xs font-semibold transition-colors ${
                  mapFilter === opt.id
                    ? 'border-estuary-teal bg-estuary-teal text-white'
                    : 'border-delta-border bg-delta-canvas text-silt-muted hover:text-delta-ink'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          {selectedHub && (
            <button
              type="button"
              onClick={() => selectHub(null)}
              className="text-xs font-semibold text-estuary-teal hover:underline"
            >
              Semua daftar
            </button>
          )}
        </div>
      </div>

      {/* Konten Panel */}
      <div className="delta-scroll flex-1 overflow-y-auto p-4">
        {selectedHub ? (
          <HubDetailPanel
            hub={selectedHub}
            onOpenUploadForHub={(id) => onOpenUploadForHub(id)}
          />
        ) : (
          <div className="space-y-3">
            <div className="relative flex items-center gap-3 rounded-md bg-estuary-light/60 px-3 py-2.5">
              <img
                src={MASCOT_IMAGES.posko}
                alt={`${MASCOT_NAME} — Panduan peta lokasi Sidoarjo`}
                className="-my-3 -ml-1 h-20 w-20 shrink-0 object-contain drop-shadow-sm"
              />
              <p className="text-xs leading-relaxed text-delta-ink">
                <strong className="font-bold text-estuary-teal">{MASCOT_NAME}:</strong> Halo Rek!
                Ketuk gedung berwarna di peta untuk melihat makanan diskon atau posko terdekat di
                Sidoarjo.
              </p>
            </div>

            <h2 className="text-sm font-bold text-delta-ink">
              Makanan yang Bisa Diselamatkan ({filteredBatches.length})
            </h2>

            {filteredBatches.length === 0 ? (
              <div className="rounded-md border border-dashed border-delta-border bg-delta-canvas p-4 text-xs text-silt-muted">
                Belum ada makanan pada filter ini. Pilih &ldquo;Semua&rdquo; atau bagikan makanan
                berlebih di sekitarmu.
              </div>
            ) : (
              filteredBatches.map((batch) => {
                const hub = SIDOARJO_HUBS_MAP[batch.hubId];
                const critical = isCriticalTtl(batch.expiresAt, now);
                return (
                  <button
                    key={batch.id}
                    type="button"
                    onClick={() => selectHub(batch.hubId)}
                    className="flex w-full items-center gap-3 rounded-md border border-delta-border bg-atlas-white p-2.5 text-left transition-colors hover:border-estuary-teal"
                  >
                    <img
                      src={getBatchImage(batch)}
                      alt={batch.title}
                      className="h-14 w-14 shrink-0 rounded object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-bold text-delta-ink">{batch.title}</div>
                      <div className="mt-0.5 flex items-center gap-1 text-xs text-silt-muted">
                        <MapPin className="h-3 w-3 shrink-0" strokeWidth={1.75} />
                        <span className="truncate">{hub?.shortName}</span>
                      </div>
                      <div className="mt-1 flex items-center justify-between text-xs">
                        <span
                          className={`inline-flex items-center gap-1 font-semibold tabular-nums ${
                            critical ? 'text-cinnabar-urgent' : 'text-silt-muted'
                          }`}
                        >
                          <Clock className="h-3 w-3" strokeWidth={1.75} />
                          {formatFriendlyCountdown(batch.expiresAt, now)}
                        </span>
                        <span className="font-bold text-estuary-teal tabular-nums">
                          {batch.channel === 'thrift' ? formatIdr(batch.thriftPrice) : 'Gratis posko'}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
};
