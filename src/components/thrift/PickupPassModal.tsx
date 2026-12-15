import React, { useEffect, useState } from 'react';
import { CheckCircle2, MapPin, ShieldCheck, X } from 'lucide-react';
import { SIDOARJO_HUBS_MAP } from '../../data/sidoarjoHubs';
import { useLumbungStore } from '../../store/useLumbungStore';
import type { SurplusBatch, ThriftOrder } from '../../types/domain';
import {
  formatFriendlyCountdown,
  formatIdr,
  getBatchImage
} from '../../utils/formatters';

interface Props {
  batch?: SurplusBatch | null;
  existingOrder?: ThriftOrder | null;
  onClose: () => void;
}

function SimpleQrSvg({ code }: { code: string }) {
  const seed = code.split('').reduce((acc, ch) => acc + ch.charCodeAt(0) * 17, 0);
  const cells: React.ReactElement[] = [];
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const isCorner = (r < 3 && c < 3) || (r < 3 && c > 5) || (r > 5 && c < 3);
      const active = isCorner || ((seed + r * 13 + c * 7) % 2 === 0);
      if (active) {
        cells.push(
          <rect
            key={`${r}-${c}`}
            x={8 + c * 8}
            y={8 + r * 8}
            width="6.8"
            height="6.8"
            rx="1"
            fill="#142220"
          />
        );
      }
    }
  }
  return (
    <svg
      viewBox="0 0 88 88"
      className="h-24 w-24 shrink-0 rounded-lg border border-delta-border bg-white p-1"
      role="img"
      aria-label={`Kode pengambilan ${code}`}
    >
      {cells}
    </svg>
  );
}

export const PickupPassModal: React.FC<Props> = ({ batch, existingOrder, onClose }) => {
  const { claimThrift, markOrderPickedUp, now } = useLumbungStore();
  const [buyerName, setBuyerName] = useState('');
  const [portions, setPortions] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [order, setOrder] = useState<ThriftOrder | null>(existingOrder ?? null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const activeHubId = order?.hubId ?? batch?.hubId ?? '';
  const hub = SIDOARJO_HUBS_MAP[activeHubId];
  const totalPay = batch ? batch.thriftPrice * portions : 0;
  const platformFee = Math.round(totalPay * 0.12);
  const merchantShare = totalPay - platformFee;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || !batch) return;
    setErrorMsg(null);
    setSubmitting(true);
    const res = await claimThrift({
      batchId: batch.id,
      buyerName,
      portions
    });
    setSubmitting(false);
    if (res.ok) {
      setOrder(res.data as ThriftOrder);
    } else {
      setErrorMsg(res.message);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-delta-ink/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pickup-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-md border border-delta-border bg-atlas-white p-5 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="pickup-modal-title" className="text-lg font-bold text-delta-ink">
              {order ? 'Kode Pengambilan Siap' : 'Pesan Makanan Diskon'}
            </h2>
            <p className="mt-0.5 text-xs text-silt-muted">
              {order ? order.batchTitle : batch?.title} ({hub?.shortName})
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela klaim"
            className="flex h-9 w-9 items-center justify-center rounded border border-delta-border text-silt-muted hover:bg-delta-canvas hover:text-delta-ink"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        {order ? (
          <div className="mt-4 space-y-4">
            <div className="flex items-center gap-4 rounded border border-estuary-teal/30 bg-estuary-light p-3.5">
              <SimpleQrSvg code={order.pickupCode} />
              <div>
                <div className="inline-flex items-center gap-1 text-xs font-semibold text-estuary-teal">
                  <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />
                  {order.status === 'picked_up' ? 'Sudah diambil' : 'Siap diambil'}
                </div>
                <div className="mt-1 text-2xl font-extrabold tracking-tight text-delta-ink tabular-nums">
                  {order.pickupCode}
                </div>
                <div className="mt-1 text-xs text-silt-muted">
                  Tunjukkan kode ini di {batch?.donorName ?? order.hubName} ({hub?.addressHint})
                </div>
              </div>
            </div>

            <div className="space-y-1.5 rounded border border-delta-border bg-delta-canvas p-3 text-xs">
              <div className="flex justify-between">
                <span className="text-silt-muted">Nama pengambil</span>
                <span className="font-semibold text-delta-ink">{order.buyerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-silt-muted">Jumlah &amp; total bayar</span>
                <span className="font-bold text-delta-ink tabular-nums">
                  {order.portions} porsi ({formatIdr(order.totalPaidIdr)})
                </span>
              </div>
              <div className="border-t border-delta-border pt-1.5 text-[11px] text-silt-muted">
                Pembagian hasil: {formatIdr(order.merchantShareIdr)} (88%) diterima warung dan{' '}
                {formatIdr(order.platformFeeIdr)} (12%) untuk uang bensin relawan posko.
              </div>
            </div>

            <div className="flex gap-2">
              {order.status !== 'picked_up' && (
                <button
                  type="button"
                  onClick={async () => {
                    await markOrderPickedUp(order.id);
                    setOrder({ ...order, status: 'picked_up' });
                  }}
                  className="min-h-[44px] flex-1 rounded border border-estuary-teal bg-estuary-light px-3 py-2.5 text-xs font-bold text-estuary-teal hover:bg-estuary-teal hover:text-white"
                >
                  Tandai sudah diambil
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] flex-1 rounded bg-estuary-teal px-4 py-2.5 text-sm font-semibold text-white hover:bg-delta-pine"
              >
                Selesai
              </button>
            </div>
          </div>
        ) : batch ? (
          <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
            <div className="flex items-center gap-3 rounded border border-delta-border bg-delta-canvas p-3 text-xs">
              <img
                src={getBatchImage(batch)}
                alt={batch.title}
                className="h-14 w-14 shrink-0 rounded object-cover"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1 truncate font-semibold text-delta-ink">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-estuary-teal" strokeWidth={1.75} />
                    {batch.donorName}
                  </span>
                  <span className="shrink-0 font-bold text-cinnabar-urgent tabular-nums">
                    {formatFriendlyCountdown(batch.expiresAt, now)}
                  </span>
                </div>
                <div className="mt-1 text-silt-muted">
                  <span className="line-through tabular-nums">{formatIdr(batch.originalPrice)}</span>{' '}
                  menjadi{' '}
                  <strong className="text-estuary-teal tabular-nums">
                    {formatIdr(batch.thriftPrice)}/porsi
                  </strong>{' '}
                  (sisa {batch.portionsLeft} porsi).
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="claim-buyer-name"
                className="block text-xs font-semibold text-delta-ink"
              >
                Namamu
              </label>
              <input
                id="claim-buyer-name"
                type="text"
                required
                value={buyerName}
                onChange={(e) => setBuyerName(e.target.value)}
                placeholder="Mis. Nadia Putri"
                className="mt-1 min-h-[42px] w-full rounded border border-delta-border bg-atlas-white px-3 text-sm text-delta-ink"
              />
            </div>

            <div>
              <label
                htmlFor="claim-portions"
                className="block text-xs font-semibold text-delta-ink"
              >
                Jumlah porsi (maks {Math.min(20, batch.portionsLeft)})
              </label>
              <input
                id="claim-portions"
                type="number"
                min={1}
                max={Math.min(20, batch.portionsLeft)}
                value={portions}
                onChange={(e) => setPortions(Math.max(1, Number(e.target.value) || 1))}
                className="mt-1 min-h-[42px] w-full rounded border border-delta-border bg-atlas-white px-3 text-sm text-delta-ink tabular-nums"
              />
            </div>

            <div className="rounded border border-delta-border bg-turmeric-light/60 p-3 text-xs text-delta-ink">
              <div className="flex justify-between font-bold tabular-nums">
                <span>Total bayar di tempat</span>
                <span>{formatIdr(totalPay)}</span>
              </div>
              <p className="mt-1 text-[11px] text-silt-muted tabular-nums">
                88% ({formatIdr(merchantShare)}) diterima warung, 12% ({formatIdr(platformFee)})
                untuk uang bensin relawan posko.
              </p>
            </div>

            <div className="flex items-start gap-2 text-[11px] text-silt-muted">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-estuary-teal" strokeWidth={1.75} />
              <span>
                Makanan dikemas rapi dan layak konsumsi. Harap ambil di warung sebelum waktunya
                habis.
              </span>
            </div>

            {errorMsg && (
              <div className="rounded border border-cinnabar-urgent/40 bg-cinnabar-light px-3 py-2 text-xs font-medium text-cinnabar-urgent">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="min-h-[44px] w-full rounded bg-estuary-teal px-4 py-2.5 text-sm font-semibold text-white hover:bg-delta-pine disabled:opacity-60"
            >
              {submitting ? 'Memproses...' : 'Pesan sekarang'}
            </button>
          </form>
        ) : null}
      </div>
    </div>
  );
};
