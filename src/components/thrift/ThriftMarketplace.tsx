import React, { useState } from 'react';
import { CheckCircle2, Clock, Expand, MapPin, QrCode, X } from 'lucide-react';
import { MASCOT_IMAGES, MASCOT_NAME } from '../../data/brandConfig';
import { SIDOARJO_HUBS_MAP } from '../../data/sidoarjoHubs';
import { useLumbungStore } from '../../store/useLumbungStore';
import type { FoodCategory, SurplusBatch, ThriftOrder } from '../../types/domain';
import {
  formatFriendlyCountdown,
  formatIdr,
  getBatchImage,
  isCriticalTtl
} from '../../utils/formatters';
import { PickupPassModal } from './PickupPassModal';

const CATEGORY_TABS: Array<{ id: 'all' | FoodCategory; label: string }> = [
  { id: 'all', label: 'Semua makanan' },
  { id: 'cooked_meal', label: 'Nasi & lauk' },
  { id: 'bakery', label: 'Roti & kue' },
  { id: 'protein_pack', label: 'Lauk & susu' },
  { id: 'produce', label: 'Sayur & buah' }
];

export const ThriftMarketplace: React.FC = () => {
  const {
    snapshot,
    now,
    selectHub,
    setActiveTab,
    setUploadModalOpen,
    markOrderPickedUp
  } = useLumbungStore();
  const [catFilter, setCatFilter] = useState<'all' | FoodCategory>('all');
  const [selectedBatch, setSelectedBatch] = useState<SurplusBatch | null>(null);
  const [inspectOrder, setInspectOrder] = useState<ThriftOrder | null>(null);
  const [previewPhoto, setPreviewPhoto] = useState<{ src: string; title: string } | null>(null);

  const thriftBatches = Object.values(snapshot.batches)
    .filter((b) => {
      if (b.channel !== 'thrift' || b.status !== 'available' || b.portionsLeft <= 0) return false;
      if (b.expiresAt - now < 10 * 60_000) return false;
      if (catFilter !== 'all' && b.category !== catFilter) return false;
      return true;
    })
    .sort((a, b) => a.expiresAt - b.expiresAt);

  const myOrders = Object.values(snapshot.thriftOrders).sort((a, b) => b.createdAt - a.createdAt);

  return (
    <div className="mx-auto max-w-6xl space-y-6 overflow-x-clip px-4 py-6 sm:px-6">
      <div className="relative flex flex-col justify-between gap-4 rounded-md border border-delta-border bg-gradient-to-r from-atlas-white via-atlas-white to-turmeric-light/50 p-5 shadow-card sm:flex-row sm:items-center sm:pr-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <img
            src={MASCOT_IMAGES.diskon}
            alt={`${MASCOT_NAME} mengajak pilih makanan diskon Sidoarjo`}
            className="h-28 w-28 shrink-0 object-contain drop-shadow-[0_8px_16px_rgba(10,61,56,0.18)] sm:-my-5 sm:h-36 sm:w-36"
          />
          <div className="max-w-2xl">
            <h1 className="font-display text-2xl font-bold text-delta-ink">
              Makanan Diskon Hari Ini
            </h1>
            <p className="mt-1 text-sm leading-relaxed text-silt-muted">
              Makanan layak santap dari warung, pasar, dan toko roti di Sidoarjo yang didiskon hingga
              60% agar tidak terbuang. Hasil penjualannya membantu warung sekaligus uang bensin relawan.
            </p>
            <p className="mt-1.5 text-xs font-semibold text-estuary-teal">
              {MASCOT_NAME}: Buruan pesan sebelum warung tutup, hemat sampai 60%!
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setUploadModalOpen(true, { channel: 'thrift' })}
          className="min-h-[44px] shrink-0 rounded border border-estuary-teal bg-estuary-light px-4 py-2 text-xs font-bold text-estuary-teal hover:bg-estuary-teal hover:text-white"
        >
          Jual makanan diskon
        </button>
      </div>

      {/* Filter Kategori */}
      <div className="flex flex-wrap items-center gap-2">
        {CATEGORY_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setCatFilter(tab.id)}
            className={`min-h-[38px] rounded border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              catFilter === tab.id
                ? 'border-estuary-teal bg-estuary-teal text-white'
                : 'border-delta-border bg-atlas-white text-silt-muted hover:text-delta-ink'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Grid Makanan */}
      {thriftBatches.length === 0 ? (
        <div className="rounded-md border border-dashed border-delta-border bg-atlas-white p-8 text-center">
          <img
            src={MASCOT_IMAGES.diskon}
            alt={MASCOT_NAME}
            className="mx-auto h-32 w-32 object-contain drop-shadow-sm"
          />
          <h2 className="mt-3 text-base font-bold text-delta-ink">
            Belum ada makanan di kategori ini
          </h2>
          <p className="mx-auto mt-1 max-w-md text-xs text-silt-muted">
            Coba pilih &ldquo;Semua makanan&rdquo; atau unggah makanan sisa warungmu di tombol kanan
            atas.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {thriftBatches.map((batch) => {
            const hub = SIDOARJO_HUBS_MAP[batch.hubId];
            const critical = isCriticalTtl(batch.expiresAt, now);
            const discountPct =
              batch.originalPrice > 0
                ? Math.round((1 - batch.thriftPrice / batch.originalPrice) * 100)
                : 60;
            const photoSrc = getBatchImage(batch);

            return (
              <article
                key={batch.id}
                className="group flex flex-col justify-between overflow-hidden rounded-md border border-delta-border bg-atlas-white shadow-card transition-shadow hover:shadow-lift"
              >
                <div>
                  <div className="relative aspect-[4/3] overflow-hidden bg-warm-sand">
                    <button
                      type="button"
                      onClick={() => setPreviewPhoto({ src: photoSrc, title: batch.title })}
                      aria-label={`Perbesar foto ${batch.title}`}
                      className="block h-full w-full"
                    >
                      <img
                        src={photoSrc}
                        alt={batch.title}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </button>
                    <span className="pointer-events-none absolute left-3 top-3 rounded-sm bg-turmeric-amber px-2.5 py-1 text-xs font-bold text-white shadow-sm tabular-nums">
                      Diskon {discountPct}%
                    </span>
                    <span
                      className={`pointer-events-none absolute right-3 top-3 inline-flex items-center gap-1 rounded-sm px-2.5 py-1 text-xs font-bold shadow-sm tabular-nums ${
                        critical
                          ? 'bg-cinnabar-urgent text-white'
                          : 'bg-atlas-white/95 text-delta-ink'
                      }`}
                    >
                      <Clock className="h-3.5 w-3.5" strokeWidth={1.75} />
                      {formatFriendlyCountdown(batch.expiresAt, now)}
                    </span>
                    <span className="pointer-events-none absolute bottom-2.5 right-2.5 flex h-7 w-7 items-center justify-center rounded bg-delta-ink/65 text-white opacity-0 transition-opacity group-hover:opacity-100">
                      <Expand className="h-3.5 w-3.5" strokeWidth={2} />
                    </span>
                  </div>

                  <div className="p-4 pb-2">
                    <h2 className="text-base font-bold text-delta-ink">{batch.title}</h2>
                    <p className="mt-0.5 text-xs font-medium text-silt-muted">{batch.donorName}</p>
                    <button
                      type="button"
                      onClick={() => {
                        selectHub(batch.hubId);
                        setActiveTab('map');
                      }}
                      className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-estuary-teal hover:underline"
                    >
                      <MapPin className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                      <span>
                        Ambil di {hub?.shortName}, {hub?.district}
                      </span>
                    </button>
                  </div>
                </div>

                <div className="m-4 mt-2 flex items-center justify-between border-t border-delta-border pt-3">
                  <div>
                    <div className="text-xs text-silt-muted line-through tabular-nums">
                      {formatIdr(batch.originalPrice)}
                    </div>
                    <div className="text-lg font-extrabold text-estuary-teal tabular-nums">
                      {formatIdr(batch.thriftPrice)}
                      <span className="ml-1.5 text-xs font-medium text-silt-muted">
                        ({batch.portionsLeft} porsi)
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedBatch(batch)}
                    className="min-h-[44px] rounded bg-estuary-teal px-4 py-2 text-xs font-bold text-white hover:bg-delta-pine"
                  >
                    Pesan sekarang
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Pesanan Kamu */}
      {myOrders.length > 0 && (
        <section className="rounded-md border border-delta-border bg-atlas-white p-5 shadow-card">
          <h2 className="flex items-center gap-2 text-base font-bold text-delta-ink">
            <QrCode className="h-4 w-4 text-estuary-teal" strokeWidth={1.75} />
            Pesanan Kamu ({myOrders.length})
          </h2>
          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
            {myOrders.map((ord) => (
              <div
                key={ord.id}
                className="flex flex-col justify-between gap-3 rounded border border-delta-border bg-warm-sand p-3.5 text-xs sm:flex-row sm:items-center"
              >
                <div>
                  <div className="font-bold text-delta-ink">{ord.batchTitle}</div>
                  <div className="mt-0.5 text-silt-muted">
                    {ord.hubName} — {ord.portions} porsi ({formatIdr(ord.totalPaidIdr)})
                  </div>
                  <div className="mt-1 text-[11px] text-silt-muted">
                    Atas nama: {ord.buyerName}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setInspectOrder(ord)}
                    className="min-h-[38px] rounded border border-estuary-teal/40 bg-atlas-white px-3 py-1.5 text-center hover:bg-estuary-light"
                  >
                    <div className="text-[10px] font-semibold text-silt-muted">Lihat QR</div>
                    <div className="text-xs font-extrabold text-estuary-teal tabular-nums">
                      {ord.pickupCode}
                    </div>
                  </button>

                  {ord.status === 'picked_up' ? (
                    <span className="inline-flex min-h-[38px] items-center gap-1 rounded bg-estuary-light px-2.5 py-1.5 font-bold text-estuary-teal">
                      <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2} />
                      Diambil
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void markOrderPickedUp(ord.id)}
                      className="min-h-[38px] rounded bg-estuary-teal px-3 py-1.5 font-bold text-white hover:bg-delta-pine"
                    >
                      Sudah diambil
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {selectedBatch && (
        <PickupPassModal batch={selectedBatch} onClose={() => setSelectedBatch(null)} />
      )}

      {inspectOrder && (
        <PickupPassModal existingOrder={inspectOrder} onClose={() => setInspectOrder(null)} />
      )}

      {previewPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-delta-ink/70 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Pratinjau foto ${previewPhoto.title}`}
          onClick={() => setPreviewPhoto(null)}
        >
          <div
            className="relative w-full max-w-xl overflow-hidden rounded-md border border-delta-border bg-atlas-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={previewPhoto.src}
              alt={previewPhoto.title}
              className="max-h-[75vh] w-full object-cover"
            />
            <div className="flex items-center justify-between px-4 py-3">
              <span className="text-sm font-bold text-delta-ink">{previewPhoto.title}</span>
              <button
                type="button"
                onClick={() => setPreviewPhoto(null)}
                className="inline-flex min-h-[36px] items-center gap-1 rounded border border-delta-border px-3 py-1 text-xs font-semibold text-delta-ink hover:bg-delta-canvas"
              >
                <X className="h-3.5 w-3.5" strokeWidth={2} />
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
