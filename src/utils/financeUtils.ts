import type { BarberSystemState, LoyaltyTier } from '../types/domain';
import { daysBetweenISO, getTodayISO, timeToMinutes } from './dateUtils';

export function formatCurrency(amount: number, symbol: '€' | '$' | 'Bs.' = '$'): string {
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);

  if (symbol === '$') return `$${formatted}`;
  if (symbol === '€') return `$${formatted}`;
  return `${symbol} ${formatted}`;
}

export function getLoyaltyTier(points: number): {
  tier: LoyaltyTier;
  nextTier: LoyaltyTier | null;
  nextThreshold: number;
  progressPercent: number;
} {
  if (points >= 300) {
    return { tier: 'Black', nextTier: null, nextThreshold: 300, progressPercent: 100 };
  }
  if (points >= 150) {
    return {
      tier: 'Oro',
      nextTier: 'Black',
      nextThreshold: 300,
      progressPercent: Math.round(((points - 150) / 150) * 100),
    };
  }
  if (points >= 60) {
    return {
      tier: 'Plata',
      nextTier: 'Oro',
      nextThreshold: 150,
      progressPercent: Math.round(((points - 60) / 90) * 100),
    };
  }
  return {
    tier: 'Bronce',
    nextTier: 'Plata',
    nextThreshold: 60,
    progressPercent: Math.round((points / 60) * 100),
  };
}

export interface DashboardMetrics {
  activeSubscribers: number;
  mrr: number;
  serviceAndVoucherRevenue: number;
  totalRevenueMonth: number;
  monthlyCuts: number;
  todayAppointmentsCount: number;
  activeClientsCount: number;
  inactiveClientsCount: number;
  occupancyRate: number;
  renewalsThisMonth: number;
  cancellationsThisMonth: number;
}

export function computeDashboardMetrics(state: BarberSystemState): DashboardMetrics {
  const today = getTodayISO();
  const currentMonthPrefix = today.slice(0, 7);

  // Active subscribers = detailed clients with active subscription + cohort baseline
  const detailedActiveSubs = state.clients.filter(
    (c) => c.subscription && c.subscription.status === 'activa'
  );
  const detailedCanceledSubs = state.clients.filter(
    (c) => c.subscription && c.subscription.status === 'cancelada'
  );

  const detailedMrr = detailedActiveSubs.reduce(
    (sum, c) => sum + (c.subscription?.monthlyPrice ?? 0),
    0
  );

  const baselineSubs = state.cohortBaseline.basePortfolioSubscribersCount;
  const baselineMrr = baselineSubs * state.cohortBaseline.basePortfolioMonthlyPrice;

  const activeSubscribers = baselineSubs + detailedActiveSubs.length;
  const mrr = detailedMrr + baselineMrr;

  // Monthly cuts = baseline completed cuts + appointments completed this month with unitCounted
  const completedUnitAppointmentsThisMonth = state.appointments.filter(
    (a) =>
      a.status === 'completado' &&
      a.unitCounted &&
      a.date.startsWith(currentMonthPrefix)
  ).length;

  const monthlyCuts =
    state.cohortBaseline.baseMonthlyCompletedCuts + completedUnitAppointmentsThisMonth;

  // Revenue from services and vouchers (non-MRR movements in current month)
  const serviceAndVoucherRevenue = state.movements
    .filter(
      (m) =>
        (m.type === 'servicio' || m.type === 'bono') &&
        m.date.startsWith(currentMonthPrefix)
    )
    .reduce((sum, m) => sum + m.amount, 0);

  const todayAppointments = state.appointments.filter(
    (a) => a.date === today && a.status !== 'cancelado'
  );

  // Occupancy calculation across available professionals for today
  const openMins = timeToMinutes(state.config.openHour);
  const closeMins = timeToMinutes(state.config.closeHour);
  const availablePros = state.professionals.filter((p) => p.available).length || 1;
  const totalCapacityMins = Math.max(60, (closeMins - openMins) * availablePros);
  const bookedMinsToday = todayAppointments.reduce((sum, a) => sum + a.durationMinutes, 0);
  const occupancyRate = Math.min(100, Math.max(12, Math.round((bookedMinsToday / totalCapacityMins) * 100)));

  const activeClientsCount = state.clients.filter(
    (c) => daysBetweenISO(c.lastVisitDate, today) <= state.config.inactivityThresholdDays
  ).length;
  const inactiveClientsCount = state.clients.length - activeClientsCount;

  return {
    activeSubscribers,
    mrr,
    serviceAndVoucherRevenue,
    totalRevenueMonth: mrr + serviceAndVoucherRevenue,
    monthlyCuts,
    todayAppointmentsCount: todayAppointments.length,
    activeClientsCount,
    inactiveClientsCount,
    occupancyRate,
    renewalsThisMonth: state.cohortBaseline.baseMonthlyRenewals + detailedActiveSubs.length,
    cancellationsThisMonth: state.cohortBaseline.baseMonthlyCancellations + detailedCanceledSubs.length,
  };
}
