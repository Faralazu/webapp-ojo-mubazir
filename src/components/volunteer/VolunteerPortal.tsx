import React, { useRef, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  Fuel,
  MapPin,
  Navigation,
  Sparkles,
  Ticket,
  Truck,
  UserCheck,
  UserPlus,
  Wallet
} from 'lucide-react';
import { MASCOT_IMAGES, MASCOT_NAME } from '../../data/brandConfig';
import { SIDOARJO_DISTRICTS, SIDOARJO_HUBS_MAP } from '../../data/sidoarjoHubs';
import { PANTRY_FOCUS_LABELS } from '../../engine/nutritionEstimator';
import { useLumbungStore } from '../../store/useLumbungStore';
import type { VehicleType } from '../../types/domain';
import {
  formatFriendlyCountdown,
  formatIdr,
  formatSocialHours,
  isCriticalTtl
} from '../../utils/formatters';
import { CertificateModal } from './CertificateModal';

export const VolunteerPortal: React.FC = () => {
  const {
    snapshot,
    now,
    activeVolunteerId,
    joinVolunteer,
    switchVolunteerSession,
    takeMission,
    stepMission,
    redeemPoints,
    withdrawBbm,
    selectMission,
    selectHub,
    setActiveTab,
    showToast
  } = useLumbungStore();

  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const [name, setName] = useState('');
  const [district, setDistrict] = useState('Sidoarjo Kota');
  const [vehicle, setVehicle] = useState<VehicleType>('motor');
  const [formError, setFormError] = useState<string | null>(null);
  const [highlightForm, setHighlightForm] = useState(false);
  const [busyMissionId, setBusyMissionId] = useState<string | null>(null);
  const [showCertModal, setShowCertModal] = useState(false);

  const activeVolunteer = activeVolunteerId
    ? snapshot.volunteers[activeVolunteerId] ?? null
    : null;

  const allMissions = Object.values(snapshot.missions).filter((m) => m.status !== 'expired');
  const myActiveMissions = allMissions.filter(
    (m) =>
      activeVolunteer &&
      m.assignedVolunteerId === activeVolunteer.id &&
      (m.status === 'accepted' || m.status === 'picked_up')
  );
  const openMissions = allMissions
    .filter((m) => m.status === 'open')
    .sort((a, b) => a.tightestExpiresAt - b.tightestExpiresAt);

  const myVouchers = Object.values(snapshot.vouchers ?? {})
    .filter((v) => activeVolunteer && v.volunteerId === activeVolunteer.id)
    .sort((a, b) => b.createdAt - a.createdAt);

  const demoVolunteer = snapshot.volunteers['vol-seed-01'] ?? Object.values(snapshot.volunteers)[0];

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const res = await joinVolunteer({ name, district, vehicle });
    if (!res.ok) {
      setFormError(res.message);
    } else {
      setName('');
      setHighlightForm(false);
    }
  };

  const handleAccept = async (missionId: string) => {
    if (!activeVolunteer) {
      setHighlightForm(true);
      showToast('Daftar atau pilih akun relawan demo di atas dulu untuk mengambil antaran.', 'info');
      nameInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => nameInputRef.current?.focus(), 250);
      return;
    }
    setBusyMissionId(missionId);
    await takeMission(missionId);
    setBusyMissionId(null);
  };

  const handleStep = async (
    missionId: string,
    nextStatus: 'picked_up' | 'delivered'
  ) => {
    setBusyMissionId(missionId);
    await stepMission(missionId, nextStatus);
    setBusyMissionId(null);
  };

  const viewOnMap = (missionId: string, targetHubId: string) => {
    selectMission(missionId);
    selectHub(targetHubId);
    setActiveTab('map');
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 overflow-x-clip px-4 py-6 sm:px-6">
      {activeVolunteer ? (
        <section className="rounded-md border border-delta-border bg-atlas-white p-5 shadow-card">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3.5">
              <img
                src={MASCOT_IMAGES.relawan}
                alt={`${MASCOT_NAME} — Relawan Ojo Mubazir`}
                className="-my-3 h-24 w-24 shrink-0 object-contain drop-shadow-[0_8px_14px_rgba(10,61,56,0.2)] sm:h-28 sm:w-28"
              />
              <div>
                <span className="inline-block rounded-md bg-estuary-light px-2.5 py-0.5 text-xs font-semibold text-estuary-teal">
                  Relawan aktif
                </span>
                <h1 className="mt-1 text-xl font-bold text-delta-ink">{activeVolunteer.name}</h1>
                <p className="text-xs text-silt-muted">
                  Area {activeVolunteer.district} — Kendaraan {activeVolunteer.vehicle}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowCertModal(true)}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded bg-estuary-teal px-4 py-2 text-xs font-bold text-white hover:bg-delta-pine"
              >
                <Award className="h-4 w-4" strokeWidth={1.75} />
                Unduh sertifikat jam sosial
              </button>
              <button
                type="button"
                onClick={() => switchVolunteerSession(null)}
                className="min-h-[42px] rounded border border-delta-border bg-delta-canvas px-3 py-2 text-xs font-semibold text-silt-muted hover:text-delta-ink"
              >
                Ganti akun
              </button>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex flex-col justify-between rounded border border-delta-border bg-warm-sand p-3.5 tabular-nums">
              <div>
                <div className="flex items-center gap-1.5 text-xs text-silt-muted">
                  <Fuel className="h-3.5 w-3.5 shrink-0 text-estuary-teal" strokeWidth={1.75} />
                  <span>Uang Bensin</span>
                </div>
                <div className="mt-1 whitespace-nowrap text-lg font-extrabold text-delta-ink">
                  {formatIdr(activeVolunteer.bbmBalanceIdr)}
                </div>
              </div>
              <button
                type="button"
                onClick={() => void withdrawBbm()}
                className="mt-2.5 inline-flex min-h-[34px] items-center justify-center gap-1 rounded border border-estuary-teal/40 bg-atlas-white px-2.5 py-1 text-[11px] font-bold text-estuary-teal hover:bg-estuary-light"
              >
                <Wallet className="h-3.5 w-3.5" strokeWidth={1.75} />
                Tarik ke e-wallet
              </button>
            </div>

            <div className="flex flex-col justify-between rounded border border-delta-border bg-warm-sand p-3.5 tabular-nums">
              <div>
                <div className="flex items-center gap-1.5 text-xs text-silt-muted">
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-turmeric-amber" strokeWidth={1.75} />
                  <span>Poin Jajan</span>
                </div>
                <div className="mt-1 whitespace-nowrap text-lg font-extrabold text-turmeric-amber">
                  {activeVolunteer.deltaPoints} poin
                </div>
              </div>
              <button
                type="button"
                onClick={() => void redeemPoints(50, 'Voucher Jajan UMKM Rp 10.000')}
                className="mt-2.5 inline-flex min-h-[34px] items-center justify-center gap-1 rounded border border-turmeric-amber/40 bg-atlas-white px-2.5 py-1 text-[11px] font-bold text-turmeric-amber hover:bg-turmeric-light"
              >
                <Ticket className="h-3.5 w-3.5" strokeWidth={1.75} />
                Tukar 50 poin
              </button>
            </div>

            <div className="rounded border border-delta-border bg-warm-sand p-3.5 tabular-nums">
              <div className="flex items-center gap-1.5 text-xs text-silt-muted">
                <Clock className="h-3.5 w-3.5 shrink-0 text-estuary-teal" strokeWidth={1.75} />
                <span>Jam Sosial</span>
              </div>
              <div className="mt-1 whitespace-nowrap text-lg font-extrabold text-delta-ink">
                {formatSocialHours(activeVolunteer.socialMinutes)}
              </div>
              <p className="mt-2 text-[11px] text-silt-muted">
                Tercatat otomatis tiap pengantaran selesai.
              </p>
            </div>

            <div className="rounded border border-delta-border bg-warm-sand p-3.5 tabular-nums">
              <div className="flex items-center gap-1.5 text-xs text-silt-muted">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-estuary-teal" strokeWidth={1.75} />
                <span>Sudah Diantar</span>
              </div>
              <div className="mt-1 whitespace-nowrap text-lg font-extrabold text-estuary-teal">
                {activeVolunteer.savedKg} kg ({activeVolunteer.completedMissions}x)
              </div>
              <p className="mt-2 text-[11px] text-silt-muted">
                Ikut mengurangi limbah makanan TPA Jabon.
              </p>
            </div>
          </div>

          {myVouchers.length > 0 && (
            <div className="mt-4 rounded border border-turmeric-amber/30 bg-turmeric-light/50 p-3 text-xs">
              <div className="font-bold text-delta-ink">Voucher Poin Kamu ({myVouchers.length})</div>
              <div className="mt-2 flex flex-wrap gap-2">
                {myVouchers.map((v) => (
                  <span
                    key={v.id}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-turmeric-amber/40 bg-atlas-white px-2.5 py-1 font-semibold text-delta-ink tabular-nums"
                  >
                    <Ticket className="h-3.5 w-3.5 text-turmeric-amber" strokeWidth={1.75} />
                    <span>{v.title} — Kode:</span>
                    <strong className="text-estuary-teal">{v.code}</strong>
                  </span>
                ))}
              </div>
            </div>
          )}
        </section>
      ) : (
        <section
          className={`overflow-hidden rounded-md border bg-atlas-white shadow-card transition-all lg:grid lg:grid-cols-12 ${
            highlightForm ? 'border-2 border-estuary-teal ring-2 ring-estuary-light' : 'border-delta-border'
          }`}
        >
          <div className="flex flex-col justify-between lg:col-span-7">
            <div className="relative">
              <img
                src="/images/volunteer-community.jpg"
                alt="Relawan pengantar makanan komunitas di Sidoarjo"
                className="h-48 w-full object-cover sm:h-56"
              />
              <img
                src={MASCOT_IMAGES.relawan}
                alt={`${MASCOT_NAME} mengajak gabung jadi relawan pengantar`}
                className="pointer-events-none select-none absolute -bottom-7 right-2 z-10 w-28 drop-shadow-[0_10px_18px_rgba(10,61,56,0.28)] sm:-bottom-8 sm:right-4 sm:w-36"
              />
            </div>
            <div className="space-y-3 p-5">
              <h1 className="pr-24 font-display text-2xl font-bold text-delta-ink sm:pr-32">
                Ikut Mengantar Makanan Bersama Relawan Sidoarjo
              </h1>
              <p className="text-sm leading-relaxed text-silt-muted">
                Ambil makanan donasi dari warung atau pasar terdekat, lalu antarkan ke panti dan
                posko banjir sebelum makanannya keburu basi.
              </p>
              <div className="grid grid-cols-1 gap-2.5 pt-1 sm:grid-cols-2">
                <div className="rounded border border-delta-border bg-warm-sand p-3 text-xs">
                  <div className="font-bold text-delta-ink">Uang bensin Rp 5–15 ribu</div>
                  <p className="mt-0.5 text-silt-muted">
                    Otomatis masuk ke saldo setelah makanan sampai di posko tujuan.
                  </p>
                </div>
                <div className="rounded border border-delta-border bg-warm-sand p-3 text-xs">
                  <div className="font-bold text-delta-ink">Poin jajan &amp; sertifikat</div>
                  <p className="mt-0.5 text-silt-muted">
                    Tukar poin di warung mitra plus piagam jam sosial untuk kampus atau CV.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <form
            onSubmit={handleJoin}
            className="flex flex-col justify-center space-y-3 border-t border-delta-border bg-delta-canvas p-5 lg:col-span-5 lg:border-l lg:border-t-0"
          >
            <h2 className="flex items-center gap-1.5 text-base font-bold text-delta-ink">
              <UserPlus className="h-4 w-4 text-estuary-teal" strokeWidth={1.75} />
              Daftar Jadi Relawan Sekarang
            </h2>

            <div>
              <label htmlFor="vol-name" className="block text-xs font-semibold text-delta-ink">
                Nama lengkapmu
              </label>
              <input
                ref={nameInputRef}
                id="vol-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Mis. Bagus Kurniawan"
                className="mt-1 min-h-[42px] w-full rounded-lg border border-delta-border bg-atlas-white px-3 text-sm text-delta-ink"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="vol-district"
                  className="block text-xs font-semibold text-delta-ink"
                >
                  Kecamatan tempat tinggal
                </label>
                <select
                  id="vol-district"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-lg border border-delta-border bg-atlas-white px-2.5 text-sm text-delta-ink"
                >
                  {SIDOARJO_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="vol-vehicle"
                  className="block text-xs font-semibold text-delta-ink"
                >
                  Kendaraan yang dipakai
                </label>
                <select
                  id="vol-vehicle"
                  value={vehicle}
                  onChange={(e) => setVehicle(e.target.value as VehicleType)}
                  className="mt-1 min-h-[42px] w-full rounded-lg border border-delta-border bg-atlas-white px-2.5 text-sm text-delta-ink"
                >
                  <option value="motor">Sepeda motor</option>
                  <option value="sepeda">Sepeda</option>
                  <option value="mobil">Mobil</option>
                </select>
              </div>
            </div>

            {formError && (
              <div className="rounded-lg border border-cinnabar-urgent/40 bg-cinnabar-light px-3 py-2 text-xs font-medium text-cinnabar-urgent">
                {formError}
              </div>
            )}

            <button
              type="submit"
              className="min-h-[44px] w-full rounded bg-estuary-teal px-4 py-2.5 text-sm font-bold text-white hover:bg-delta-pine"
            >
              Gabung relawan
            </button>

            {demoVolunteer && (
              <button
                type="button"
                onClick={() => switchVolunteerSession(demoVolunteer.id)}
                className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded border border-delta-border bg-atlas-white px-3 py-2 text-xs font-semibold text-delta-ink hover:bg-estuary-light"
              >
                <UserCheck className="h-4 w-4 text-estuary-teal" strokeWidth={1.75} />
                Coba langsung pakai akun demo ({demoVolunteer.name})
              </button>
            )}
          </form>
        </section>
      )}

      {/* Antaran yang Sedang Dikerjakan */}
      {myActiveMissions.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-base font-bold text-delta-ink">
            Antaran Aktif Kamu ({myActiveMissions.length})
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {myActiveMissions.map((m) => (
              <div
                key={m.id}
                className="rounded-md border-2 border-estuary-teal bg-atlas-white p-4 shadow-card"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="inline-block rounded bg-estuary-light px-2 py-0.5 text-xs font-bold text-estuary-teal">
                      {m.status === 'accepted' ? 'Menuju lokasi ambil' : 'Sedang diantar ke tujuan'}
                    </span>
                    <h3 className="mt-1.5 text-base font-bold text-delta-ink">
                      Antar ke {m.targetHubName}
                    </h3>
                  </div>
                  <span className="rounded-md bg-delta-canvas px-2 py-1 text-xs font-bold text-delta-ink tabular-nums">
                    {formatFriendlyCountdown(m.tightestExpiresAt, now)}
                  </span>
                </div>

                <ol className="mt-3 space-y-1.5 border-l-2 border-estuary-teal/30 pl-3 text-xs">
                  {m.stops.map((stop, idx) => (
                    <li key={stop.hubId} className="text-delta-ink">
                      <span className="font-bold">Ambil {idx + 1}:</span> {stop.hubName} (
                      {stop.portions} porsi)
                      {stop.hasVolunteerBonus && (
                        <span className="ml-1.5 rounded bg-turmeric-light px-1.5 py-0.5 text-[10px] font-semibold text-turmeric-amber">
                          +1 makan gratis buat kamu
                        </span>
                      )}
                    </li>
                  ))}
                  <li className="font-semibold text-estuary-teal">
                    Tujuan akhir: {m.targetHubName} ({m.totalWeightKg} kg)
                  </li>
                </ol>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-delta-border pt-3">
                  <button
                    type="button"
                    onClick={() => viewOnMap(m.id, m.targetHubId)}
                    className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-delta-border px-3 py-1.5 text-xs font-semibold text-delta-ink hover:bg-delta-canvas"
                  >
                    <Navigation className="h-3.5 w-3.5 text-estuary-teal" strokeWidth={1.75} />
                    Lihat rute di peta
                  </button>

                  {m.status === 'accepted' ? (
                    <button
                      type="button"
                      disabled={busyMissionId === m.id}
                      onClick={() => handleStep(m.id, 'picked_up')}
                      className="min-h-[42px] rounded bg-turmeric-amber px-4 py-2 text-xs font-bold text-white hover:opacity-95 disabled:opacity-60"
                    >
                      Sudah diambil
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={busyMissionId === m.id}
                      onClick={() => handleStep(m.id, 'delivered')}
                      className="min-h-[42px] rounded bg-estuary-teal px-4 py-2 text-xs font-bold text-white hover:bg-delta-pine disabled:opacity-60"
                    >
                      Sudah sampai di tujuan
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Daftar Antaran yang Membutuhkan Relawan */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-delta-ink">
            Antaran yang Butuh Relawan ({openMissions.length})
          </h2>
          <span className="text-xs text-silt-muted">
            Dana uang bensin tersedia:{' '}
            <strong className="text-estuary-teal tabular-nums">
              {formatIdr(snapshot.impactStats.bbmFundPoolIdr)}
            </strong>
          </span>
        </div>

        {openMissions.length === 0 ? (
          <div className="rounded-md border border-dashed border-delta-border bg-atlas-white p-8 text-center">
            <Truck className="mx-auto h-8 w-8 text-silt-muted" strokeWidth={1.75} />
            <h3 className="mt-2 text-sm font-bold text-delta-ink">
              Semua makanan donasi sudah ada yang mengantar
            </h3>
            <p className="mx-auto mt-1 max-w-md text-xs text-silt-muted">
              Antaran baru akan langsung muncul di sini begitu ada warung atau warga yang
              membagikan makanan gratis.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {openMissions.map((m) => {
              const critical = isCriticalTtl(m.tightestExpiresAt, now);
              return (
                <article
                  key={m.id}
                  className="flex flex-col justify-between rounded-md border border-delta-border bg-atlas-white p-4 shadow-card"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="inline-block rounded-md bg-estuary-light px-2 py-0.5 text-xs font-semibold text-estuary-teal">
                          {PANTRY_FOCUS_LABELS[m.targetFocus]}
                        </span>
                        <h3 className="mt-1.5 text-base font-bold text-delta-ink">
                          Ambil {m.stops.length} titik menuju{' '}
                          {SIDOARJO_HUBS_MAP[m.targetHubId]?.shortName ?? m.targetHubName}
                        </h3>
                      </div>
                      <span
                        className={`inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs font-bold tabular-nums ${
                          critical
                            ? 'bg-cinnabar-light text-cinnabar-urgent'
                            : 'bg-delta-canvas text-delta-ink'
                        }`}
                      >
                        <Clock className="h-3.5 w-3.5" strokeWidth={1.75} />
                        {formatFriendlyCountdown(m.tightestExpiresAt, now)}
                      </span>
                    </div>

                    <div className="mt-3 space-y-1.5 rounded border border-delta-border/70 bg-warm-sand p-3 text-xs">
                      {m.stops.map((s, idx) => (
                        <div key={s.hubId} className="flex items-center justify-between gap-2">
                          <span className="flex items-center gap-1.5 text-delta-ink">
                            <MapPin
                              className="h-3.5 w-3.5 shrink-0 text-turmeric-amber"
                              strokeWidth={1.75}
                            />
                            <span>
                              {idx + 1}. {s.hubName}
                            </span>
                          </span>
                          <span className="font-semibold text-silt-muted tabular-nums">
                            {s.portions} porsi
                          </span>
                        </div>
                      ))}
                      <div className="flex items-center justify-between border-t border-delta-border pt-1.5 font-semibold text-estuary-teal">
                        <span>Antar ke {m.targetHubName}</span>
                        <span className="tabular-nums">{m.totalWeightKg} kg</span>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-silt-muted tabular-nums">
                      <span>
                        Total jarak:{' '}
                        <strong className="text-delta-ink">{m.optimizedDistanceKm} km</strong> (~
                        {m.estimatedMinutes} menit)
                      </span>
                      {m.savedPercent > 0 && (
                        <span className="font-semibold text-estuary-teal">
                          Rute dipersingkat {m.savedPercent}%
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-delta-border pt-3">
                    <div className="text-xs tabular-nums">
                      <span className="font-bold text-delta-ink">
                        Uang bensin {formatIdr(m.bbmAllowanceIdr)}
                      </span>
                      <span className="ml-2 font-semibold text-turmeric-amber">
                        +{m.pointsReward} Poin
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => viewOnMap(m.id, m.targetHubId)}
                        className="min-h-[40px] rounded border border-delta-border px-3 py-1.5 text-xs font-semibold text-delta-ink hover:bg-delta-canvas"
                      >
                        Lihat rute
                      </button>
                      <button
                        type="button"
                        disabled={busyMissionId === m.id}
                        onClick={() => void handleAccept(m.id)}
                        className="min-h-[42px] rounded bg-estuary-teal px-4 py-2 text-xs font-bold text-white hover:bg-delta-pine disabled:opacity-60"
                      >
                        {activeVolunteer ? 'Ambil antaran' : 'Daftar & ambil'}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {showCertModal && activeVolunteer && (
        <CertificateModal volunteer={activeVolunteer} onClose={() => setShowCertModal(false)} />
      )}
    </div>
  );
};
