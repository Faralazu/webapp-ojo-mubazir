import React, { useState } from 'react';
import { Building2, Fuel, Leaf, Scale, ShieldCheck, Utensils } from 'lucide-react';
import { useLumbungStore } from '../../store/useLumbungStore';
import type { CsrTier } from '../../types/domain';
import { formatIdr } from '../../utils/formatters';

export const ImpactCsrView: React.FC = () => {
  const { snapshot, submitCsrPledge } = useLumbungStore();
  const { impactStats } = snapshot;

  const [sponsorName, setSponsorName] = useState('');
  const [tier, setTier] = useState<CsrTier>('industrial_esg');
  const [budgetIdr, setBudgetIdr] = useState(2500000);
  const [note, setNote] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Proyeksi dampak dari dana BBM relawan (rata-rata 1 misi = Rp 10.000 BBM & mengantar ~18 kg pangan)
  const projectedMissions = Math.floor(budgetIdr / 10000);
  const projectedKg = projectedMissions * 18;
  const projectedCo2 = Math.round(projectedKg * 2.5);

  // Target awal pilot harian Sidoarjo (1.000 kg / hari dialihkan dari TPA Jabon)
  const dailyPilotTargetKg = 1000;
  const progressPct = Math.min(
    100,
    Math.round((impactStats.totalSavedKg / dailyPilotTargetKg) * 100)
  );

  const pledges = Object.values(snapshot.csrPledges).sort((a, b) => b.createdAt - a.createdAt);

  const handleQuickDonate = async (amount: number) => {
    await submitCsrPledge({
      sponsorName: 'Warga Sidoarjo Peduli',
      tier: 'micro_fuel',
      amountIdr: amount,
      note: `Traktir bensin relawan sebesar ${formatIdr(amount)}.`
    });
  };

  const handleCsrSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg(null);
    setSubmitting(true);
    const res = await submitCsrPledge({
      sponsorName,
      tier,
      amountIdr: budgetIdr,
      note
    });
    setSubmitting(false);
    if (res.ok) {
      setSponsorName('');
      setNote('');
    } else {
      setErrorMsg(res.message);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
      {/* Konteks Data Nyata Sidoarjo */}
      <section className="rounded-md border border-delta-border bg-atlas-white p-5 shadow-card">
        <div className="max-w-3xl">
          <h2 className="font-display text-xl font-bold text-delta-ink sm:text-2xl">
            Dampak Nyata di Sidoarjo &amp; TPA Jabon
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-silt-muted">
            Setiap hari TPA Griyo Mulyo Jabon menerima 550–600 ton sampah dengan gunungan setinggi
            15–25 meter, dan hampir 59% adalah sisa makanan. Sementara itu, masih ada 108 ribu
            warga rentan dan posko banjir yang membutuhkan pasokan makanan layak.
          </p>
        </div>

        {/* 4 Metrik Dampak Utama */}
        <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded border border-delta-border bg-delta-canvas p-3.5 sm:p-4 tabular-nums">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-silt-muted">
              <Scale className="h-4 w-4 shrink-0 text-estuary-teal" strokeWidth={1.75} />
              <span>Dicegah dari TPA Jabon</span>
            </div>
            <div className="mt-1 whitespace-nowrap text-lg font-extrabold text-delta-ink sm:text-xl lg:text-2xl">
              {impactStats.totalSavedKg.toLocaleString('id-ID')} kg
            </div>
          </div>
          <div className="rounded border border-delta-border bg-delta-canvas p-3.5 sm:p-4 tabular-nums">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-silt-muted">
              <Utensils className="h-4 w-4 shrink-0 text-turmeric-amber" strokeWidth={1.75} />
              <span>Porsi gizi tersalurkan</span>
            </div>
            <div className="mt-1 whitespace-nowrap text-lg font-extrabold text-delta-ink sm:text-xl lg:text-2xl">
              {impactStats.totalPortions.toLocaleString('id-ID')} porsi
            </div>
          </div>
          <div className="rounded border border-delta-border bg-delta-canvas p-3.5 sm:p-4 tabular-nums">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-silt-muted">
              <Leaf className="h-4 w-4 shrink-0 text-estuary-teal" strokeWidth={1.75} />
              <span>Emisi CO2e dicegah</span>
            </div>
            <div className="mt-1 whitespace-nowrap text-lg font-extrabold text-estuary-teal sm:text-xl lg:text-2xl">
              {impactStats.totalCo2PreventedKg.toLocaleString('id-ID')} kg
            </div>
          </div>
          <div className="rounded border border-delta-border bg-delta-canvas p-3.5 sm:p-4 tabular-nums">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-silt-muted">
              <Fuel className="h-4 w-4 shrink-0 text-turmeric-amber" strokeWidth={1.75} />
              <span>Kas uang bensin relawan</span>
            </div>
            <div className="mt-1 whitespace-nowrap text-base font-extrabold text-delta-ink sm:text-xl lg:text-2xl">
              {formatIdr(impactStats.bbmFundPoolIdr)}
            </div>
          </div>
        </div>

        {/* Bar Target Pengalihan */}
        <div className="mt-5 rounded border border-delta-border bg-delta-canvas p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-delta-ink">
              Capaian target pengalihan harian pilot kabupaten (1.000 kg/hari)
            </span>
            <span className="font-bold text-estuary-teal tabular-nums">{progressPct}%</span>
          </div>
          <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-delta-border">
            <div
              className="h-full rounded-full bg-estuary-teal transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </section>

      {/* Model Keberlanjutan Finansial & Traktir Bensin Relawan */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="space-y-4 rounded-md border border-delta-border bg-atlas-white p-5 lg:col-span-5">
          <h2 className="text-lg font-bold text-delta-ink">
            Traktir Bensin Relawan Sidoarjo
          </h2>
          <p className="text-xs leading-relaxed text-silt-muted">
            Relawan tidak digaji tetap, tetapi menerima penggantian uang saku BBM Rp 5.000–Rp 15.000
            tiap misi selesai. Anda dapat langsung mengisi kas subsidi BBM misi donasi panti dan
            posko banjir.
          </p>

          <div className="grid grid-cols-3 gap-2">
            {[10000, 25000, 50000].map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => handleQuickDonate(amt)}
                className="min-h-[46px] rounded border border-estuary-teal bg-estuary-light px-2 py-2 text-xs font-bold text-estuary-teal transition-colors hover:bg-estuary-teal hover:text-white tabular-nums"
              >
                {formatIdr(amt)}
              </button>
            ))}
          </div>

          <div className="rounded border border-delta-border bg-delta-canvas p-4 text-xs">
            <h3 className="flex items-center gap-1.5 font-bold text-delta-ink">
              <ShieldCheck className="h-4 w-4 text-estuary-teal" strokeWidth={1.75} />
              Bagaimana Platform Ini Mandiri Secara Finansial?
            </h3>
            <ul className="mt-2 space-y-1.5 text-silt-muted">
              <li>
                1. <strong className="text-delta-ink">Komisi 12% Makanan Diskon</strong> dari
                penjualan makanan sisa UMKM (88% tetap milik UMKM).
              </li>
              <li>
                2. <strong className="text-delta-ink">Sponsorship ESG &amp; CSR Industri</strong>{' '}
                kawasan SIER, Waru, Gedangan, Krian, dan Jabon.
              </li>
              <li>
                3. <strong className="text-delta-ink">Analitik Dapur B2B</strong> untuk katering
                dan hotel menengah-besar menekan pemborosan bahan.
              </li>
              <li>
                4. <strong className="text-delta-ink">100% gratis selamanya</strong> untuk panti
                asuhan, kader posyandu, dan posko tanggap banjir.
              </li>
            </ul>
          </div>
        </section>

        {/* Kalkulator & Komitmen CSR Korporasi */}
        <section className="rounded-md border border-delta-border bg-atlas-white p-5 shadow-card lg:col-span-7">
          <h2 className="flex items-center gap-2 text-lg font-bold text-delta-ink">
            <Building2 className="h-5 w-5 text-estuary-teal" strokeWidth={1.75} />
            Simulasi Bantuan Perusahaan &amp; Komunitas
          </h2>
          <p className="mt-1 text-xs text-silt-muted">
            Hitung seberapa banyak pengantaran makanan ke panti dan posko yang bisa dibantu oleh
            dana CSR perusahaan atau komunitasmu.
          </p>

          <form onSubmit={handleCsrSubmit} className="mt-4 space-y-3.5">
            <div>
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="csr-budget" className="font-semibold text-delta-ink">
                  Anggaran dukungan BBM &amp; operasional
                </label>
                <span className="text-sm font-extrabold text-estuary-teal tabular-nums">
                  {formatIdr(budgetIdr)}
                </span>
              </div>
              <input
                id="csr-budget"
                type="range"
                min={100000}
                max={10000000}
                step={100000}
                value={budgetIdr}
                onChange={(e) => setBudgetIdr(Number(e.target.value))}
                className="mt-2 w-full accent-estuary-teal"
              />
              <div className="mt-2 grid grid-cols-3 gap-2 rounded border border-delta-border bg-estuary-light/60 p-3 text-center text-xs tabular-nums">
                <div>
                  <div className="text-[11px] text-silt-muted">Misi terdanai</div>
                  <div className="font-extrabold text-delta-ink">{projectedMissions} misi</div>
                </div>
                <div>
                  <div className="text-[11px] text-silt-muted">Pangan selamat</div>
                  <div className="font-extrabold text-estuary-teal">
                    {projectedKg.toLocaleString('id-ID')} kg
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-silt-muted">Cegah CO2e</div>
                  <div className="font-extrabold text-delta-ink">
                    {projectedCo2.toLocaleString('id-ID')} kg
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="csr-name" className="block text-xs font-semibold text-delta-ink">
                  Nama perusahaan atau instansi
                </label>
                <input
                  id="csr-name"
                  type="text"
                  required
                  value={sponsorName}
                  onChange={(e) => setSponsorName(e.target.value)}
                  placeholder="Mis. PT Industri Delta Jaya"
                  className="mt-1 min-h-[42px] w-full rounded-lg border border-delta-border bg-atlas-white px-3 text-sm text-delta-ink"
                />
              </div>
              <div>
                <label htmlFor="csr-tier" className="block text-xs font-semibold text-delta-ink">
                  Skema kemitraan
                </label>
                <select
                  id="csr-tier"
                  value={tier}
                  onChange={(e) => setTier(e.target.value as CsrTier)}
                  className="mt-1 min-h-[42px] w-full rounded-lg border border-delta-border bg-atlas-white px-2.5 text-sm text-delta-ink"
                >
                  <option value="industrial_esg">Sponsor ESG Korporasi</option>
                  <option value="sme_partner">Mitra UMKM / Komunitas</option>
                  <option value="micro_fuel">Donasi BBM Publik</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="csr-note" className="block text-xs font-semibold text-delta-ink">
                Pesan atau fokus wilayah (opsional)
              </label>
              <input
                id="csr-note"
                type="text"
                maxLength={140}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Mis. Prioritaskan pengantaran ke posko banjir Tanggulangin"
                className="mt-1 min-h-[42px] w-full rounded-lg border border-delta-border bg-atlas-white px-3 text-sm text-delta-ink"
              />
            </div>

            {errorMsg && (
              <div className="rounded-lg border border-cinnabar-urgent/40 bg-cinnabar-light px-3 py-2 text-xs font-medium text-cinnabar-urgent">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="min-h-[44px] w-full rounded bg-estuary-teal px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0A4A44] disabled:opacity-60"
            >
              {submitting ? 'Mencatat komitmen...' : 'Catat komitmen dukungan BBM'}
            </button>
          </form>
        </section>
      </div>

      {/* Daftar Mitra Pendukung */}
      <section className="rounded-md border border-delta-border bg-atlas-white p-5">
        <h2 className="text-base font-bold text-delta-ink">
          Pendukung Operasional BBM Relawan ({pledges.length})
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
          {pledges.map((p) => (
            <div
              key={p.id}
              className="flex items-start justify-between gap-3 rounded border border-delta-border bg-delta-canvas p-3.5 text-xs"
            >
              <div>
                <div className="font-bold text-delta-ink">{p.sponsorName}</div>
                <p className="mt-0.5 text-silt-muted">{p.note}</p>
              </div>
              <span className="shrink-0 rounded-lg bg-estuary-light px-2.5 py-1 font-bold text-estuary-teal tabular-nums">
                {formatIdr(p.amountIdr)}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
