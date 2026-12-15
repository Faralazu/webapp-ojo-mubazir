import React, { useEffect } from 'react';
import { Award, Download, X } from 'lucide-react';
import type { VolunteerProfile } from '../../types/domain';
import { formatIdr, formatSocialHours } from '../../utils/formatters';

interface Props {
  volunteer: VolunteerProfile;
  onClose: () => void;
}

export const CertificateModal: React.FC<Props> = ({ volunteer, onClose }) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleDownloadText = () => {
    const lines = [
      'REKAP KONTRIBUSI RELAWAN — OJO MUBAZIR SIDOARJO',
      '================================================',
      `Nama Relawan        : ${volunteer.name}`,
      `Wilayah Tugas       : Kecamatan ${volunteer.district}, Kab. Sidoarjo`,
      `Moda Transportasi   : ${volunteer.vehicle}`,
      `Misi Terselesaikan  : ${volunteer.completedMissions} misi`,
      `Total Jam Sosial    : ${formatSocialHours(volunteer.socialMinutes)} (${volunteer.socialMinutes} menit)`,
      `Pangan Diselamatkan : ${volunteer.savedKg} kg`,
      `Poin Delta          : ${volunteer.deltaPoints} poin`,
      `Uang Saku BBM       : ${formatIdr(volunteer.bbmBalanceIdr)}`,
      `Tanggal Cetak       : ${new Date().toLocaleDateString('id-ID')}`
    ].join('\n');

    const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rekap-relawan-${volunteer.name.toLowerCase().replace(/\s+/g, '-')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-delta-ink/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cert-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-md border border-delta-border bg-atlas-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded bg-estuary-light text-estuary-teal">
              <Award className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <div>
              <h2 id="cert-modal-title" className="text-lg font-bold text-delta-ink">
                Ringkasan Jam Sosial Relawan
              </h2>
              <p className="text-xs text-silt-muted">
                Catatan kontribusi terverifikasi Ojo Mubazir Sidoarjo
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup ringkasan jam sosial"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-delta-border text-silt-muted hover:bg-delta-canvas"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        <div className="mt-5 rounded border-2 border-estuary-teal/30 bg-delta-canvas p-5">
          <div className="text-xs font-semibold text-estuary-teal">
            Piagam Pengabdian Logistik Pangan Komunitas
          </div>
          <div className="mt-1 text-2xl font-extrabold text-delta-ink">{volunteer.name}</div>
          <div className="text-xs text-silt-muted">
            Area Kecamatan {volunteer.district}, Kabupaten Sidoarjo
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-delta-border pt-4 text-xs sm:grid-cols-4">
            <div className="tabular-nums">
              <div className="text-silt-muted">Jam sosial</div>
              <div className="mt-0.5 text-base font-extrabold text-delta-ink">
                {formatSocialHours(volunteer.socialMinutes)}
              </div>
            </div>
            <div className="tabular-nums">
              <div className="text-silt-muted">Misi selesai</div>
              <div className="mt-0.5 text-base font-extrabold text-delta-ink">
                {volunteer.completedMissions} misi
              </div>
            </div>
            <div className="tabular-nums">
              <div className="text-silt-muted">Pangan selamat</div>
              <div className="mt-0.5 text-base font-extrabold text-estuary-teal">
                {volunteer.savedKg} kg
              </div>
            </div>
            <div className="tabular-nums">
              <div className="text-silt-muted">Poin Delta</div>
              <div className="mt-0.5 text-base font-extrabold text-turmeric-amber">
                {volunteer.deltaPoints} pts
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] rounded border border-delta-border px-4 py-2 text-xs font-semibold text-delta-ink hover:bg-delta-canvas"
          >
            Tutup
          </button>
          <button
            type="button"
            onClick={handleDownloadText}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded bg-estuary-teal px-4 py-2 text-xs font-semibold text-white hover:bg-[#0A4A44]"
          >
            <Download className="h-4 w-4" strokeWidth={1.75} />
            Unduh rekap (.txt)
          </button>
        </div>
      </div>
    </div>
  );
};
