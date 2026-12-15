import React, { useState } from 'react';
import { CheckCircle2, HeartHandshake, MapPin, Send, Truck } from 'lucide-react';
import { PANTRY_HUBS, SIDOARJO_HUBS_MAP } from '../../data/sidoarjoHubs';
import { PANTRY_FOCUS_LABELS } from '../../engine/nutritionEstimator';
import { useLumbungStore } from '../../store/useLumbungStore';
import type { PantryFocus } from '../../types/domain';

export const PantryPortal: React.FC = () => {
  const { snapshot, createPantryRequest, markRequestDelivered, selectHub, setActiveTab } =
    useLumbungStore();

  const [hubId, setHubId] = useState(PANTRY_HUBS[0].id);
  const [priorityNeed, setPriorityNeed] = useState<PantryFocus>(
    PANTRY_HUBS[0].focusTag ?? 'siaga_banjir'
  );
  const [portionsNeeded, setPortionsNeeded] = useState('45');
  const [urgencyLevel, setUrgencyLevel] = useState<1 | 2 | 3>(2);
  const [note, setNote] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const requests = Object.values(snapshot.pantryRequests).sort((a, b) => {
    if (a.fulfilled !== b.fulfilled) return a.fulfilled ? 1 : -1;
    return b.urgencyLevel - a.urgencyLevel || b.createdAt - a.createdAt;
  });

  const activeMissions = Object.values(snapshot.missions).filter(
    (m) => m.status === 'open' || m.status === 'accepted' || m.status === 'picked_up'
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setFormError(null);
    setSubmitting(true);
    const res = await createPantryRequest({
      hubId,
      priorityNeed,
      portionsNeeded: Number(portionsNeeded),
      urgencyLevel,
      note
    });
    setSubmitting(false);
    if (res.ok) {
      setNote('');
    } else {
      setFormError(res.message);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Form Ajukan Kebutuhan Posko */}
        <section className="rounded-md border border-delta-border bg-atlas-white p-5 shadow-card lg:col-span-5">
          <h2 className="flex items-center gap-2 text-lg font-bold text-delta-ink">
            <HeartHandshake className="h-5 w-5 text-estuary-teal" strokeWidth={1.75} />
            Ajukan Kebutuhan Posko atau Panti
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-silt-muted">
            Untuk pengurus panti asuhan, posyandu balita, atau posko banjir Sidoarjo. Makanan donasi
            yang masuk akan langsung diprioritaskan ke tempatmu.
          </p>

          <form onSubmit={handleSubmit} className="mt-4 space-y-3">
            <div>
              <label htmlFor="pantry-hub" className="block text-xs font-semibold text-delta-ink">
                Posko atau panti tujuan
              </label>
              <select
                id="pantry-hub"
                value={hubId}
                onChange={(e) => {
                  const id = e.target.value;
                  setHubId(id);
                  const found = SIDOARJO_HUBS_MAP[id];
                  if (found?.focusTag) setPriorityNeed(found.focusTag);
                }}
                className="mt-1 min-h-[42px] w-full rounded-lg border border-delta-border bg-atlas-white px-2.5 text-sm text-delta-ink"
              >
                {PANTRY_HUBS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="pantry-focus" className="block text-xs font-semibold text-delta-ink">
                  Fokus kebutuhan gizi
                </label>
                <select
                  id="pantry-focus"
                  value={priorityNeed}
                  onChange={(e) => setPriorityNeed(e.target.value as PantryFocus)}
                  className="mt-1 min-h-[42px] w-full rounded-lg border border-delta-border bg-atlas-white px-2.5 text-sm text-delta-ink"
                >
                  {(Object.keys(PANTRY_FOCUS_LABELS) as PantryFocus[]).map((k) => (
                    <option key={k} value={k}>
                      {PANTRY_FOCUS_LABELS[k]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="pantry-portions"
                  className="block text-xs font-semibold text-delta-ink"
                >
                  Jumlah porsi dibutuhkan
                </label>
                <input
                  id="pantry-portions"
                  type="number"
                  min={5}
                  max={400}
                  value={portionsNeeded}
                  onChange={(e) => setPortionsNeeded(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-lg border border-delta-border bg-atlas-white px-3 text-sm text-delta-ink tabular-nums"
                />
              </div>
            </div>

            <div>
              <label htmlFor="pantry-urgency" className="block text-xs font-semibold text-delta-ink">
                Tingkat urgensi
              </label>
              <select
                id="pantry-urgency"
                value={urgencyLevel}
                onChange={(e) => setUrgencyLevel(Number(e.target.value) as 1 | 2 | 3)}
                className="mt-1 min-h-[42px] w-full rounded-lg border border-delta-border bg-atlas-white px-2.5 text-sm text-delta-ink"
              >
                <option value={1}>Normal — stok cadangan harian</option>
                <option value={2}>Tinggi — jadwal makan hari ini</option>
                <option value={3}>Darurat — posko banjir / gizi mendesak</option>
              </select>
            </div>

            <div>
              <label htmlFor="pantry-note" className="block text-xs font-semibold text-delta-ink">
                Catatan kondisi lapangan (opsional)
              </label>
              <textarea
                id="pantry-note"
                rows={2}
                maxLength={160}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Mis. Akses jalan desa masih tergenang 30 cm, butuh kemasan siap makan."
                className="mt-1 w-full rounded-lg border border-delta-border bg-atlas-white p-2.5 text-sm text-delta-ink"
              />
            </div>

            {formError && (
              <div className="rounded-lg border border-cinnabar-urgent/40 bg-cinnabar-light px-3 py-2 text-xs font-medium text-cinnabar-urgent">
                {formError}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded bg-estuary-teal px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0A4A44] disabled:opacity-60"
            >
              <Send className="h-4 w-4" strokeWidth={1.75} />
              {submitting ? 'Mengirim...' : 'Ajukan kebutuhan pangan'}
            </button>
          </form>
        </section>

        {/* Daftar Posko & Permintaan Masuk */}
        <section className="space-y-4 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-delta-ink">
              Daftar Permintaan Posko ({requests.length})
            </h2>
          </div>

          <div className="space-y-3">
            {requests.map((req) => {
              const hub = SIDOARJO_HUBS_MAP[req.hubId];
              const incoming = activeMissions.filter((m) => m.targetHubId === req.hubId);

              return (
                <article
                  key={req.id}
                  className="rounded-md border border-delta-border bg-atlas-white p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-md px-2 py-0.5 text-xs font-semibold ${
                            req.fulfilled
                              ? 'bg-estuary-light text-estuary-teal'
                              : req.urgencyLevel === 3
                                ? 'bg-cinnabar-light text-cinnabar-urgent'
                                : 'bg-turmeric-light text-turmeric-amber'
                          }`}
                        >
                          {req.fulfilled
                            ? 'Terpenuhi'
                            : req.urgencyLevel === 3
                              ? 'Darurat'
                              : req.urgencyLevel === 2
                                ? 'Prioritas tinggi'
                                : 'Kebutuhan rutin'}
                        </span>
                        <span className="text-xs font-semibold text-silt-muted">
                          {PANTRY_FOCUS_LABELS[req.priorityNeed]}
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-base font-bold text-delta-ink">
                        {hub?.name ?? req.hubId}
                      </h3>
                    </div>

                    <span className="rounded-lg border border-delta-border bg-delta-canvas px-2.5 py-1 text-xs font-bold text-delta-ink tabular-nums">
                      {req.portionsNeeded} porsi
                    </span>
                  </div>

                  <p className="mt-2 text-xs leading-relaxed text-silt-muted">{req.note}</p>

                  {incoming.length > 0 && !req.fulfilled && (
                    <div className="mt-3 rounded border border-estuary-teal/25 bg-estuary-light/60 p-2.5 text-xs text-estuary-teal">
                      <div className="flex items-center gap-1.5 font-semibold">
                        <Truck className="h-3.5 w-3.5" strokeWidth={1.75} />
                        {incoming.length} misi pengantaran sedang dialokasikan ({incoming[0].totalPortions}{' '}
                        porsi, estimasi {incoming[0].estimatedMinutes} menit)
                      </div>
                    </div>
                  )}

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-delta-border pt-3">
                    <button
                      type="button"
                      onClick={() => {
                        selectHub(req.hubId);
                        setActiveTab('map');
                      }}
                      className="inline-flex min-h-[38px] items-center gap-1 text-xs font-semibold text-estuary-teal hover:underline"
                    >
                      <MapPin className="h-3.5 w-3.5" strokeWidth={1.75} />
                      Lihat di peta lokasi
                    </button>

                    {!req.fulfilled ? (
                      <button
                        type="button"
                        onClick={() => markRequestDelivered(req.id)}
                        className="inline-flex min-h-[38px] items-center gap-1 rounded border border-estuary-teal bg-atlas-white px-3 py-1.5 text-xs font-semibold text-estuary-teal hover:bg-estuary-light"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                        Konfirmasi diterima
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-estuary-teal">
                        <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />
                        Paket telah diterima posko
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
