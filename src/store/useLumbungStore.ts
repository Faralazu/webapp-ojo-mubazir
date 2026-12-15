import { create } from 'zustand';
import { createInitialSeed } from '../data/initialSeed';
import { reconcileSpoilage } from '../engine/spoilageMachine';
import * as repo from '../services/dispatchRepository';
import { createSyncTransport, type SyncMode } from '../services/syncTransport';
import type {
  ActionResult,
  AppTab,
  ImpactSubTab,
  LumbungSnapshot,
  MapFilter,
  MissionStatus,
  SurplusChannel
} from '../types/domain';

const VOLUNTEER_SESSION_KEY = 'lumbung-delta:active-volunteer';
const transport = createSyncTransport();

function readSavedVolunteerId(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(VOLUNTEER_SESSION_KEY);
  } catch {
    return null;
  }
}

function saveVolunteerId(id: string | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (id) window.localStorage.setItem(VOLUNTEER_SESSION_KEY, id);
    else window.localStorage.removeItem(VOLUNTEER_SESSION_KEY);
  } catch {
    // Abaikan jika private browsing membatasi localStorage
  }
}

interface ToastPayload {
  id: number;
  text: string;
  tone: 'success' | 'warning' | 'info';
}

interface UploadModalOptions {
  hubId?: string | null;
  channel?: SurplusChannel;
}

interface LumbungStoreState {
  initialized: boolean;
  syncMode: SyncMode;
  snapshot: LumbungSnapshot;
  now: number;
  activeTab: AppTab;
  impactSubTab: ImpactSubTab;
  selectedHubId: string | null;
  selectedMissionId: string | null;
  activeVolunteerId: string | null;
  mapFilter: MapFilter;
  isUploadModalOpen: boolean;
  uploadDefaultHubId: string | null;
  uploadDefaultChannel: SurplusChannel;
  toast: ToastPayload | null;

  init: () => () => void;
  setActiveTab: (tab: AppTab) => void;
  setImpactSubTab: (sub: ImpactSubTab) => void;
  openImpactTab: (sub: ImpactSubTab) => void;
  selectHub: (hubId: string | null) => void;
  selectMission: (missionId: string | null) => void;
  setMapFilter: (filter: MapFilter) => void;
  setUploadModalOpen: (open: boolean, options?: UploadModalOptions) => void;
  showToast: (text: string, tone?: ToastPayload['tone']) => void;
  clearToast: () => void;

  createSurplus: (input: unknown) => Promise<ActionResult<unknown>>;
  joinVolunteer: (input: unknown) => Promise<ActionResult<unknown>>;
  switchVolunteerSession: (id: string | null) => void;
  claimThrift: (input: unknown) => Promise<ActionResult<unknown>>;
  markOrderPickedUp: (orderId: string) => Promise<ActionResult<unknown>>;
  takeMission: (missionId: string) => Promise<ActionResult<unknown>>;
  stepMission: (
    missionId: string,
    nextStatus: Extract<MissionStatus, 'picked_up' | 'delivered'>
  ) => Promise<ActionResult<unknown>>;
  redeemPoints: (pointsCost: number, rewardTitle: string) => Promise<ActionResult<unknown>>;
  withdrawBbm: () => Promise<ActionResult<unknown>>;
  createPantryRequest: (input: unknown) => Promise<ActionResult<unknown>>;
  markRequestDelivered: (requestId: string) => Promise<ActionResult<unknown>>;
  submitCsrPledge: (input: unknown) => Promise<ActionResult<unknown>>;
  resetDemoData: () => Promise<void>;
}

let toastTimer: ReturnType<typeof setTimeout> | null = null;

export const useLumbungStore = create<LumbungStoreState>((set, get) => {
  const commitSnapshot = async (nextSnapshot: LumbungSnapshot) => {
    set({ snapshot: nextSnapshot });
    await transport.publish(nextSnapshot);
  };

  return {
    initialized: false,
    syncMode: transport.mode,
    snapshot: createInitialSeed(Date.now()),
    now: Date.now(),
    activeTab: 'home',
    impactSubTab: 'pantry',
    selectedHubId: null,
    selectedMissionId: null,
    activeVolunteerId: readSavedVolunteerId(),
    mapFilter: 'all',
    isUploadModalOpen: false,
    uploadDefaultHubId: null,
    uploadDefaultChannel: 'donation',
    toast: null,

    init: () => {
      let active = true;

      transport.loadInitial(() => createInitialSeed(Date.now())).then((loaded) => {
        if (!active) return;
        const nowTs = Date.now();
        const reconciled = reconcileSpoilage(loaded, nowTs);
        const replenished = repo.replenishExpiredSeedBatches(
          reconciled.snapshot,
          createInitialSeed(nowTs),
          nowTs
        );
        set({
          initialized: true,
          snapshot: replenished.snapshot,
          now: nowTs
        });
        if (reconciled.changed || replenished.changed) {
          void transport.publish(replenished.snapshot);
        }
      });

      const unsubscribe = transport.subscribe((incoming) => {
        if (!active) return;
        set({ snapshot: incoming });
      });

      const ticker = setInterval(() => {
        const currentNow = Date.now();
        const { snapshot } = get();
        if (Math.floor(currentNow / 1000) % 5 === 0) {
          const checked = reconcileSpoilage(snapshot, currentNow);
          if (checked.changed) {
            const activeCount = Object.values(checked.snapshot.batches).filter(
              (b) => b.status === 'available' && b.portionsLeft > 0 && b.expiresAt > currentNow
            ).length;
            const nextSnap =
              activeCount < 6
                ? repo.replenishExpiredSeedBatches(
                    checked.snapshot,
                    createInitialSeed(currentNow),
                    currentNow
                  ).snapshot
                : checked.snapshot;
            set({ now: currentNow, snapshot: nextSnap });
            void transport.publish(nextSnap);
            return;
          }
        }
        set({ now: currentNow });
      }, 1000);

      return () => {
        active = false;
        unsubscribe();
        clearInterval(ticker);
      };
    },

    setActiveTab: (tab) => set({ activeTab: tab }),
    setImpactSubTab: (sub) => set({ impactSubTab: sub }),
    openImpactTab: (sub) => set({ activeTab: 'impact', impactSubTab: sub }),
    selectHub: (hubId) => set({ selectedHubId: hubId }),
    selectMission: (missionId) => set({ selectedMissionId: missionId }),
    setMapFilter: (filter) => set({ mapFilter: filter }),

    setUploadModalOpen: (open, options) =>
      set((state) => ({
        isUploadModalOpen: open,
        uploadDefaultHubId:
          options?.hubId !== undefined ? options.hubId : open ? state.selectedHubId : null,
        uploadDefaultChannel: options?.channel ?? (open ? 'donation' : state.uploadDefaultChannel)
      })),

    showToast: (text, tone = 'success') => {
      if (toastTimer) clearTimeout(toastTimer);
      const id = Date.now();
      set({ toast: { id, text, tone } });
      toastTimer = setTimeout(() => {
        if (get().toast?.id === id) {
          set({ toast: null });
        }
      }, 4200);
    },

    clearToast: () => set({ toast: null }),

    createSurplus: async (input) => {
      const { snapshot, showToast } = get();
      const result = repo.createSurplusBatch(snapshot, input, Date.now());
      if (result.ok) {
        await commitSnapshot(result.snapshot);
        showToast('Makanan berhasil dibagikan ke peta Sidoarjo.');
      }
      return result;
    },

    joinVolunteer: async (input) => {
      const { snapshot, showToast } = get();
      const result = repo.registerVolunteer(snapshot, input, Date.now());
      if (result.ok) {
        saveVolunteerId(result.data.id);
        set({ activeVolunteerId: result.data.id });
        await commitSnapshot(result.snapshot);
        showToast(`Selamat bergabung sebagai relawan, ${result.data.name}.`);
      }
      return result;
    },

    switchVolunteerSession: (id) => {
      saveVolunteerId(id);
      if (id) {
        const vol = get().snapshot.volunteers[id];
        if (vol) get().showToast(`Masuk sebagai relawan ${vol.name}.`, 'info');
      }
      set({ activeVolunteerId: id });
    },

    claimThrift: async (input) => {
      const { snapshot, showToast } = get();
      const result = repo.claimThriftBatch(snapshot, input, Date.now());
      if (result.ok) {
        await commitSnapshot(result.snapshot);
        showToast(`Pesanan berhasil. Kode ambil: ${result.data.pickupCode}`);
      }
      return result;
    },

    markOrderPickedUp: async (orderId) => {
      const { snapshot, showToast } = get();
      const result = repo.markThriftOrderPickedUp(snapshot, orderId, Date.now());
      if (result.ok) {
        await commitSnapshot(result.snapshot);
        showToast('Pengambilan makanan selesai dicatat.');
      }
      return result;
    },

    takeMission: async (missionId) => {
      const { snapshot, activeVolunteerId, showToast } = get();
      if (!activeVolunteerId || !snapshot.volunteers[activeVolunteerId]) {
        return {
          ok: false,
          errorCode: 'NO_VOLUNTEER',
          message: 'Silakan isi form daftar relawan terlebih dahulu.'
        };
      }
      const result = repo.acceptMission(snapshot, missionId, activeVolunteerId, Date.now());
      if (result.ok) {
        await commitSnapshot(result.snapshot);
        set({ selectedMissionId: missionId });
        showToast('Antaran aktif. Silakan menuju lokasi pengambilan pertama.');
      } else {
        showToast(result.message, 'warning');
      }
      return result;
    },

    stepMission: async (missionId, nextStatus) => {
      const { snapshot, activeVolunteerId, showToast } = get();
      if (!activeVolunteerId) {
        return {
          ok: false,
          errorCode: 'NO_VOLUNTEER',
          message: 'Profil relawan tidak aktif.'
        };
      }
      const result = repo.advanceMissionStep(
        snapshot,
        missionId,
        activeVolunteerId,
        nextStatus,
        Date.now()
      );
      if (result.ok) {
        await commitSnapshot(result.snapshot);
        if (nextStatus === 'picked_up') {
          showToast('Makanan sudah diambil. Lanjut antar ke posko tujuan.');
        } else {
          showToast(
            `Pengantaran selesai. Uang bensin Rp ${result.data.bbmAllowanceIdr.toLocaleString('id-ID')} dan ${result.data.pointsReward} poin jajan ditambahkan.`
          );
        }
      } else {
        showToast(result.message, 'warning');
      }
      return result;
    },

    redeemPoints: async (pointsCost, rewardTitle) => {
      const { snapshot, activeVolunteerId, showToast } = get();
      if (!activeVolunteerId) {
        return { ok: false, errorCode: 'NO_VOLUNTEER', message: 'Masuk sebagai relawan dulu.' };
      }
      const result = repo.redeemVolunteerPoints(
        snapshot,
        activeVolunteerId,
        pointsCost,
        rewardTitle,
        Date.now()
      );
      if (result.ok) {
        await commitSnapshot(result.snapshot);
        showToast(`Berhasil ditukar! Kode voucher ${result.data.code} (${result.data.title}).`);
      } else {
        showToast(result.message, 'warning');
      }
      return result;
    },

    withdrawBbm: async () => {
      const { snapshot, activeVolunteerId, showToast } = get();
      if (!activeVolunteerId) {
        return { ok: false, errorCode: 'NO_VOLUNTEER', message: 'Masuk sebagai relawan dulu.' };
      }
      const result = repo.withdrawVolunteerBbm(snapshot, activeVolunteerId, Date.now());
      if (result.ok) {
        await commitSnapshot(result.snapshot);
        showToast(
          `Simulasi pencairan Rp ${result.data.amountWithdrawn.toLocaleString('id-ID')} ke e-wallet berhasil.`
        );
      } else {
        showToast(result.message, 'warning');
      }
      return result;
    },

    createPantryRequest: async (input) => {
      const { snapshot, showToast } = get();
      const result = repo.submitPantryRequest(snapshot, input, Date.now());
      if (result.ok) {
        await commitSnapshot(result.snapshot);
        showToast('Kebutuhan posko tercatat dan langsung dicocokkan dengan donasi.');
      }
      return result;
    },

    markRequestDelivered: async (requestId) => {
      const { snapshot, showToast } = get();
      const result = repo.confirmPantryDelivery(snapshot, requestId, Date.now());
      if (result.ok) {
        await commitSnapshot(result.snapshot);
        showToast('Penerimaan makanan di posko sudah dicatat.');
      }
      return result;
    },

    submitCsrPledge: async (input) => {
      const { snapshot, showToast } = get();
      const result = repo.pledgeCsrSupport(snapshot, input, Date.now());
      if (result.ok) {
        await commitSnapshot(result.snapshot);
        showToast('Terima kasih! Dukungan uang bensin relawan sudah tercatat.');
      }
      return result;
    },

    resetDemoData: async () => {
      const fresh = createInitialSeed(Date.now());
      await commitSnapshot(fresh);
      get().showToast('Data contoh Sidoarjo disegarkan kembali.', 'info');
    }
  };
});
