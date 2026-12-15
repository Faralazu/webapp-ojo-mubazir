import React, { useEffect, useRef, useState } from 'react';
import { Camera, Trash2, Upload, X } from 'lucide-react';
import { DONOR_HUBS } from '../../data/sidoarjoHubs';
import { estimateBatchMetrics, FOOD_CATEGORY_PROFILES } from '../../engine/nutritionEstimator';
import { useLumbungStore } from '../../store/useLumbungStore';
import type { FoodCategory, SurplusChannel } from '../../types/domain';
import { formatIdr, PRESET_FOOD_GALLERY } from '../../utils/formatters';
import { compressFoodPhotoToDataUrl } from '../../utils/imageHelper';

interface Props {
  defaultHubId?: string | null;
  defaultChannel?: SurplusChannel;
  onClose: () => void;
}

export const SurplusUploadModal: React.FC<Props> = ({
  defaultHubId,
  defaultChannel = 'donation',
  onClose
}) => {
  const { createSurplus, selectHub, setActiveTab } = useLumbungStore();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const initialHub =
    defaultHubId && DONOR_HUBS.some((h) => h.id === defaultHubId)
      ? defaultHubId
      : DONOR_HUBS[0].id;

  const [donorName, setDonorName] = useState('');
  const [hubId, setHubId] = useState(initialHub);
  const [channel, setChannel] = useState<SurplusChannel>(defaultChannel);
  const [category, setCategory] = useState<FoodCategory>('cooked_meal');
  const [title, setTitle] = useState('');
  const [portions, setPortions] = useState('25');
  const [ttlMinutes, setTtlMinutes] = useState('75');
  const [originalPrice, setOriginalPrice] = useState('20000');
  const [volunteerBonusPortion, setVolunteerBonusPortion] = useState(true);
  const [photoUrl, setPhotoUrl] = useState<string>('');
  const [photoLoading, setPhotoLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const previewMetrics = estimateBatchMetrics(
    category,
    Number(portions) || 1,
    channel === 'thrift' ? Number(originalPrice) || 0 : 0
  );

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoLoading(true);
    setFieldErrors((prev) => ({ ...prev, imageUrl: '' }));
    try {
      const dataUrl = await compressFoodPhotoToDataUrl(file);
      setPhotoUrl(dataUrl);
    } catch (err) {
      setFieldErrors((prev) => ({
        ...prev,
        imageUrl: err instanceof Error ? err.message : 'Gagal memproses foto.'
      }));
    } finally {
      setPhotoLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setFieldErrors({});
    setGeneralError(null);
    setSubmitting(true);

    const res = await createSurplus({
      donorName,
      hubId,
      channel,
      category,
      title,
      portions: Number(portions),
      ttlMinutes: Number(ttlMinutes),
      originalPrice: channel === 'thrift' ? Number(originalPrice) : 0,
      volunteerBonusPortion,
      imageUrl: photoUrl || undefined
    });

    setSubmitting(false);
    if (res.ok) {
      selectHub(hubId);
      setActiveTab(channel === 'thrift' ? 'thrift' : 'map');
      onClose();
    } else {
      setFieldErrors(res.fieldErrors ?? {});
      setGeneralError(res.message);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-delta-ink/45 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="upload-modal-title"
      onClick={onClose}
    >
      <div
        className="delta-scroll max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-md border border-delta-border bg-atlas-white p-5 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="upload-modal-title" className="font-display text-lg font-bold text-delta-ink">
              Bagikan Makanan Berlebih
            </h2>
            <p className="mt-0.5 text-xs text-silt-muted">
              Bantu salurkan makanan layak makan agar tidak terbuang sia-sia.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup form bagi makanan"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-delta-border text-silt-muted hover:bg-delta-canvas"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-3.5">
          <div>
            <span className="block text-xs font-semibold text-delta-ink">Mau dibagi lewat mana?</span>
            <div className="mt-1 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setChannel('donation')}
                className={`min-h-[42px] rounded border px-3 py-2 text-xs font-semibold transition-colors ${
                  channel === 'donation'
                    ? 'border-estuary-teal bg-estuary-light text-estuary-teal'
                    : 'border-delta-border bg-delta-canvas text-silt-muted'
                }`}
              >
                Gratis untuk panti &amp; posko
              </button>
              <button
                type="button"
                onClick={() => setChannel('thrift')}
                className={`min-h-[42px] rounded border px-3 py-2 text-xs font-semibold transition-colors ${
                  channel === 'thrift'
                    ? 'border-turmeric-amber bg-turmeric-light text-turmeric-amber'
                    : 'border-delta-border bg-delta-canvas text-silt-muted'
                }`}
              >
                Jual makanan diskon 60%
              </button>
            </div>
          </div>

          {/* Unggah Foto Makanan */}
          <div className="rounded-md border border-delta-border bg-warm-sand p-3">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="surplus-photo" className="text-xs font-semibold text-delta-ink">
                Foto makanan (bisa unggah dari HP/laptop)
              </label>
              {photoUrl && (
                <button
                  type="button"
                  onClick={() => setPhotoUrl('')}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-cinnabar-urgent hover:underline"
                >
                  <Trash2 className="h-3 w-3" strokeWidth={1.75} />
                  Hapus foto
                </button>
              )}
            </div>

            <input
              ref={fileInputRef}
              id="surplus-photo"
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              className="sr-only"
            />

            {photoUrl ? (
              <div className="mt-2 flex items-center gap-3">
                <img
                  src={photoUrl}
                  alt="Pratinjau foto makanan"
                  className="h-20 w-28 rounded-lg border border-delta-border object-cover"
                />
                <div className="space-y-1.5 text-xs">
                  <div className="font-semibold text-estuary-teal">Foto siap ditampilkan</div>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-delta-border bg-atlas-white px-3 py-1 font-semibold text-delta-ink hover:bg-delta-canvas"
                  >
                    <Camera className="h-3.5 w-3.5" strokeWidth={1.75} />
                    Ganti foto
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-2 space-y-2">
                <button
                  type="button"
                  disabled={photoLoading}
                  onClick={() => fileInputRef.current?.click()}
                  className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded border border-dashed border-estuary-teal/50 bg-atlas-white px-3 py-2 text-xs font-semibold text-estuary-teal hover:bg-estuary-light"
                >
                  <Upload className="h-4 w-4" strokeWidth={1.75} />
                  <span>{photoLoading ? 'Memproses foto...' : 'Pilih & unggah foto makananmu'}</span>
                </button>
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                  <span className="shrink-0 text-[11px] text-silt-muted">Atau pilih contoh:</span>
                  {PRESET_FOOD_GALLERY.slice(0, 6).map((item) => (
                    <button
                      key={item.url}
                      type="button"
                      onClick={() => setPhotoUrl(item.url)}
                      className="flex shrink-0 items-center gap-1 rounded-lg border border-delta-border bg-atlas-white p-1 pr-2 text-[11px] font-medium text-delta-ink hover:border-estuary-teal"
                    >
                      <img
                        src={item.url}
                        alt=""
                        className="h-6 w-6 rounded object-cover"
                      />
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            {fieldErrors.imageUrl && (
              <p className="mt-1 text-xs text-cinnabar-urgent">{fieldErrors.imageUrl}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="donor-name" className="block text-xs font-semibold text-delta-ink">
                Nama warung atau namamu
              </label>
              <input
                id="donor-name"
                type="text"
                value={donorName}
                onChange={(e) => setDonorName(e.target.value)}
                placeholder="Mis. Warung Bu Siti"
                className="mt-1 min-h-[42px] w-full rounded-lg border border-delta-border bg-atlas-white px-3 text-sm text-delta-ink"
              />
              {fieldErrors.donorName && (
                <p className="mt-1 text-xs text-cinnabar-urgent">{fieldErrors.donorName}</p>
              )}
            </div>

            <div>
              <label htmlFor="donor-hub" className="block text-xs font-semibold text-delta-ink">
                Lokasi pengambilan
              </label>
              <select
                id="donor-hub"
                value={hubId}
                onChange={(e) => setHubId(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-lg border border-delta-border bg-atlas-white px-2.5 text-sm text-delta-ink"
              >
                {DONOR_HUBS.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.shortName} ({h.district})
                  </option>
                ))}
              </select>
              {fieldErrors.hubId && (
                <p className="mt-1 text-xs text-cinnabar-urgent">{fieldErrors.hubId}</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="surplus-title" className="block text-xs font-semibold text-delta-ink">
              Nama makanannya
            </label>
            <input
              id="surplus-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Mis. Nasi Kotak Ayam Goreng & Sayur"
              className="mt-1 min-h-[42px] w-full rounded-lg border border-delta-border bg-atlas-white px-3 text-sm text-delta-ink"
            />
            {fieldErrors.title && (
              <p className="mt-1 text-xs text-cinnabar-urgent">{fieldErrors.title}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label
                htmlFor="surplus-category"
                className="block text-xs font-semibold text-delta-ink"
              >
                Jenis makanan
              </label>
              <select
                id="surplus-category"
                value={category}
                onChange={(e) => {
                  const next = e.target.value as FoodCategory;
                  setCategory(next);
                  setTtlMinutes(String(FOOD_CATEGORY_PROFILES[next].defaultTtlMinutes));
                }}
                className="mt-1 min-h-[42px] w-full rounded-lg border border-delta-border bg-atlas-white px-2.5 text-sm text-delta-ink"
              >
                {(Object.keys(FOOD_CATEGORY_PROFILES) as FoodCategory[]).map((cat) => (
                  <option key={cat} value={cat}>
                    {FOOD_CATEGORY_PROFILES[cat].shortLabel}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="surplus-portions"
                className="block text-xs font-semibold text-delta-ink"
              >
                Jumlah porsi
              </label>
              <input
                id="surplus-portions"
                type="number"
                min={1}
                max={500}
                value={portions}
                onChange={(e) => setPortions(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-lg border border-delta-border bg-atlas-white px-3 text-sm text-delta-ink tabular-nums"
              />
              {fieldErrors.portions && (
                <p className="mt-1 text-xs text-cinnabar-urgent">{fieldErrors.portions}</p>
              )}
            </div>

            <div>
              <label htmlFor="surplus-ttl" className="block text-xs font-semibold text-delta-ink">
                Masih segar (menit)
              </label>
              <input
                id="surplus-ttl"
                type="number"
                min={20}
                max={360}
                value={ttlMinutes}
                onChange={(e) => setTtlMinutes(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-lg border border-delta-border bg-atlas-white px-3 text-sm text-delta-ink tabular-nums"
              />
              {fieldErrors.ttlMinutes && (
                <p className="mt-1 text-xs text-cinnabar-urgent">{fieldErrors.ttlMinutes}</p>
              )}
            </div>
          </div>

          {channel === 'thrift' && (
            <div>
              <label htmlFor="original-price" className="block text-xs font-semibold text-delta-ink">
                Harga normal per porsi (Rp)
              </label>
              <input
                id="original-price"
                type="number"
                min={5000}
                step={500}
                value={originalPrice}
                onChange={(e) => setOriginalPrice(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-lg border border-delta-border bg-atlas-white px-3 text-sm text-delta-ink tabular-nums"
              />
              <p className="mt-1 text-[11px] text-silt-muted tabular-nums">
                Harga jual hemat otomatis menjadi {formatIdr(previewMetrics.thriftPrice)}/porsi (88%
                diterima usahamu).
              </p>
              {fieldErrors.originalPrice && (
                <p className="mt-1 text-xs text-cinnabar-urgent">{fieldErrors.originalPrice}</p>
              )}
            </div>
          )}

          <label className="flex cursor-pointer items-center gap-2.5 rounded border border-delta-border bg-warm-sand p-3 text-xs text-delta-ink">
            <input
              type="checkbox"
              checked={volunteerBonusPortion}
              onChange={(e) => setVolunteerBonusPortion(e.target.checked)}
              className="h-4 w-4 accent-estuary-teal"
            />
            <span>Berikan 1 porsi makan gratis untuk relawan yang menjemput</span>
          </label>

          <div className="grid grid-cols-2 gap-2 rounded border border-estuary-teal/25 bg-estuary-light/60 p-3 text-center text-xs tabular-nums">
            <div>
              <div className="text-[11px] text-silt-muted">Perkiraan berat makanan</div>
              <div className="font-bold text-delta-ink">{previewMetrics.weightKg} kg</div>
            </div>
            <div>
              <div className="text-[11px] text-silt-muted">Sampah tercegah ke TPA</div>
              <div className="font-bold text-estuary-teal">{previewMetrics.weightKg} kg</div>
            </div>
          </div>

          {generalError && (
            <div className="rounded border border-cinnabar-urgent/40 bg-cinnabar-light px-3 py-2 text-xs font-medium text-cinnabar-urgent">
              {generalError}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded border border-delta-border px-4 py-2 text-sm font-semibold text-delta-ink hover:bg-delta-canvas"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="min-h-[44px] rounded bg-estuary-teal px-5 py-2 text-sm font-semibold text-white hover:bg-delta-pine disabled:opacity-60"
            >
              {submitting ? 'Mengunggah...' : 'Bagikan sekarang'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
