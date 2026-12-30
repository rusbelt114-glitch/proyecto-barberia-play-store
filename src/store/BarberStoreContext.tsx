import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  createInitialState,
  getPresetBusinessConfig,
  getPresetServices,
} from '../data/seedData';
import type {
  Appointment,
  AppointmentStatus,
  BarberSystemState,
  BusinessConfig,
  BusinessVertical,
  Client,
  LoyaltyReward,
  MarketingCampaign,
  PaymentCoverageType,
  PendingMembershipPayment,
  Professional,
  ServiceItem,
  SubscriptionPlan,
  VoucherTemplate,
} from '../types/domain';
import {
  addDaysISO,
  doIntervalsOverlap,
  getTodayISO,
  parseISODate,
  timeToMinutes,
} from '../utils/dateUtils';
import { computeDashboardMetrics, type DashboardMetrics } from '../utils/financeUtils';
import { BRAND_LOGO_BARBER, PRESET_AVATARS, SERVICE_MEDIA } from '../utils/mediaAssets';

const STORAGE_KEY = 'ssve_barber_saas_state_v4';
const CHANNEL_NAME = 'ssve_barber_sync_v4';

interface BookAppointmentInput {
  clientId: string;
  serviceId: string;
  professionalId: string;
  date: string;
  time: string;
  coverageType: PaymentCoverageType;
  voucherId?: string;
  source: 'cliente' | 'administracion' | 'terminal';
  notes?: string;
}

interface ActionResult<T = undefined> {
  ok: boolean;
  error?: string;
  data?: T;
}

interface LoaderState {
  visible: boolean;
  message: string;
}

interface BarberStoreContextValue {
  state: BarberSystemState;
  metrics: DashboardMetrics;
  activeClient: Client;
  activeBarber: Professional;
  loaderState: LoaderState;
  triggerLoader: (message?: string, durationMs?: number) => void;
  setActiveClientId: (clientId: string) => void;
  setActiveBarberId: (barberId: string) => void;
  resetDemoData: () => void;
  switchBusinessPreset: (vertical: BusinessVertical) => void;
  updateConfig: (partial: Partial<BusinessConfig>) => void;

  // Slot & overlap validation
  isSlotAvailable: (
    professionalId: string,
    date: string,
    time: string,
    durationMinutes: number,
    options?: { excludeAppointmentId?: string; clientId?: string }
  ) => { available: boolean; reason?: string };

  // Appointments lifecycle
  bookAppointment: (input: BookAppointmentInput) => ActionResult<Appointment>;
  rescheduleAppointment: (
    appointmentId: string,
    newDate: string,
    newTime: string,
    newProfessionalId?: string
  ) => ActionResult;
  updateAppointmentStatus: (appointmentId: string, status: AppointmentStatus) => ActionResult;
  checkInAppointment: (appointmentId: string) => ActionResult;

  // Subscriptions, Barber Loyalty & 20+1 Rewards
  subscribeClientToPlan: (
    clientId: string,
    planId: string,
    barberId?: string,
    paymentMethodLabel?: string,
    referenceCode?: string,
    proofImageUrl?: string
  ) => ActionResult<{ pending?: boolean }>;
  reviewPendingPayment: (
    paymentId: string,
    decision: 'aprobado' | 'rechazado'
  ) => ActionResult;
  cancelClientSubscription: (clientId: string) => ActionResult;
  purchaseVoucher: (clientId: string, templateId: string) => ActionResult;
  redeemLoyaltyReward: (clientId: string, rewardId: string) => ActionResult;
  selectPreferredBarber: (clientId: string, barberId: string) => void;
  confirmChosenBarber: (clientId: string, barberId: string) => void;
  resetBarberConfirmation: (clientId: string) => void;
  confirmLoyaltyStamp: (clientId: string, barberName?: string) => ActionResult;
  claimFree21stCut: (clientId: string) => ActionResult;
  setClientAuthenticated: (
    clientId: string,
    authenticated: boolean,
    provider?: 'google' | 'email' | 'phone'
  ) => void;

  // Barber Self-Service & SaaS Subscription
  registerBarberProfile: (payload: {
    name: string;
    role: string;
    specialty: string;
    bio?: string;
    address?: string;
    workStart: string;
    workEnd: string;
    lunchStart?: string;
    lunchEnd?: string;
  }) => ActionResult<Professional>;
  updateBarberProfile: (barberId: string, partial: Partial<Professional>) => void;
  payBarberSaasSubscription: (
    barberId: string,
    planName: string,
    monthlyFee: number,
    method: string
  ) => ActionResult;
  toggleBarberSaasExpired: (barberId: string) => void;

  // Clients & Notifications
  addClient: (payload: { name: string; email: string; phone: string; notes?: string }) => ActionResult<Client>;
  updateClientProfile: (clientId: string, payload: Partial<Pick<Client, 'name' | 'email' | 'phone' | 'notes' | 'avatarUrl' | 'preferredBarberId' | 'barberConfirmed'>>) => void;
  sendRecoveryNotification: (
    clientId: string,
    title: string,
    message: string,
    offerCode?: string
  ) => void;
  markNotificationRead: (notificationId: string) => void;
  markAllClientNotificationsRead: (clientId: string) => void;

  // Admin Catalog & Operations
  upsertService: (service: Omit<ServiceItem, 'id'> & { id?: string }) => void;
  toggleServiceActive: (serviceId: string) => void;
  upsertProfessional: (pro: Omit<Professional, 'id'> & { id?: string }) => void;
  toggleProfessionalAvailable: (proId: string) => void;
  upsertPlan: (plan: Omit<SubscriptionPlan, 'id'> & { id?: string }) => void;
  upsertVoucherTemplate: (template: Omit<VoucherTemplate, 'id'> & { id?: string }) => void;
  upsertReward: (reward: Omit<LoyaltyReward, 'id'> & { id?: string }) => void;
  upsertCampaign: (campaign: Omit<MarketingCampaign, 'id'> & { id?: string }) => void;
  toggleCampaignActive: (campaignId: string) => void;
}

const BarberStoreContext = createContext<BarberStoreContextValue | null>(null);

function loadStateFromStorage(): BarberSystemState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as BarberSystemState;
    if (!parsed || !parsed.config || !Array.isArray(parsed.clients)) {
      return createInitialState();
    }
    if (
      parsed.config.vertical === 'barberia' &&
      typeof parsed.config.logoUrl === 'string' &&
      (parsed.config.logoUrl.startsWith('data:image/svg+xml') ||
        parsed.config.logoUrl.startsWith('data:image/jpeg'))
    ) {
      parsed.config.logoUrl = BRAND_LOGO_BARBER;
    }
    parsed.config.primaryColor = '#E63D3A';
    parsed.config.deepColor = '#131313';
    parsed.config.softColor = '#DAD9D4';
    parsed.config.currencySymbol = '$';
    parsed.activeBarberId = parsed.activeBarberId || parsed.professionals[0]?.id || 'pro-1';
    parsed.pendingPayments = Array.isArray(parsed.pendingPayments) ? parsed.pendingPayments : [];
    parsed.professionals = parsed.professionals.map((p, idx) => ({
      ...p,
      inviteCode: p.inviteCode || `BARBER-0${idx + 1}`,
      workingDays: p.workingDays ?? [1, 2, 3, 4, 5, 6],
      lunchStart: p.lunchStart ?? '13:00',
      lunchEnd: p.lunchEnd ?? '14:00',
      blockedDates: Array.isArray(p.blockedDates) ? p.blockedDates : [],
      saasPlanName: p.saasPlanName ?? 'Barbero Pro',
      saasMonthlyFee: typeof p.saasMonthlyFee === 'number' ? p.saasMonthlyFee : 7,
      saasStatus: p.saasStatus ?? 'activa',
      saasTrialDaysLeft: typeof p.saasTrialDaysLeft === 'number' ? p.saasTrialDaysLeft : 0,
      saasPaymentHistory: Array.isArray(p.saasPaymentHistory) ? p.saasPaymentHistory : [],
    }));
    parsed.clients = parsed.clients.map((c) => ({
      ...c,
      loyaltyStamps: typeof c.loyaltyStamps === 'number' ? c.loyaltyStamps : Math.min(20, c.visitsCount ?? 0),
      free21stReady: Boolean(c.free21stReady || (c.loyaltyStamps ?? 0) >= 20),
      barberConfirmed: Boolean(c.barberConfirmed),
      isAuthenticated: c.isAuthenticated ?? true,
    }));
    return parsed;
  } catch {
    return createInitialState();
  }
}

export const BarberStoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<BarberSystemState>(loadStateFromStorage);
  const [loaderState, setLoaderState] = useState<LoaderState>({
    visible: false,
    message: 'Actualizando...',
  });
  const loaderTimerRef = useRef<number | null>(null);

  const triggerLoader = useCallback((message = 'Actualizando datos...', durationMs = 520) => {
    if (loaderTimerRef.current) {
      window.clearTimeout(loaderTimerRef.current);
    }
    setLoaderState({ visible: true, message });
    loaderTimerRef.current = window.setTimeout(() => {
      setLoaderState((prev) => ({ ...prev, visible: false }));
      loaderTimerRef.current = null;
    }, durationMs);
  }, []);

  useEffect(() => {
    return () => {
      if (loaderTimerRef.current) window.clearTimeout(loaderTimerRef.current);
    };
  }, []);

  // Sync CSS theme variables with current business config
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--brand-primary', state.config.primaryColor);
    root.style.setProperty('--brand-deep', state.config.deepColor);
    root.style.setProperty('--brand-soft', state.config.softColor);
  }, [state.config.primaryColor, state.config.deepColor, state.config.softColor]);

  // Persist to localStorage & broadcast
  const commitState = useCallback(
    (
      updater: (prev: BarberSystemState) => BarberSystemState,
      loaderMessage: string | false = 'Actualizando Barber App...'
    ) => {
      if (loaderMessage !== false) {
        triggerLoader(loaderMessage, 520);
      }
      setState((prev) => {
        const next = updater(prev);
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
          if ('BroadcastChannel' in window) {
            const channel = new BroadcastChannel(CHANNEL_NAME);
            channel.postMessage({ type: 'SYNC', timestamp: Date.now() });
            channel.close();
          }
        } catch {
          // Ignore storage quota errors in private mode
        }
        return next;
      });
    },
    [triggerLoader]
  );

  // Listen to cross-tab updates
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          setState(JSON.parse(e.newValue) as BarberSystemState);
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener('storage', handleStorage);

    let channel: BroadcastChannel | null = null;
    if ('BroadcastChannel' in window) {
      channel = new BroadcastChannel(CHANNEL_NAME);
      channel.onmessage = () => {
        setState(loadStateFromStorage());
      };
    }

    return () => {
      window.removeEventListener('storage', handleStorage);
      channel?.close();
    };
  }, []);

  const activeClient = useMemo(() => {
    return (
      state.clients.find((c) => c.id === state.activeClientId) ?? state.clients[0]
    );
  }, [state.clients, state.activeClientId]);

  const activeBarber = useMemo(() => {
    return (
      state.professionals.find((p) => p.id === state.activeBarberId) ?? state.professionals[0]
    );
  }, [state.professionals, state.activeBarberId]);

  const metrics = useMemo(() => computeDashboardMetrics(state), [state]);

  const setActiveClientId = useCallback(
    (clientId: string) => {
      commitState((prev) => ({ ...prev, activeClientId: clientId }));
    },
    [commitState]
  );

  const setActiveBarberId = useCallback(
    (barberId: string) => {
      commitState((prev) => ({ ...prev, activeBarberId: barberId }), false);
    },
    [commitState]
  );

  // Support direct barber invite link (?barber=pro-1 or ?barber=CARLOS-01)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const hashQuery = window.location.hash.includes('?')
      ? window.location.hash.split('?')[1]
      : '';
    const params = new URLSearchParams(window.location.search || hashQuery);
    const barberCode = params.get('barber')?.trim();
    if (!barberCode) return;

    const matched = state.professionals.find(
      (p) =>
        p.id.toLowerCase() === barberCode.toLowerCase() ||
        p.inviteCode?.toLowerCase() === barberCode.toLowerCase()
    );
    if (!matched) return;

    commitState((prev) => {
      const targetClient =
        prev.clients.find((c) => c.id === prev.activeClientId) ?? prev.clients[0];
      if (
        !targetClient ||
        (targetClient.preferredBarberId === matched.id && targetClient.barberConfirmed)
      ) {
        return prev;
      }
      return {
        ...prev,
        clients: prev.clients.map((c) =>
          c.id === targetClient.id
            ? { ...c, preferredBarberId: matched.id, barberConfirmed: true }
            : c
        ),
      };
    }, false);
    // Run on initial mount only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = createInitialState();
    commitState(() => fresh);
  }, [commitState]);

  const switchBusinessPreset = useCallback(
    (vertical: BusinessVertical) => {
      commitState((prev) => ({
        ...prev,
        config: getPresetBusinessConfig(vertical),
        services: getPresetServices(vertical),
      }));
    },
    [commitState]
  );

  const updateConfig = useCallback(
    (partial: Partial<BusinessConfig>) => {
      commitState((prev) => ({
        ...prev,
        config: { ...prev.config, ...partial },
      }));
    },
    [commitState]
  );

  const isSlotAvailable = useCallback(
    (
      professionalId: string,
      date: string,
      time: string,
      durationMinutes: number,
      options?: { excludeAppointmentId?: string; clientId?: string }
    ): { available: boolean; reason?: string } => {
      const dayOfWeek = parseISODate(date).getDay();
      if (!state.config.workingDays.includes(dayOfWeek)) {
        return { available: false, reason: 'El local permanece cerrado ese día.' };
      }

      const pro = state.professionals.find((p) => p.id === professionalId);
      if (!pro || !pro.available) {
        return { available: false, reason: 'Profesional no disponible.' };
      }

      if (pro.saasStatus === 'vencida') {
        return {
          available: false,
          reason: 'Agenda pausada: suscripción Barber App vencida.',
        };
      }

      if (pro.workingDays && !pro.workingDays.includes(dayOfWeek)) {
        return { available: false, reason: 'El barbero no labora ese día.' };
      }

      if (pro.blockedDates?.includes(date)) {
        return { available: false, reason: 'Día libre o feriado bloqueado por el barbero.' };
      }

      const slotStart = timeToMinutes(time);
      const slotEnd = slotStart + durationMinutes;
      const openStart = Math.max(timeToMinutes(state.config.openHour), timeToMinutes(pro.workStart));
      const closeEnd = Math.min(timeToMinutes(state.config.closeHour), timeToMinutes(pro.workEnd));

      if (slotStart < openStart || slotEnd > closeEnd) {
        return { available: false, reason: 'Fuera del horario de atención.' };
      }

      if (pro.lunchStart && pro.lunchEnd) {
        const lunchStartMin = timeToMinutes(pro.lunchStart);
        const lunchEndMin = timeToMinutes(pro.lunchEnd);
        if (
          lunchEndMin > lunchStartMin &&
          doIntervalsOverlap(slotStart, durationMinutes, lunchStartMin, lunchEndMin - lunchStartMin)
        ) {
          return {
            available: false,
            reason: `Hora de almuerzo del barbero (${pro.lunchStart} - ${pro.lunchEnd}).`,
          };
        }
      }

      // Check past slots for today
      const today = getTodayISO();
      if (date < today) {
        return { available: false, reason: 'No es posible reservar en fechas pasadas.' };
      }

      const activeDayAppointments = state.appointments.filter(
        (a) =>
          a.date === date &&
          a.status !== 'cancelado' &&
          a.id !== options?.excludeAppointmentId
      );

      const proConflict = activeDayAppointments.find(
        (a) =>
          a.professionalId === professionalId &&
          doIntervalsOverlap(slotStart, durationMinutes, timeToMinutes(a.time), a.durationMinutes)
      );

      if (proConflict) {
        return {
          available: false,
          reason: `Horario ocupado con ${proConflict.serviceName}.`,
        };
      }

      if (options?.clientId) {
        const clientConflict = activeDayAppointments.find(
          (a) =>
            a.clientId === options.clientId &&
            doIntervalsOverlap(slotStart, durationMinutes, timeToMinutes(a.time), a.durationMinutes)
        );
        if (clientConflict) {
          return {
            available: false,
            reason: 'Ya tienes otra cita reservada en esa franja horaria.',
          };
        }
      }

      return { available: true };
    },
    [state.appointments, state.config, state.professionals]
  );

  const bookAppointment = useCallback(
    (input: BookAppointmentInput): ActionResult<Appointment> => {
      const client = state.clients.find((c) => c.id === input.clientId);
      const service = state.services.find((s) => s.id === input.serviceId);
      const pro = state.professionals.find((p) => p.id === input.professionalId);

      if (!client || !service || !pro) {
        return { ok: false, error: 'Datos de reserva incompletos.' };
      }

      const check = isSlotAvailable(
        input.professionalId,
        input.date,
        input.time,
        service.durationMinutes,
        { clientId: input.clientId }
      );
      if (!check.available) {
        return { ok: false, error: check.reason ?? 'Horario no disponible.' };
      }

      if (input.coverageType === 'membresia') {
        if (!client.subscription || client.subscription.status !== 'activa') {
          return { ok: false, error: 'El cliente no tiene una membresía activa.' };
        }
        const pendingMembershipUses = state.appointments.filter(
          (a) =>
            a.clientId === client.id &&
            a.coverageType === 'membresia' &&
            a.status !== 'completado' &&
            a.status !== 'cancelado'
        ).length;
        if (client.subscription.cutsRemaining - pendingMembershipUses <= 0) {
          return {
            ok: false,
            error: 'No quedan créditos disponibles en la membresía para este mes.',
          };
        }
      }

      if (input.coverageType === 'bono') {
        const voucher = client.vouchers.find((v) => v.id === input.voucherId);
        if (!voucher || voucher.remainingUses <= 0 || voucher.expiresAt < getTodayISO()) {
          return { ok: false, error: 'El bono seleccionado no tiene saldo vigente.' };
        }
      }

      const newAppointment: Appointment = {
        id: `apt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        clientId: client.id,
        clientName: client.name,
        serviceId: service.id,
        serviceName: service.name,
        professionalId: pro.id,
        professionalName: pro.name,
        date: input.date,
        time: input.time,
        durationMinutes: service.durationMinutes,
        price: input.coverageType === 'tienda' ? service.price : 0,
        status: input.source === 'administracion' ? 'confirmado' : 'reservado',
        coverageType: input.coverageType,
        voucherId: input.voucherId,
        pointsAwarded: false,
        unitCounted: false,
        source: input.source,
        createdAt: new Date().toISOString(),
        notes: input.notes,
      };

      commitState((prev) => ({
        ...prev,
        appointments: [newAppointment, ...prev.appointments],
        notifications: [
          {
            id: `not-${Date.now()}`,
            clientId: client.id,
            title: 'Reserva confirmada',
            message: `Tu cita de ${service.name} con ${pro.name} quedó agendada para el ${input.date} a las ${input.time}.`,
            type: 'cita',
            createdAt: new Date().toISOString(),
            read: false,
          },
          ...prev.notifications,
        ],
      }));

      return { ok: true, data: newAppointment };
    },
    [commitState, isSlotAvailable, state.appointments, state.clients, state.professionals, state.services]
  );

  const rescheduleAppointment = useCallback(
    (
      appointmentId: string,
      newDate: string,
      newTime: string,
      newProfessionalId?: string
    ): ActionResult => {
      const apt = state.appointments.find((a) => a.id === appointmentId);
      if (!apt) return { ok: false, error: 'Cita no encontrada.' };
      if (apt.status === 'completado' || apt.status === 'cancelado') {
        return { ok: false, error: 'No se puede reprogramar una cita completada o cancelada.' };
      }

      const targetProId = newProfessionalId ?? apt.professionalId;
      const targetPro = state.professionals.find((p) => p.id === targetProId);
      if (!targetPro) return { ok: false, error: 'Profesional no válido.' };

      const check = isSlotAvailable(targetProId, newDate, newTime, apt.durationMinutes, {
        excludeAppointmentId: apt.id,
        clientId: apt.clientId,
      });
      if (!check.available) {
        return { ok: false, error: check.reason ?? 'Horario ocupado.' };
      }

      commitState((prev) => ({
        ...prev,
        appointments: prev.appointments.map((item) =>
          item.id === appointmentId
            ? {
                ...item,
                date: newDate,
                time: newTime,
                professionalId: targetPro.id,
                professionalName: targetPro.name,
                status: item.status === 'reservado' ? 'confirmado' : item.status,
              }
            : item
        ),
      }));
      return { ok: true };
    },
    [commitState, isSlotAvailable, state.appointments, state.professionals]
  );

  const updateAppointmentStatus = useCallback(
    (appointmentId: string, nextStatus: AppointmentStatus): ActionResult => {
      const apt = state.appointments.find((a) => a.id === appointmentId);
      if (!apt) return { ok: false, error: 'Cita no encontrada.' };

      commitState((prev) => {
        const currentApt = prev.appointments.find((a) => a.id === appointmentId);
        if (!currentApt) return prev;

        const service = prev.services.find((s) => s.id === currentApt.serviceId);
        const nowIso = new Date().toISOString();
        const todayIso = getTodayISO();

        let shouldAwardPoints = false;
        let shouldCountUnit = false;
        let shouldDeductMembership = false;
        let shouldDeductVoucher = false;
        let shouldRecordRevenue = false;

        if (nextStatus === 'completado') {
          if (!currentApt.pointsAwarded) shouldAwardPoints = true;
          if (!currentApt.unitCounted && (service?.countsAsCoreUnit ?? true)) {
            shouldCountUnit = true;
          }
          if (currentApt.status !== 'completado') {
            if (currentApt.coverageType === 'membresia') shouldDeductMembership = true;
            if (currentApt.coverageType === 'bono' && currentApt.voucherId) shouldDeductVoucher = true;
            if (currentApt.coverageType === 'tienda' && currentApt.price > 0) shouldRecordRevenue = true;
          }
        }

        const updatedAppointments = prev.appointments.map((item) => {
          if (item.id !== appointmentId) return item;
          return {
            ...item,
            status: nextStatus,
            checkedInAt:
              nextStatus === 'llegada_registrada' && !item.checkedInAt
                ? nowIso
                : item.checkedInAt,
            completedAt:
              nextStatus === 'completado' && !item.completedAt ? nowIso : item.completedAt,
            pointsAwarded: item.pointsAwarded || shouldAwardPoints,
            unitCounted: item.unitCounted || shouldCountUnit,
          };
        });

        const updatedClients = prev.clients.map((c) => {
          if (c.id !== currentApt.clientId) return c;
          let updatedSub = c.subscription;
          if (shouldDeductMembership && updatedSub && updatedSub.cutsRemaining > 0) {
            updatedSub = {
              ...updatedSub,
              cutsRemaining: updatedSub.cutsRemaining - 1,
            };
          }

          let updatedVouchers = c.vouchers;
          if (shouldDeductVoucher && currentApt.voucherId) {
            updatedVouchers = c.vouchers.map((v) =>
              v.id === currentApt.voucherId && v.remainingUses > 0
                ? { ...v, remainingUses: v.remainingUses - 1 }
                : v
            );
          }

          const nextStamps = shouldAwardPoints
            ? Math.min(20, (c.loyaltyStamps ?? 0) + 1)
            : (c.loyaltyStamps ?? 0);

          return {
            ...c,
            points: shouldAwardPoints ? c.points + prev.config.pointsPerVisit : c.points,
            loyaltyStamps: nextStamps,
            free21stReady: Boolean(c.free21stReady || nextStamps >= 20),
            visitsCount:
              nextStatus === 'completado' && currentApt.status !== 'completado'
                ? c.visitsCount + 1
                : c.visitsCount,
            lastVisitDate:
              nextStatus === 'completado'
                ? currentApt.date > c.lastVisitDate
                  ? currentApt.date
                  : todayIso
                : c.lastVisitDate,
            totalSpent: shouldRecordRevenue ? c.totalSpent + currentApt.price : c.totalSpent,
            subscription: updatedSub,
            vouchers: updatedVouchers,
          };
        });

        const nextMovements = [...prev.movements];
        if (shouldRecordRevenue) {
          nextMovements.unshift({
            id: `mov-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            date: nowIso,
            type: 'servicio',
            description: `${currentApt.serviceName} — ${currentApt.clientName}`,
            amount: currentApt.price,
            clientId: currentApt.clientId,
            appointmentId: currentApt.id,
          });
        }

        const nextNotifications = [...prev.notifications];
        if (nextStatus === 'completado' && shouldAwardPoints) {
          nextNotifications.unshift({
            id: `not-${Date.now()}-pts`,
            clientId: currentApt.clientId,
            title: 'Visita confirmada por tu barbero',
            message: `${currentApt.professionalName} confirmó tu visita de ${currentApt.serviceName}. Sumaste +1 sello rumbo a tu corte #21 gratis.`,
            type: 'club',
            createdAt: nowIso,
            read: false,
          });
        }

        return {
          ...prev,
          appointments: updatedAppointments,
          clients: updatedClients,
          movements: nextMovements,
          notifications: nextNotifications,
        };
      });

      return { ok: true };
    },
    [commitState, state.appointments]
  );

  const checkInAppointment = useCallback(
    (appointmentId: string): ActionResult => {
      return updateAppointmentStatus(appointmentId, 'llegada_registrada');
    },
    [updateAppointmentStatus]
  );

  const subscribeClientToPlan = useCallback(
    (
      clientId: string,
      planId: string,
      barberId?: string,
      paymentMethodLabel = 'Pago Móvil',
      referenceCode?: string,
      proofImageUrl?: string
    ): ActionResult<{ pending?: boolean }> => {
      const client = state.clients.find((c) => c.id === clientId);
      const plan = state.plans.find((p) => p.id === planId);
      if (!client || !plan) return { ok: false, error: 'Plan o cliente inválido.' };

      const targetBarberId = barberId || client.preferredBarberId || state.professionals[0]?.id;
      const targetBarber = state.professionals.find((p) => p.id === targetBarberId);

      const today = getTodayISO();
      const nowIso = new Date().toISOString();

      const isManualMethod =
        paymentMethodLabel.includes('Pago Móvil') ||
        paymentMethodLabel.includes('Zelle') ||
        paymentMethodLabel.includes('Binance');

      if (isManualMethod && targetBarber) {
        const cleanRef =
          referenceCode?.trim() || `REF-${Math.floor(100000 + Math.random() * 900000)}`;
        const pendingItem: PendingMembershipPayment = {
          id: `pay-pend-${Date.now()}`,
          clientId: client.id,
          clientName: client.name,
          barberId: targetBarber.id,
          barberName: targetBarber.name,
          planId: plan.id,
          planName: plan.name,
          amount: plan.priceMonthly,
          paymentMethod: paymentMethodLabel,
          referenceCode: cleanRef,
          proofImageUrl,
          status: 'pendiente',
          createdAt: today,
        };

        commitState((prev) => ({
          ...prev,
          pendingPayments: [pendingItem, ...prev.pendingPayments],
          notifications: [
            {
              id: `not-${Date.now()}-pend`,
              clientId: client.id,
              title: 'Pago enviado a verificación',
              message: `Registramos tu ${paymentMethodLabel} (Ref: ${cleanRef}) por $${plan.priceMonthly}. ${targetBarber.name} confirmará tu membresía en minutos.`,
              type: 'club',
              createdAt: nowIso,
              read: false,
            },
            ...prev.notifications,
          ],
        }));

        return { ok: true, data: { pending: true } };
      }

      commitState((prev) => ({
        ...prev,
        clients: prev.clients.map((c) =>
          c.id === clientId
            ? {
                ...c,
                preferredBarberId: targetBarber?.id ?? c.preferredBarberId,
                totalSpent: c.totalSpent + plan.priceMonthly,
                subscription: {
                  planId: plan.id,
                  planName: plan.name,
                  status: 'activa',
                  startedAt: today,
                  nextRenewalAt: addDaysISO(today, 30),
                  monthlyPrice: plan.priceMonthly,
                  cutsIncluded: plan.includedCutsPerMonth,
                  cutsRemaining: plan.includedCutsPerMonth,
                  preferredBarberId: targetBarber?.id,
                  preferredBarberName: targetBarber?.name,
                  paymentMethodLabel,
                },
              }
            : c
        ),
        movements: [
          {
            id: `mov-${Date.now()}`,
            date: nowIso,
            type: 'suscripcion',
            description: `Alta ${plan.name} (${paymentMethodLabel}) — ${client.name}${
              targetBarber ? ` · Barbero: ${targetBarber.name}` : ''
            }`,
            amount: plan.priceMonthly,
            clientId: client.id,
          },
          ...prev.movements,
        ],
        notifications: [
          {
            id: `not-${Date.now()}-sub`,
            clientId: client.id,
            title: 'Membresía activada',
            message: `Activaste ${plan.name} ($${plan.priceMonthly}/mes)${
              targetBarber ? ` con ${targetBarber.name}` : ''
            }. Tienes ${plan.includedCutsPerMonth} servicios incluidos este mes.`,
            type: 'club',
            createdAt: nowIso,
            read: false,
          },
          ...prev.notifications,
        ],
      }));

      return { ok: true, data: { pending: false } };
    },
    [commitState, state.clients, state.plans, state.professionals]
  );

  const reviewPendingPayment = useCallback(
    (paymentId: string, decision: 'aprobado' | 'rechazado'): ActionResult => {
      const payment = state.pendingPayments.find((p) => p.id === paymentId);
      if (!payment) return { ok: false, error: 'Pago no encontrado.' };
      if (payment.status !== 'pendiente') {
        return { ok: false, error: 'Este pago ya fue procesado.' };
      }

      const plan = state.plans.find((pl) => pl.id === payment.planId);
      const today = getTodayISO();
      const nowIso = new Date().toISOString();

      commitState((prev) => ({
        ...prev,
        pendingPayments: prev.pendingPayments.map((p) =>
          p.id === paymentId ? { ...p, status: decision } : p
        ),
        clients:
          decision === 'aprobado'
            ? prev.clients.map((c) =>
                c.id === payment.clientId
                  ? {
                      ...c,
                      preferredBarberId: payment.barberId,
                      barberConfirmed: true,
                      totalSpent: c.totalSpent + payment.amount,
                      subscription: {
                        planId: payment.planId,
                        planName: payment.planName,
                        status: 'activa',
                        startedAt: today,
                        nextRenewalAt: addDaysISO(today, 30),
                        monthlyPrice: payment.amount,
                        cutsIncluded: plan?.includedCutsPerMonth ?? (payment.amount >= 25 ? 4 : 2),
                        cutsRemaining: plan?.includedCutsPerMonth ?? (payment.amount >= 25 ? 4 : 2),
                        preferredBarberId: payment.barberId,
                        preferredBarberName: payment.barberName,
                        paymentMethodLabel: `${payment.paymentMethod} · Ref ${payment.referenceCode}`,
                      },
                    }
                  : c
              )
            : prev.clients,
        movements:
          decision === 'aprobado'
            ? [
                {
                  id: `mov-${Date.now()}`,
                  date: nowIso,
                  type: 'suscripcion',
                  description: `Pago verificado ${payment.planName} (${payment.paymentMethod} · Ref ${payment.referenceCode}) — ${payment.clientName} · Barbero: ${payment.barberName}`,
                  amount: payment.amount,
                  clientId: payment.clientId,
                },
                ...prev.movements,
              ]
            : prev.movements,
        notifications: [
          {
            id: `not-${Date.now()}-payrev`,
            clientId: payment.clientId,
            title:
              decision === 'aprobado'
                ? '¡Pago verificado! Membresía activa'
                : 'Comprobante rechazado',
            message:
              decision === 'aprobado'
                ? `${payment.barberName} confirmó tu ${payment.paymentMethod} (Ref ${payment.referenceCode}). Ya tienes tus ${plan?.includedCutsPerMonth ?? (payment.amount >= 25 ? 4 : 2)} cortes mensuales disponibles.`
                : `${payment.barberName} no pudo validar la referencia ${payment.referenceCode} (${payment.paymentMethod}). Verifica el número de referencia e inténtalo de nuevo.`,
            type: 'club',
            createdAt: nowIso,
            read: false,
          },
          ...prev.notifications,
        ],
      }));

      return { ok: true };
    },
    [commitState, state.pendingPayments, state.plans]
  );

  const cancelClientSubscription = useCallback(
    (clientId: string): ActionResult => {
      const client = state.clients.find((c) => c.id === clientId);
      if (!client?.subscription) return { ok: false, error: 'No hay suscripción activa.' };

      commitState((prev) => ({
        ...prev,
        clients: prev.clients.map((c) =>
          c.id === clientId && c.subscription
            ? { ...c, subscription: { ...c.subscription, status: 'cancelada' } }
            : c
        ),
      }));
      return { ok: true };
    },
    [commitState, state.clients]
  );

  const purchaseVoucher = useCallback(
    (clientId: string, templateId: string): ActionResult => {
      const client = state.clients.find((c) => c.id === clientId);
      const tpl = state.voucherTemplates.find((v) => v.id === templateId);
      if (!client || !tpl) return { ok: false, error: 'Bono no disponible.' };

      const today = getTodayISO();
      const nowIso = new Date().toISOString();

      commitState((prev) => ({
        ...prev,
        clients: prev.clients.map((c) =>
          c.id === clientId
            ? {
                ...c,
                totalSpent: c.totalSpent + tpl.price,
                vouchers: [
                  {
                    id: `cv-${Date.now()}`,
                    templateId: tpl.id,
                    name: tpl.name,
                    totalUses: tpl.totalUses,
                    remainingUses: tpl.totalUses,
                    purchasedAt: today,
                    expiresAt: addDaysISO(today, tpl.validityDays),
                    pricePaid: tpl.price,
                  },
                  ...c.vouchers,
                ],
              }
            : c
        ),
        movements: [
          {
            id: `mov-${Date.now()}`,
            date: nowIso,
            type: 'bono',
            description: `Compra ${tpl.name} — ${client.name}`,
            amount: tpl.price,
            clientId: client.id,
          },
          ...prev.movements,
        ],
      }));
      return { ok: true };
    },
    [commitState, state.clients, state.voucherTemplates]
  );

  const redeemLoyaltyReward = useCallback(
    (clientId: string, rewardId: string): ActionResult => {
      const client = state.clients.find((c) => c.id === clientId);
      const reward = state.rewards.find((r) => r.id === rewardId);
      if (!client || !reward) return { ok: false, error: 'Recompensa no encontrada.' };
      if (client.points < reward.pointsCost) {
        return { ok: false, error: 'Puntos insuficientes para canjear esta recompensa.' };
      }

      const nowIso = new Date().toISOString();
      commitState((prev) => ({
        ...prev,
        clients: prev.clients.map((c) =>
          c.id === clientId ? { ...c, points: c.points - reward.pointsCost } : c
        ),
        redeemedRewardIdsByClient: {
          ...prev.redeemedRewardIdsByClient,
          [clientId]: [...(prev.redeemedRewardIdsByClient[clientId] ?? []), reward.id],
        },
        movements: [
          {
            id: `mov-${Date.now()}`,
            date: nowIso,
            type: 'canje',
            description: `Canje puntos: ${reward.title} — ${client.name}`,
            amount: 0,
            clientId: client.id,
          },
          ...prev.movements,
        ],
        notifications: [
          {
            id: `not-${Date.now()}-rew`,
            clientId: client.id,
            title: 'Recompensa canjeada',
            message: `Canjeaste "${reward.title}" por ${reward.pointsCost} puntos. Muéstralo en recepción en tu próxima visita.`,
            type: 'club',
            createdAt: nowIso,
            read: false,
          },
          ...prev.notifications,
        ],
      }));

      return { ok: true };
    },
    [commitState, state.clients, state.rewards]
  );

  const selectPreferredBarber = useCallback(
    (clientId: string, barberId: string) => {
      commitState(
        (prev) => ({
          ...prev,
          clients: prev.clients.map((c) =>
            c.id === clientId ? { ...c, preferredBarberId: barberId } : c
          ),
        }),
        false
      );
    },
    [commitState]
  );

  const confirmChosenBarber = useCallback(
    (clientId: string, barberId: string) => {
      commitState((prev) => ({
        ...prev,
        clients: prev.clients.map((c) =>
          c.id === clientId
            ? { ...c, preferredBarberId: barberId, barberConfirmed: true }
            : c
        ),
      }));
    },
    [commitState]
  );

  const resetBarberConfirmation = useCallback(
    (clientId: string) => {
      commitState(
        (prev) => ({
          ...prev,
          clients: prev.clients.map((c) =>
            c.id === clientId ? { ...c, barberConfirmed: false } : c
          ),
        }),
        false
      );
    },
    [commitState]
  );

  const confirmLoyaltyStamp = useCallback(
    (clientId: string, barberName?: string): ActionResult => {
      const client = state.clients.find((c) => c.id === clientId);
      if (!client) return { ok: false, error: 'Cliente no encontrado.' };
      if ((client.loyaltyStamps ?? 0) >= 20) {
        return {
          ok: false,
          error: 'El cliente ya completó los 20 sellos y tiene listo su corte #21 gratis.',
        };
      }

      const nowIso = new Date().toISOString();
      const today = getTodayISO();
      commitState((prev) => ({
        ...prev,
        clients: prev.clients.map((c) => {
          if (c.id !== clientId) return c;
          const nextStamps = Math.min(20, (c.loyaltyStamps ?? 0) + 1);
          return {
            ...c,
            loyaltyStamps: nextStamps,
            free21stReady: nextStamps >= 20,
            visitsCount: c.visitsCount + 1,
            points: c.points + 1,
            lastVisitDate: today,
          };
        }),
        notifications: [
          {
            id: `not-${Date.now()}-stamp`,
            clientId,
            title: 'Sello confirmado por tu barbero',
            message: `${barberName ?? 'Tu barbero'} validó tu visita. Ya llevas ${Math.min(20, (client.loyaltyStamps ?? 0) + 1)}/20 hacia tu corte #21 gratis.`,
            type: 'club',
            createdAt: nowIso,
            read: false,
          },
          ...prev.notifications,
        ],
      }));
      return { ok: true };
    },
    [commitState, state.clients]
  );

  const claimFree21stCut = useCallback(
    (clientId: string): ActionResult => {
      const client = state.clients.find((c) => c.id === clientId);
      if (!client) return { ok: false, error: 'Cliente no encontrado.' };
      if ((client.loyaltyStamps ?? 0) < 20 && !client.free21stReady) {
        return {
          ok: false,
          error: `Aún faltan ${Math.max(0, 20 - (client.loyaltyStamps ?? 0))} visitas confirmadas para el corte #21 gratis.`,
        };
      }

      const nowIso = new Date().toISOString();
      commitState((prev) => ({
        ...prev,
        clients: prev.clients.map((c) =>
          c.id === clientId
            ? {
                ...c,
                loyaltyStamps: 0,
                free21stReady: false,
                visitsCount: c.visitsCount + 1,
              }
            : c
        ),
        movements: [
          {
            id: `mov-${Date.now()}`,
            date: nowIso,
            type: 'canje',
            description: `Corte #21 Gratis + Pedicure VIP — ${client.name}`,
            amount: 0,
            clientId,
          },
          ...prev.movements,
        ],
        notifications: [
          {
            id: `not-${Date.now()}-21`,
            clientId,
            title: '¡Corte #21 Gratis validado!',
            message: 'Disfruta tu corte #21 con pedicure gratis confirmado por tu barbero. Tu tarjeta inició un nuevo ciclo.',
            type: 'club',
            createdAt: nowIso,
            read: false,
          },
          ...prev.notifications,
        ],
      }));
      return { ok: true };
    },
    [commitState, state.clients]
  );

  const setClientAuthenticated = useCallback(
    (clientId: string, authenticated: boolean, provider?: 'google' | 'email' | 'phone') => {
      commitState(
        (prev) => ({
          ...prev,
          clients: prev.clients.map((c) =>
            c.id === clientId
              ? {
                  ...c,
                  isAuthenticated: authenticated,
                  authProvider: provider ?? c.authProvider,
                }
              : c
          ),
        }),
        false
      );
    },
    [commitState]
  );

  const addClient = useCallback(
    (payload: { name: string; email: string; phone: string; notes?: string }): ActionResult<Client> => {
      if (!payload.name.trim()) return { ok: false, error: 'El nombre es obligatorio.' };
      const today = getTodayISO();
      const idx = state.clients.length + 1;
      const newClient: Client = {
        id: `cli-${Date.now()}`,
        name: payload.name.trim(),
        email: payload.email.trim() || 'cliente@ejemplo.com',
        phone: payload.phone.trim() || '+58 412 000 0000',
        avatarUrl: state.clients[idx % state.clients.length]?.avatarUrl ?? state.clients[0].avatarUrl,
        qrCode: `SSVE-CLI-${String(idx).padStart(3, '0')}`,
        points: 0,
        loyaltyStamps: 0,
        free21stReady: false,
        totalSpent: 0,
        visitsCount: 0,
        lastVisitDate: today,
        createdAt: today,
        preferredBarberId: state.professionals[0]?.id,
        authProvider: 'email',
        isAuthenticated: true,
        subscription: null,
        vouchers: [],
        notes: payload.notes,
      };
      commitState((prev) => ({ ...prev, clients: [newClient, ...prev.clients] }));
      return { ok: true, data: newClient };
    },
    [commitState, state.clients, state.professionals]
  );

  const updateClientProfile = useCallback(
    (
      clientId: string,
      payload: Partial<
        Pick<Client, 'name' | 'email' | 'phone' | 'notes' | 'avatarUrl' | 'preferredBarberId'>
      >
    ) => {
      commitState((prev) => ({
        ...prev,
        clients: prev.clients.map((c) => (c.id === clientId ? { ...c, ...payload } : c)),
      }));
    },
    [commitState]
  );

  const sendRecoveryNotification = useCallback(
    (clientId: string, title: string, message: string, offerCode?: string) => {
      commitState((prev) => ({
        ...prev,
        notifications: [
          {
            id: `not-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            clientId,
            title,
            message,
            type: 'recuperacion',
            createdAt: new Date().toISOString(),
            read: false,
            offerCode,
          },
          ...prev.notifications,
        ],
      }));
    },
    [commitState]
  );

  const markNotificationRead = useCallback(
    (notificationId: string) => {
      commitState((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) =>
          n.id === notificationId ? { ...n, read: true } : n
        ),
      }));
    },
    [commitState]
  );

  const markAllClientNotificationsRead = useCallback(
    (clientId: string) => {
      commitState((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) =>
          n.clientId === clientId ? { ...n, read: true } : n
        ),
      }));
    },
    [commitState]
  );

  const upsertService = useCallback(
    (service: Omit<ServiceItem, 'id'> & { id?: string }) => {
      commitState((prev) => {
        if (service.id) {
          return {
            ...prev,
            services: prev.services.map((s) =>
              s.id === service.id ? ({ ...s, ...service } as ServiceItem) : s
            ),
          };
        }
        const created: ServiceItem = {
          ...service,
          id: `srv-${Date.now()}`,
        };
        return { ...prev, services: [created, ...prev.services] };
      });
    },
    [commitState]
  );

  const toggleServiceActive = useCallback(
    (serviceId: string) => {
      commitState((prev) => ({
        ...prev,
        services: prev.services.map((s) =>
          s.id === serviceId ? { ...s, active: !s.active } : s
        ),
      }));
    },
    [commitState]
  );

  const upsertProfessional = useCallback(
    (pro: Omit<Professional, 'id'> & { id?: string }) => {
      commitState((prev) => {
        if (pro.id) {
          return {
            ...prev,
            professionals: prev.professionals.map((p) =>
              p.id === pro.id ? ({ ...p, ...pro } as Professional) : p
            ),
          };
        }
        const created: Professional = { ...pro, id: `pro-${Date.now()}` };
        return { ...prev, professionals: [...prev.professionals, created] };
      });
    },
    [commitState]
  );

  const toggleProfessionalAvailable = useCallback(
    (proId: string) => {
      commitState((prev) => ({
        ...prev,
        professionals: prev.professionals.map((p) =>
          p.id === proId ? { ...p, available: !p.available } : p
        ),
      }));
    },
    [commitState]
  );

  const upsertPlan = useCallback(
    (plan: Omit<SubscriptionPlan, 'id'> & { id?: string }) => {
      commitState((prev) => {
        if (plan.id) {
          return {
            ...prev,
            plans: prev.plans.map((p) =>
              p.id === plan.id ? ({ ...p, ...plan } as SubscriptionPlan) : p
            ),
          };
        }
        return {
          ...prev,
          plans: [...prev.plans, { ...plan, id: `plan-${Date.now()}` }],
        };
      });
    },
    [commitState]
  );

  const upsertVoucherTemplate = useCallback(
    (template: Omit<VoucherTemplate, 'id'> & { id?: string }) => {
      commitState((prev) => {
        if (template.id) {
          return {
            ...prev,
            voucherTemplates: prev.voucherTemplates.map((v) =>
              v.id === template.id ? ({ ...v, ...template } as VoucherTemplate) : v
            ),
          };
        }
        return {
          ...prev,
          voucherTemplates: [...prev.voucherTemplates, { ...template, id: `voc-${Date.now()}` }],
        };
      });
    },
    [commitState]
  );

  const upsertReward = useCallback(
    (reward: Omit<LoyaltyReward, 'id'> & { id?: string }) => {
      commitState((prev) => {
        if (reward.id) {
          return {
            ...prev,
            rewards: prev.rewards.map((r) =>
              r.id === reward.id ? ({ ...r, ...reward } as LoyaltyReward) : r
            ),
          };
        }
        return {
          ...prev,
          rewards: [...prev.rewards, { ...reward, id: `rew-${Date.now()}` }],
        };
      });
    },
    [commitState]
  );

  const upsertCampaign = useCallback(
    (campaign: Omit<MarketingCampaign, 'id'> & { id?: string }) => {
      commitState((prev) => {
        if (campaign.id) {
          return {
            ...prev,
            campaigns: prev.campaigns.map((c) =>
              c.id === campaign.id ? ({ ...c, ...campaign } as MarketingCampaign) : c
            ),
          };
        }
        return {
          ...prev,
          campaigns: [{ ...campaign, id: `camp-${Date.now()}` }, ...prev.campaigns],
        };
      });
    },
    [commitState]
  );

  const toggleCampaignActive = useCallback(
    (campaignId: string) => {
      commitState((prev) => ({
        ...prev,
        campaigns: prev.campaigns.map((c) =>
          c.id === campaignId ? { ...c, active: !c.active } : c
        ),
      }));
    },
    [commitState]
  );

  const registerBarberProfile = useCallback(
    (payload: {
      name: string;
      role: string;
      specialty: string;
      bio?: string;
      address?: string;
      workStart: string;
      workEnd: string;
      lunchStart?: string;
      lunchEnd?: string;
    }): ActionResult<Professional> => {
      const cleanName = payload.name.trim();
      if (!cleanName) {
        return { ok: false, error: 'Ingresa el nombre del barbero para registrar el perfil.' };
      }
      const today = getTodayISO();
      const firstWord = cleanName
        .split(/\s+/)[0]
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-zA-Z0-9]/g, '')
        .toUpperCase()
        .slice(0, 8);
      const codeSuffix = String(Math.floor(10 + Math.random() * 89));
      const newBarber: Professional = {
        id: `pro-${Date.now()}`,
        name: cleanName,
        role: payload.role.trim() || 'Barbero Independiente',
        specialty: payload.specialty.trim() || 'Fade, Barba & Corte clásico',
        bio:
          payload.bio?.trim() ||
          'Atención personalizada bajo reserva con membresía y programa de fidelidad 20+1.',
        address:
          payload.address?.trim() || 'Local propio · Dirección por confirmar con el cliente',
        inviteCode: `${firstWord || 'BARBER'}-${codeSuffix}`,
        experienceYears: 3,
        workGallery: [
          { title: 'Skin Fade', imageUrl: SERVICE_MEDIA.fade },
          { title: 'Corte de cabello + barba', imageUrl: SERVICE_MEDIA.combo },
        ],
        rating: 5.0,
        reviewsCount: 1,
        avatarUrl: PRESET_AVATARS.pro1,
        available: true,
        workStart: payload.workStart || '09:00',
        workEnd: payload.workEnd || '19:00',
        workingDays: [1, 2, 3, 4, 5, 6],
        lunchStart: payload.lunchStart || '13:00',
        lunchEnd: payload.lunchEnd || '14:00',
        blockedDates: [],
        commissionRate: 1,
        saasPlanName: 'Barbero Pro',
        saasMonthlyFee: 7,
        saasStatus: 'prueba_gratis',
        saasTrialDaysLeft: 14,
        saasNextBillingDate: addDaysISO(today, 14),
        saasPaymentHistory: [],
      };

      commitState((prev) => ({
        ...prev,
        activeBarberId: newBarber.id,
        professionals: [...prev.professionals, newBarber],
      }));

      return { ok: true, data: newBarber };
    },
    [commitState]
  );

  const updateBarberProfile = useCallback(
    (barberId: string, partial: Partial<Professional>) => {
      commitState((prev) => ({
        ...prev,
        professionals: prev.professionals.map((p) =>
          p.id === barberId ? { ...p, ...partial } : p
        ),
      }));
    },
    [commitState]
  );

  const payBarberSaasSubscription = useCallback(
    (barberId: string, planName: string, monthlyFee: number, method: string): ActionResult => {
      const barber = state.professionals.find((p) => p.id === barberId);
      if (!barber) return { ok: false, error: 'Barbero no encontrado.' };

      const today = getTodayISO();
      const record = {
        id: `saas-pay-${Date.now()}`,
        date: today,
        amount: monthlyFee,
        planName,
        method,
        status: 'pagado' as const,
      };

      commitState((prev) => ({
        ...prev,
        professionals: prev.professionals.map((p) =>
          p.id === barberId
            ? {
                ...p,
                saasPlanName: planName,
                saasMonthlyFee: monthlyFee,
                saasStatus: 'activa',
                saasTrialDaysLeft: 0,
                saasNextBillingDate: addDaysISO(today, 30),
                saasPaymentHistory: [record, ...(p.saasPaymentHistory ?? [])],
              }
            : p
        ),
      }));

      return { ok: true };
    },
    [commitState, state.professionals]
  );

  const toggleBarberSaasExpired = useCallback(
    (barberId: string) => {
      const today = getTodayISO();
      commitState((prev) => ({
        ...prev,
        professionals: prev.professionals.map((p) => {
          if (p.id !== barberId) return p;
          if (p.saasStatus === 'vencida') {
            return {
              ...p,
              saasStatus: (p.saasTrialDaysLeft ?? 0) > 0 ? 'prueba_gratis' : 'activa',
              saasNextBillingDate: addDaysISO(today, 14),
            };
          }
          return {
            ...p,
            saasStatus: 'vencida',
          };
        }),
      }));
    },
    [commitState]
  );

  const value: BarberStoreContextValue = {
    state,
    metrics,
    activeClient,
    activeBarber,
    loaderState,
    triggerLoader,
    setActiveClientId,
    setActiveBarberId,
    resetDemoData,
    switchBusinessPreset,
    updateConfig,
    isSlotAvailable,
    bookAppointment,
    rescheduleAppointment,
    updateAppointmentStatus,
    checkInAppointment,
    subscribeClientToPlan,
    reviewPendingPayment,
    cancelClientSubscription,
    purchaseVoucher,
    redeemLoyaltyReward,
    selectPreferredBarber,
    confirmChosenBarber,
    resetBarberConfirmation,
    confirmLoyaltyStamp,
    claimFree21stCut,
    setClientAuthenticated,
    registerBarberProfile,
    updateBarberProfile,
    payBarberSaasSubscription,
    toggleBarberSaasExpired,
    addClient,
    updateClientProfile,
    sendRecoveryNotification,
    markNotificationRead,
    markAllClientNotificationsRead,
    upsertService,
    toggleServiceActive,
    upsertProfessional,
    toggleProfessionalAvailable,
    upsertPlan,
    upsertVoucherTemplate,
    upsertReward,
    upsertCampaign,
    toggleCampaignActive,
  };

  return <BarberStoreContext.Provider value={value}>{children}</BarberStoreContext.Provider>;
};

export function useBarberStore() {
  const ctx = useContext(BarberStoreContext);
  if (!ctx) {
    throw new Error('useBarberStore debe usarse dentro de BarberStoreProvider');
  }
  return ctx;
}
