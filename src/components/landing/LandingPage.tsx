import React, { useState } from 'react';
import {
  Clock,
  HeartHandshake,
  Map as MapIcon,
  MapPin,
  PlusCircle,
  ShoppingBag,
  Truck
} from 'lucide-react';
import { BRAND_NAME, BRAND_TAGLINE, MASCOT_IMAGES, MASCOT_NAME } from '../../data/brandConfig';
import { SIDOARJO_HUBS_MAP } from '../../data/sidoarjoHubs';
import { useLumbungStore } from '../../store/useLumbungStore';
import type { SurplusBatch } from '../../types/domain';
import {
  formatFriendlyCountdown,
  formatIdr,
  getBatchImage,
  isCriticalTtl
} from '../../utils/formatters';
import { PickupPassModal } from '../thrift/PickupPassModal';

export const LandingPage: React.FC = () => {
  const {
    snapshot,
    now,
    setActiveTab,
    openImpactTab,
    setUploadModalOpen,
    selectHub,
    resetDemoData
  } = useLumbungStore();
  const [claimingBatch, setClaimingBatch] = useState<SurplusBatch | null>(null);

  const featuredThrift = Object.values(snapshot.batches)
    .filter(
      (b) =>
        b.channel === 'thrift' &&
        b.status === 'available' &&
        b.portionsLeft > 0 &&
        b.expiresAt - now >= 10 * 60_000
    )
    .sort((a, b) => a.expiresAt - b.expiresAt)
    .slice(0, 3);

  const openMissionsCount = Object.values(snapshot.missions).filter(
    (m) => m.status === 'open'
  ).length;

  return (
    <div className="overflow-x-clip bg-delta-canvas">
      {/* 1. Hero Editorial Band (Maskot Cak Udi besar menyatu di panel utama) */}
      <section className="mx-auto max-w-6xl px-4 pt-5 sm:px-6 sm:pt-7">
        <div className="relative rounded-lg bg-delta-pine text-white shadow-lift">
          <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-lg">
            <svg
              viewBox="0 0 600 400"
              className="absolute -right-24 -top-24 h-80 w-80 opacity-15"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M40 220C140 120 260 120 360 220C460 320 520 320 580 220"
                stroke="#FDF4E3"
                strokeWidth="28"
                strokeLinecap="round"
              />
              <path
                d="M20 300C120 200 240 200 340 300C440 400 500 400 560 300"
                stroke="#C88212"
                strokeWidth="16"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <div className="relative grid grid-cols-1 items-center gap-7 p-6 sm:p-9 lg:grid-cols-12 lg:gap-10 lg:p-11">
            <div className="space-y-5 lg:col-span-6">
              <h1 className="font-display text-3xl font-extrabold leading-[1.12] tracking-tight text-white sm:text-4xl lg:text-[44px]">
                {BRAND_TAGLINE}
              </h1>

              <p className="max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">
                Temukan roti, nasi lauk, dan sayur segar dari warung atau pasar terdekat dengan
                diskon sampai 60%. Makanan berlebih lainnya kami antar gratis ke panti asuhan dan
                posko warga sebelum basi.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setUploadModalOpen(true, { channel: 'donation' })}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded bg-atlas-white px-5 py-3 text-sm font-extrabold text-delta-pine shadow-sm transition-transform hover:-translate-y-0.5 hover:bg-turmeric-light"
                >
                  <PlusCircle className="h-4 w-4" strokeWidth={2.25} />
                  <span>Bagi Makanan</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('thrift')}
                  className="min-h-[46px] rounded bg-turmeric-amber px-5 py-3 text-sm font-bold text-white shadow-sm transition-transform hover:-translate-y-0.5 hover:bg-[#B4720B]"
                >
                  Cari Makanan Diskon
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('map')}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
                >
                  <MapIcon className="h-4 w-4" strokeWidth={1.75} />
                  <span>Lihat Peta Lokasi</span>
                </button>
              </div>
            </div>

            <div className="relative lg:col-span-6">
              <div className="relative">
                <div className="overflow-hidden rounded-md border border-white/15 bg-delta-ink/30 shadow-lg">
                  <img
                    src="/images/hero-sidoarjo-rescue.jpg"
                    alt="Penjual kuliner Sidoarjo menyerahkan paket makanan layak konsumsi kepada relawan kurir"
                    className="aspect-[16/10] w-full object-cover"
                  />
                </div>

                <img
                  src={MASCOT_IMAGES.landing}
                  alt={`${MASCOT_NAME} — Maskot Arek Sidoarjo mengajak berbagi makanan`}
                  className="pointer-events-none select-none absolute -bottom-2 -right-2 z-20 w-32 drop-shadow-[0_14px_24px_rgba(4,24,22,0.45)] sm:-bottom-14 sm:-right-6 sm:w-44 lg:-bottom-16 lg:-right-10 lg:w-52 xl:-right-12 xl:w-56"
                />
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2 rounded-md border border-white/15 bg-white/95 p-3 text-delta-ink shadow-md sm:relative sm:z-10 sm:ml-3 sm:mr-36 sm:-mt-8 lg:mr-44 xl:mr-48">
                <div className="text-center tabular-nums">
                  <div className="text-sm font-extrabold text-estuary-teal sm:text-lg">
                    {snapshot.impactStats.totalSavedKg.toLocaleString('id-ID')} kg
                  </div>
                  <div className="text-[11px] font-medium text-silt-muted">
                    Makanan terselamatkan
                  </div>
                </div>
                <div className="border-x border-delta-border text-center tabular-nums">
                  <div className="text-sm font-extrabold text-turmeric-amber sm:text-lg">
                    Diskon 60%
                  </div>
                  <div className="text-[11px] font-medium text-silt-muted">
                    Untuk makanan diskon
                  </div>
                </div>
                <div className="text-center tabular-nums">
                  <div className="text-sm font-extrabold text-delta-ink sm:text-lg">
                    {openMissionsCount} antaran
                  </div>
                  <div className="text-[11px] font-medium text-silt-muted">
                    Butuh relawan antar
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Mau Mulai dari Mana? (Kotak 2x2 dengan Gambar Nyata) */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-bold text-delta-ink sm:text-3xl">
            Mau mulai dari mana hari ini?
          </h2>
          <p className="mt-1.5 text-sm text-silt-muted">
            Pilih kebutuhanmu saat ini. Semua layanan di {BRAND_NAME} bisa langsung dicoba tanpa
            proses yang rumit.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
          <button
            type="button"
            onClick={() => setActiveTab('thrift')}
            className="group flex flex-col overflow-hidden rounded-md border border-delta-border bg-atlas-white text-left shadow-card transition-all hover:-translate-y-0.5 hover:border-estuary-teal sm:flex-row"
          >
            <div className="relative h-44 w-full shrink-0 overflow-hidden bg-warm-sand sm:h-auto sm:w-44">
              <img
                src="/images/food-rice-bowl.jpg"
                alt="Makanan diskon dari warung Sidoarjo"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </div>
            <div className="flex flex-1 flex-col justify-between p-4">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded bg-turmeric-light px-2 py-0.5 text-xs font-bold text-turmeric-amber">
                  <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.85} />
                  <span>Hemat s/d 60%</span>
                </div>
                <h3 className="mt-2 text-base font-bold text-delta-ink">Beli Makanan Diskon</h3>
                <p className="mt-1 text-xs leading-relaxed text-silt-muted">
                  Dapatkan nasi lauk, roti sore, sampai sayur pasar layak santap dengan harga miring
                  sebelum tutup toko.
                </p>
              </div>
              <span className="mt-3 text-xs font-bold text-estuary-teal group-hover:underline">
                Lihat makanan diskon
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setUploadModalOpen(true, { channel: 'donation' })}
            className="group flex flex-col overflow-hidden rounded-md border border-delta-border bg-atlas-white text-left shadow-card transition-all hover:-translate-y-0.5 hover:border-estuary-teal sm:flex-row"
          >
            <div className="relative h-44 w-full shrink-0 overflow-hidden bg-warm-sand sm:h-auto sm:w-44">
              <img
                src="/images/food-nasi-kotak.jpg"
                alt="Nasi kotak siap dibagikan"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </div>
            <div className="flex flex-1 flex-col justify-between p-4">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded bg-estuary-light px-2 py-0.5 text-xs font-bold text-estuary-teal">
                  <PlusCircle className="h-3.5 w-3.5" strokeWidth={1.85} />
                  <span>Cepat 15 detik</span>
                </div>
                <h3 className="mt-2 text-base font-bold text-delta-ink">Bagi Makanan Berlebih</h3>
                <p className="mt-1 text-xs leading-relaxed text-silt-muted">
                  Ada sisa jualan warung, toko roti, atau acara keluarga? Bagikan ke warga atau
                  panti dengan foto aslinya.
                </p>
              </div>
              <span className="mt-3 text-xs font-bold text-estuary-teal group-hover:underline">
                Bagikan makanan sekarang
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('volunteer')}
            className="group flex flex-col overflow-hidden rounded-md border border-delta-border bg-atlas-white text-left shadow-card transition-all hover:-translate-y-0.5 hover:border-estuary-teal sm:flex-row"
          >
            <div className="relative h-44 w-full shrink-0 overflow-hidden bg-warm-sand sm:h-auto sm:w-44">
              <img
                src="/images/volunteer-community.jpg"
                alt="Relawan pengantar makanan Sidoarjo"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </div>
            <div className="flex flex-1 flex-col justify-between p-4">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded bg-estuary-light px-2 py-0.5 text-xs font-bold text-estuary-teal">
                  <Truck className="h-3.5 w-3.5" strokeWidth={1.85} />
                  <span>Uang bensin &amp; poin</span>
                </div>
                <h3 className="mt-2 text-base font-bold text-delta-ink">Jadi Relawan Antar</h3>
                <p className="mt-1 text-xs leading-relaxed text-silt-muted">
                  Bantu antar makanan donasi ke panti atau posko banjir, dapat uang bensin Rp 5–15
                  ribu dan poin jajan.
                </p>
              </div>
              <span className="mt-3 text-xs font-bold text-estuary-teal group-hover:underline">
                Gabung relawan
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => openImpactTab('pantry')}
            className="group flex flex-col overflow-hidden rounded-md border border-delta-border bg-atlas-white text-left shadow-card transition-all hover:-translate-y-0.5 hover:border-estuary-teal sm:flex-row"
          >
            <div className="relative h-44 w-full shrink-0 overflow-hidden bg-warm-sand sm:h-auto sm:w-44">
              <img
                src="/images/pantry-sharing.jpg"
                alt="Posko warga dan panti berbagi makanan"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </div>
            <div className="flex flex-1 flex-col justify-between p-4">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded bg-cinnabar-light px-2 py-0.5 text-xs font-bold text-cinnabar-urgent">
                  <HeartHandshake className="h-3.5 w-3.5" strokeWidth={1.85} />
                  <span>Gratis untuk panti</span>
                </div>
                <h3 className="mt-2 text-base font-bold text-delta-ink">Posko &amp; Bantu Bensin</h3>
                <p className="mt-1 text-xs leading-relaxed text-silt-muted">
                  Ajukan kebutuhan makanan panti/posko banjir atau ikut patungan uang bensin untuk
                  para relawan pengantar.
                </p>
              </div>
              <span className="mt-3 text-xs font-bold text-estuary-teal group-hover:underline">
                Buka posko &amp; dampak
              </span>
            </div>
          </button>
        </div>
      </section>

      {/* 3. Makanan Diskon Terdekat */}
      {featuredThrift.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pb-10 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-bold text-delta-ink sm:text-3xl">
                Makanan diskon tersedia hari ini
              </h2>
              <p className="mt-1 text-sm text-silt-muted">
                Pesan sekarang lalu ambil langsung di warung atau pasar terkait sebelum waktunya
                habis.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('thrift')}
              className="min-h-[40px] rounded border border-delta-border bg-atlas-white px-4 py-2 text-xs font-bold text-estuary-teal hover:bg-estuary-light"
            >
              Lihat semua makanan diskon
            </button>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
            {featuredThrift.map((batch) => {
              const hub = SIDOARJO_HUBS_MAP[batch.hubId];
              const critical = isCriticalTtl(batch.expiresAt, now);
              const discountPct =
                batch.originalPrice > 0
                  ? Math.round((1 - batch.thriftPrice / batch.originalPrice) * 100)
                  : 60;

              return (
                <article
                  key={batch.id}
                  className="group flex flex-col overflow-hidden rounded-md border border-delta-border bg-atlas-white shadow-card transition-shadow hover:shadow-lift"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-warm-sand">
                    <img
                      src={getBatchImage(batch)}
                      alt={batch.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute left-3 top-3 rounded-sm bg-turmeric-amber px-2.5 py-1 text-xs font-bold text-white shadow-sm tabular-nums">
                      Diskon {discountPct}%
                    </div>
                    <div
                      className={`absolute right-3 top-3 inline-flex items-center gap-1 rounded-sm px-2.5 py-1 text-xs font-bold shadow-sm tabular-nums ${
                        critical
                          ? 'bg-cinnabar-urgent text-white'
                          : 'bg-atlas-white/95 text-delta-ink'
                      }`}
                    >
                      <Clock className="h-3.5 w-3.5" strokeWidth={2} />
                      <span>{formatFriendlyCountdown(batch.expiresAt, now)}</span>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <h3 className="text-base font-bold text-delta-ink">{batch.title}</h3>
                      <p className="mt-0.5 text-xs text-silt-muted">{batch.donorName}</p>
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
                          {hub?.shortName}, {hub?.district}
                        </span>
                      </button>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-delta-border pt-3">
                      <div>
                        <div className="text-xs text-silt-muted line-through tabular-nums">
                          {formatIdr(batch.originalPrice)}
                        </div>
                        <div className="text-lg font-extrabold text-estuary-teal tabular-nums">
                          {formatIdr(batch.thriftPrice)}
                          <span className="ml-1 text-xs font-medium text-silt-muted">
                            ({batch.portionsLeft} porsi)
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setClaimingBatch(batch)}
                        className="min-h-[42px] rounded bg-estuary-teal px-4 py-2 text-xs font-bold text-white hover:bg-delta-pine"
                      >
                        Pesan sekarang
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* 4. Cara Kerjanya Simpel Banget */}
      <section className="border-y border-delta-border bg-warm-sand py-11">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-bold text-delta-ink sm:text-3xl">
              Cara kerjanya simpel banget
            </h2>
            <p className="mt-1.5 text-sm text-silt-muted">
              Dari dapur warung dan pasar di Sidoarjo langsung ke meja makan warga atau panti tanpa
              lewat TPA.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
            <div className="overflow-hidden rounded-md border border-delta-border bg-atlas-white shadow-card">
              <img
                src="/images/food-bakery.jpg"
                alt="Roti dan kue layak makan dari toko roti Sidoarjo"
                className="aspect-[16/10] w-full object-cover"
              />
              <div className="p-4">
                <div className="text-xs font-bold text-turmeric-amber">Langkah 1</div>
                <h3 className="mt-1 text-base font-bold text-delta-ink">
                  Warung atau warga bagi makanan
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-silt-muted">
                  Makanan layak konsumsi yang berlebih diunggah dalam 15 detik, baik untuk dijual
                  diskon 60% maupun disumbangkan gratis.
                </p>
              </div>
            </div>

            <div className="overflow-hidden rounded-md border border-delta-border bg-atlas-white shadow-card">
              <img
                src="/images/volunteer-community.jpg"
                alt="Relawan muda menyiapkan tas antar makanan di Sidoarjo"
                className="aspect-[16/10] w-full object-cover"
              />
              <div className="p-4">
                <div className="text-xs font-bold text-estuary-teal">Langkah 2</div>
                <h3 className="mt-1 text-base font-bold text-delta-ink">
                  Warga memesan atau relawan menjemput
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-silt-muted">
                  Pembeli mengambil pesanan dengan kode QR. Untuk donasi panti, relawan terdekat
                  mengambil rute paling singkat agar makanan sampai masih hangat.
                </p>
              </div>
            </div>

            <div className="overflow-hidden rounded-md border border-delta-border bg-atlas-white shadow-card">
              <img
                src="/images/pantry-sharing.jpg"
                alt="Warga dan pengurus posko menerima paket makanan hangat bersama"
                className="aspect-[16/10] w-full object-cover"
              />
              <div className="p-4">
                <div className="text-xs font-bold text-estuary-teal">Langkah 3</div>
                <h3 className="mt-1 text-base font-bold text-delta-ink">
                  Sampai ke yang butuh &amp; kurangi sampah
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-silt-muted">
                  Panti asuhan dan posko banjir menerima gizi layak, relawan dapat uang bensin dan
                  poin jajan, dan beban gunungan TPA Jabon ikut berkurang.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Cerita Lokal Sidoarjo */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid grid-cols-1 items-center gap-6 rounded-lg border border-delta-border bg-atlas-white p-6 shadow-card lg:grid-cols-12 lg:p-8">
          <div className="space-y-3 lg:col-span-7">
            <h2 className="font-display text-2xl font-bold text-delta-ink">
              Kenapa Sidoarjo butuh {BRAND_NAME}?
            </h2>
            <p className="text-sm leading-relaxed text-silt-muted">
              Setiap hari, TPA Griyo Mulyo Jabon menerima sekitar{' '}
              <strong className="text-delta-ink">550 sampai 600 ton sampah</strong> dengan gunungan
              setinggi 15 hingga 25 meter, dan hampir 59% di antaranya adalah sisa makanan serta
              sampah organik. Di saat yang sama, lebih dari 108 ribu warga rentan, panti sosial,
              dan posko banjir di Tanggulangin maupun Candi tetap membutuhkan pasokan makanan
              bergizi.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => setActiveTab('map')}
                className="min-h-[44px] rounded bg-estuary-teal px-4 py-2 text-xs font-bold text-white hover:bg-delta-pine"
              >
                Lihat Peta Lokasi Sidoarjo
              </button>
              <button
                type="button"
                onClick={() => openImpactTab('impact')}
                className="min-h-[44px] rounded border border-delta-border bg-delta-canvas px-4 py-2 text-xs font-bold text-delta-ink hover:bg-estuary-light"
              >
                Lihat dampak &amp; traktir bensin relawan
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:col-span-5">
            <div className="rounded-md border border-delta-border bg-warm-sand p-4 tabular-nums">
              <div className="text-2xl font-extrabold text-cinnabar-urgent">59%</div>
              <div className="mt-1 text-xs leading-snug text-silt-muted">
                Sampah Sidoarjo didominasi sisa makanan &amp; organik
              </div>
            </div>
            <div className="rounded-md border border-delta-border bg-warm-sand p-4 tabular-nums">
              <div className="text-2xl font-extrabold text-delta-ink">15–25 m</div>
              <div className="mt-1 text-xs leading-snug text-silt-muted">
                Tinggi gunungan sampah di TPA Griyo Mulyo Jabon
              </div>
            </div>
            <div className="rounded-md border border-delta-border bg-estuary-light/60 p-4 tabular-nums">
              <div className="text-2xl font-extrabold text-estuary-teal">100%</div>
              <div className="mt-1 text-xs leading-snug text-silt-muted">
                Gratis untuk panti asuhan, posyandu, &amp; posko banjir
              </div>
            </div>
            <div className="rounded-md border border-delta-border bg-turmeric-light/70 p-4 tabular-nums">
              <div className="text-2xl font-extrabold text-turmeric-amber">Rp 5–15 rb</div>
              <div className="mt-1 text-xs leading-snug text-silt-muted">
                Uang bensin relawan tiap pengantaran selesai
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer Bersih */}
      <footer className="border-t border-delta-border bg-atlas-white py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6">
          <div className="flex items-center gap-2.5">
            <img src="/logo.svg" alt={`Logo ${BRAND_NAME}`} className="h-8 w-8 rounded" />
            <div>
              <div className="text-sm font-bold text-delta-ink">{BRAND_NAME} — Sidoarjo</div>
              <div className="text-xs text-silt-muted">
                Berbagi makanan layak, kurangi sampah TPA Jabon.
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-silt-muted">
            <button type="button" onClick={() => setActiveTab('thrift')} className="hover:text-estuary-teal">
              Makanan Diskon
            </button>
            <button type="button" onClick={() => setActiveTab('map')} className="hover:text-estuary-teal">
              Peta Lokasi
            </button>
            <button type="button" onClick={() => setActiveTab('volunteer')} className="hover:text-estuary-teal">
              Relawan
            </button>
            <button type="button" onClick={() => openImpactTab('pantry')} className="hover:text-estuary-teal">
              Posko &amp; Dampak
            </button>
            <button
              type="button"
              onClick={() => void resetDemoData()}
              className="text-silt-muted underline underline-offset-4 hover:text-estuary-teal"
            >
              Segarkan data contoh
            </button>
          </div>
        </div>
      </footer>

      {claimingBatch && (
        <PickupPassModal batch={claimingBatch} onClose={() => setClaimingBatch(null)} />
      )}
    </div>
  );
};
