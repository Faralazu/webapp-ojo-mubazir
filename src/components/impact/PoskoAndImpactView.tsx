import React from 'react';
import { BarChart3, HeartHandshake } from 'lucide-react';
import { MASCOT_IMAGES, MASCOT_NAME } from '../../data/brandConfig';
import { useLumbungStore } from '../../store/useLumbungStore';
import { ImpactCsrView } from './ImpactCsrView';
import { PantryPortal } from '../pantry/PantryPortal';

export const PoskoAndImpactView: React.FC = () => {
  const { impactSubTab, setImpactSubTab } = useLumbungStore();

  return (
    <div className="overflow-x-clip bg-delta-canvas">
      {/* Header Visual Posko & Dampak */}
      <section className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
        <div className="relative rounded-md border border-delta-border bg-atlas-white shadow-card lg:grid lg:grid-cols-12">
          <div className="flex flex-col justify-between p-5 sm:p-6 lg:col-span-7">
            <div>
              <h1 className="font-display text-2xl font-bold text-delta-ink sm:text-3xl">
                Posko Warga &amp; Dampak Bersama
              </h1>
              <p className="mt-1.5 text-sm leading-relaxed text-silt-muted">
                Panti asuhan, kader posyandu, dan posko banjir bisa mengajukan kebutuhan makanan
                gratis. Warga umum dan perusahaan juga dapat ikut patungan uang bensin untuk para
                relawan pengantar.
              </p>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setImpactSubTab('pantry')}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded border px-4 py-2 text-xs font-bold transition-colors ${
                  impactSubTab === 'pantry'
                    ? 'border-estuary-teal bg-estuary-teal text-white'
                    : 'border-delta-border bg-delta-canvas text-delta-ink hover:bg-estuary-light'
                }`}
              >
                <HeartHandshake className="h-4 w-4" strokeWidth={1.75} />
                <span>Posko &amp; Panti Warga</span>
              </button>
              <button
                type="button"
                onClick={() => setImpactSubTab('impact')}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded border px-4 py-2 text-xs font-bold transition-colors ${
                  impactSubTab === 'impact'
                    ? 'border-estuary-teal bg-estuary-teal text-white'
                    : 'border-delta-border bg-delta-canvas text-delta-ink hover:bg-estuary-light'
                }`}
              >
                <BarChart3 className="h-4 w-4" strokeWidth={1.75} />
                <span>Dampak &amp; Bantu Bensin</span>
              </button>
            </div>
          </div>

          <div className="overflow-hidden rounded-b-md lg:col-span-5 lg:rounded-b-none lg:rounded-r-md">
            <img
              src="/images/pantry-sharing.jpg"
              alt="Relawan membagikan paket makanan hangat bersama ibu dan anak di posko Sidoarjo"
              className="h-52 w-full object-cover lg:h-full"
            />
          </div>

          <img
            src={MASCOT_IMAGES.posko}
            alt={`${MASCOT_NAME} mengajak berbagi untuk posko dan panti Sidoarjo`}
            className="pointer-events-none select-none absolute -bottom-4 right-2 z-10 w-28 drop-shadow-[0_10px_20px_rgba(10,61,56,0.28)] sm:-bottom-5 sm:right-3 sm:w-36 lg:-bottom-6 lg:right-4 lg:w-44"
          />
        </div>
      </section>

      {impactSubTab === 'pantry' ? <PantryPortal /> : <ImpactCsrView />}
    </div>
  );
};
