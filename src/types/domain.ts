export type HubKind =
  | 'culinary_center'
  | 'market'
  | 'pantry'
  | 'flood_post'
  | 'landfill';

export type FoodCategory =
  | 'cooked_meal'
  | 'bakery'
  | 'produce'
  | 'protein_pack';

export type SurplusChannel = 'donation' | 'thrift';

export type BatchStatus =
  | 'available'
  | 'assigned'
  | 'in_transit'
  | 'delivered'
  | 'expired';

export type MissionStatus =
  | 'open'
  | 'accepted'
  | 'picked_up'
  | 'delivered'
  | 'expired';

export type VehicleType = 'motor' | 'sepeda' | 'mobil';

export type PantryFocus = 'balita_stunting' | 'siaga_banjir' | 'lansia_dhuafa';

export type CsrTier = 'micro_fuel' | 'sme_partner' | 'industrial_esg';

export type AppTab = 'home' | 'thrift' | 'map' | 'volunteer' | 'impact';

export type ImpactSubTab = 'pantry' | 'impact';

export type MapFilter = 'all' | 'critical' | 'thrift' | 'donation';

export interface BuildingTier3D {
  id: string;
  polygon: [number, number][];
  height: number;
  base: number;
  color: string;
}

export interface LocationHub {
  id: string;
  name: string;
  shortName: string;
  district: string;
  kind: HubKind;
  lat: number;
  lng: number;
  addressHint: string;
  description: string;
  focusTag?: PantryFocus;
  elevationMeters: number;
  tiers: BuildingTier3D[];
}

export interface SurplusBatch {
  id: string;
  donorName: string;
  hubId: string;
  channel: SurplusChannel;
  category: FoodCategory;
  title: string;
  portionsTotal: number;
  portionsLeft: number;
  weightKg: number;
  proteinGrams: number;
  calories: number;
  co2PreventedKg: number;
  originalPrice: number;
  thriftPrice: number;
  createdAt: number;
  expiresAt: number;
  volunteerBonusPortion: boolean;
  status: BatchStatus;
  imageUrl?: string;
}

export interface VolunteerProfile {
  id: string;
  name: string;
  district: string;
  vehicle: VehicleType;
  bbmBalanceIdr: number;
  deltaPoints: number;
  socialMinutes: number;
  completedMissions: number;
  savedKg: number;
  joinedAt: number;
}

export interface MissionStop {
  hubId: string;
  hubName: string;
  district: string;
  lat: number;
  lng: number;
  batchIds: string[];
  portions: number;
  weightKg: number;
  hasVolunteerBonus: boolean;
}

export interface RescueMission {
  id: string;
  stops: MissionStop[];
  batchIds: string[];
  targetHubId: string;
  targetHubName: string;
  targetDistrict: string;
  targetLat: number;
  targetLng: number;
  targetFocus: PantryFocus;
  assignedVolunteerId: string | null;
  assignedVolunteerName: string | null;
  status: MissionStatus;
  rawDistanceKm: number;
  optimizedDistanceKm: number;
  savedPercent: number;
  estimatedMinutes: number;
  totalWeightKg: number;
  totalPortions: number;
  bbmAllowanceIdr: number;
  pointsReward: number;
  tightestExpiresAt: number;
  createdAt: number;
  acceptedAt: number | null;
  pickedUpAt: number | null;
  deliveredAt: number | null;
}

export interface PantryRequest {
  id: string;
  hubId: string;
  priorityNeed: PantryFocus;
  portionsNeeded: number;
  urgencyLevel: 1 | 2 | 3;
  note: string;
  createdAt: number;
  fulfilled: boolean;
}

export interface ThriftOrder {
  id: string;
  batchId: string;
  batchTitle: string;
  hubId: string;
  hubName: string;
  buyerName: string;
  portions: number;
  totalPaidIdr: number;
  merchantShareIdr: number;
  platformFeeIdr: number;
  pickupCode: string;
  status: 'reserved' | 'picked_up';
  createdAt: number;
}

export interface CsrPledge {
  id: string;
  sponsorName: string;
  tier: CsrTier;
  amountIdr: number;
  note: string;
  createdAt: number;
}

export interface ImpactLedger {
  totalSavedKg: number;
  totalPortions: number;
  totalCo2PreventedKg: number;
  totalProteinGrams: number;
  bbmFundPoolIdr: number;
  missionsCompleted: number;
}

export interface VolunteerVoucher {
  id: string;
  volunteerId: string;
  title: string;
  pointsCost: number;
  code: string;
  createdAt: number;
}

export interface LumbungSnapshot {
  version: number;
  updatedAt: number;
  batches: Record<string, SurplusBatch>;
  volunteers: Record<string, VolunteerProfile>;
  missions: Record<string, RescueMission>;
  pantryRequests: Record<string, PantryRequest>;
  thriftOrders: Record<string, ThriftOrder>;
  csrPledges: Record<string, CsrPledge>;
  vouchers?: Record<string, VolunteerVoucher>;
  impactStats: ImpactLedger;
}

export type ActionResult<T> =
  | { ok: true; data: T; snapshot: LumbungSnapshot }
  | { ok: false; errorCode: string; message: string; fieldErrors?: Record<string, string> };
