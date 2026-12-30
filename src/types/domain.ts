export type InterfaceRoute = '/' | '/cliente' | '/administracion' | '/terminal';

export type BusinessVertical = 'barberia' | 'manicura';

export type AppointmentStatus =
  | 'reservado'
  | 'confirmado'
  | 'llegada_registrada'
  | 'en_servicio'
  | 'completado'
  | 'cancelado';

export type PaymentCoverageType = 'tienda' | 'membresia' | 'bono';

export type LoyaltyTier = 'Bronce' | 'Plata' | 'Oro' | 'Black';

export interface BusinessConfig {
  name: string;
  tagline: string;
  vertical: BusinessVertical;
  unitLabelSingular: string; // e.g. "corte" or "servicio"
  unitLabelPlural: string;   // e.g. "cortes" or "servicios"
  logoUrl: string;
  heroImageUrl: string;
  primaryColor: string;      // default #4655A5
  deepColor: string;         // default #303D83
  softColor: string;         // default #E8EBFA
  currencySymbol: '€' | '$' | 'Bs.';
  openHour: string;          // "09:00"
  closeHour: string;         // "20:00"
  slotIntervalMinutes: number;
  workingDays: number[];     // 0=Sun..6=Sat
  pointsPerVisit: number;    // default 10
  inactivityThresholdDays: number; // default 30
  monthlyRevenueGoal: number;
  monthlyCutsGoal: number;
  address: string;
  phone: string;
}

export interface ServiceItem {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  durationMinutes: number;
  imageUrl: string;
  active: boolean;
  countsAsCoreUnit: boolean; // counts toward monthly cuts / core KPI
}

export interface BarberSaasPaymentRecord {
  id: string;
  date: string;
  amount: number;
  planName: string;
  method: string;
  status: 'pagado' | 'pendiente';
}

export interface Professional {
  id: string;
  name: string;
  role: string;
  specialty: string;
  bio?: string;
  address?: string;
  inviteCode?: string;
  experienceYears?: number;
  workGallery?: Array<{ title: string; imageUrl: string }>;
  rating: number;
  reviewsCount: number;
  avatarUrl: string;
  available: boolean;
  workStart: string; // "09:00"
  workEnd: string;   // "19:00"
  workingDays?: number[]; // 0=Sun..6=Sat
  lunchStart?: string;    // "13:00"
  lunchEnd?: string;      // "14:00"
  blockedDates?: string[]; // YYYY-MM-DD off days/holidays
  commissionRate: number;
  saasPlanName?: string;
  saasMonthlyFee?: number;
  saasStatus?: 'prueba_gratis' | 'activa' | 'vencida';
  saasTrialDaysLeft?: number;
  saasNextBillingDate?: string;
  saasPaymentHistory?: BarberSaasPaymentRecord[];
}

export interface PendingMembershipPayment {
  id: string;
  clientId: string;
  clientName: string;
  barberId: string;
  barberName: string;
  planId: string;
  planName: string;
  amount: number;
  paymentMethod: string;
  referenceCode: string;
  proofImageUrl?: string;
  status: 'pendiente' | 'aprobado' | 'rechazado';
  createdAt: string;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  priceMonthly: number;
  includedCutsPerMonth: number;
  discountPercent: number;
  priorityBooking: boolean;
  benefits: string[];
  badge?: string;
  active: boolean;
}

export interface VoucherTemplate {
  id: string;
  name: string;
  description: string;
  totalUses: number;
  price: number;
  validityDays: number;
  applicableServiceIds: string[];
  active: boolean;
}

export interface ClientVoucher {
  id: string;
  templateId: string;
  name: string;
  totalUses: number;
  remainingUses: number;
  purchasedAt: string;
  expiresAt: string;
  pricePaid: number;
}

export interface ClientNotification {
  id: string;
  clientId: string;
  title: string;
  message: string;
  type: 'recuperacion' | 'cita' | 'club' | 'promo';
  createdAt: string;
  read: boolean;
  offerCode?: string;
}

export interface LoyaltyReward {
  id: string;
  title: string;
  description: string;
  pointsCost: number;
  active: boolean;
}

export interface ClientSubscriptionInfo {
  planId: string;
  planName: string;
  status: 'activa' | 'cancelada' | 'pausada';
  startedAt: string;
  nextRenewalAt: string;
  monthlyPrice: number;
  cutsIncluded: number;
  cutsRemaining: number;
  preferredBarberId?: string;
  preferredBarberName?: string;
  paymentMethodLabel?: string;
}

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatarUrl: string;
  qrCode: string;
  points: number;
  loyaltyStamps: number; // 0..20 visits verified by barber toward free 21st service
  free21stReady: boolean;
  totalSpent: number;
  visitsCount: number;
  lastVisitDate: string; // ISO YYYY-MM-DD
  createdAt: string;
  preferredBarberId?: string;
  barberConfirmed?: boolean;
  authProvider?: 'google' | 'email' | 'phone';
  isAuthenticated?: boolean;
  subscription: ClientSubscriptionInfo | null;
  vouchers: ClientVoucher[];
  notes?: string;
}

export interface Appointment {
  id: string;
  clientId: string;
  clientName: string;
  serviceId: string;
  serviceName: string;
  professionalId: string;
  professionalName: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  durationMinutes: number;
  price: number;
  status: AppointmentStatus;
  coverageType: PaymentCoverageType;
  voucherId?: string;
  pointsAwarded: boolean;
  unitCounted: boolean;
  source: 'cliente' | 'administracion' | 'terminal';
  createdAt: string;
  checkedInAt?: string;
  completedAt?: string;
  notes?: string;
}

export interface FinancialMovement {
  id: string;
  date: string; // ISO timestamp
  type: 'servicio' | 'suscripcion' | 'bono' | 'canje';
  description: string;
  amount: number;
  clientId?: string;
  appointmentId?: string;
}

export interface MarketingCampaign {
  id: string;
  name: string;
  channel: 'Local Maps' | 'Instagram Ads' | 'WhatsApp Club' | 'QR Barrio';
  radiusKm: number;
  budget: number;
  reach: number;
  conversions: number;
  active: boolean;
}

export interface HistoricalMonthMetric {
  month: string;
  mrr: number;
  serviceRevenue: number;
  subscribers: number;
  cuts: number;
  retentionRate: number;
}

export interface BulkSubscriptionCohort {
  /**
   * Represents existing active portfolio subscribers beyond the detailed client profiles
   * so that initial MRR (100 * 29€ = 2.900€) and monthly cuts (354) are derived from real records.
   */
  basePortfolioSubscribersCount: number;
  basePortfolioPlanId: string;
  basePortfolioMonthlyPrice: number;
  baseMonthlyRenewals: number;
  baseMonthlyCancellations: number;
  baseMonthlyCompletedCuts: number;
}

export interface BarberSystemState {
  config: BusinessConfig;
  activeClientId: string;
  activeBarberId: string;
  services: ServiceItem[];
  professionals: Professional[];
  plans: SubscriptionPlan[];
  voucherTemplates: VoucherTemplate[];
  rewards: LoyaltyReward[];
  clients: Client[];
  appointments: Appointment[];
  notifications: ClientNotification[];
  movements: FinancialMovement[];
  campaigns: MarketingCampaign[];
  historicalMetrics: HistoricalMonthMetric[];
  cohortBaseline: BulkSubscriptionCohort;
  redeemedRewardIdsByClient: Record<string, string[]>;
  pendingPayments: PendingMembershipPayment[];
}
