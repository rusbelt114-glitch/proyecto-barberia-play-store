import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CalendarOff,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  Crown,
  DollarSign,
  HelpCircle,
  Link2,
  MapPin,
  MessageCircle,
  Plus,
  Scissors,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  XCircle,
} from 'lucide-react';
import { useBarberStore } from '../../store/BarberStoreContext';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/Modal';
import { QuickGuideModal } from '../../components/QuickGuideModal';
import type { AppointmentStatus, Professional } from '../../types/domain';
import { formatReadableDate, getTodayISO } from '../../utils/dateUtils';
import { formatCurrency } from '../../utils/financeUtils';

type BarberTab = 'hoy' | 'pagos' | 'perfil' | 'plan';

const WEEKDAYS: Array<{ day: number; short: string }> = [
  { day: 1, short: 'Lun' },
  { day: 2, short: 'Mar' },
  { day: 3, short: 'Mié' },
  { day: 4, short: 'Jue' },
  { day: 5, short: 'Vie' },
  { day: 6, short: 'Sáb' },
  { day: 0, short: 'Dom' },
];

const SAAS_PLANS = [
  {
    name: 'Independiente',
    monthlyFee: 5,
    badge: 'Base',
    features: [
      '1 barbero independiente con enlace propio',
      'Agenda móvil con horario de almuerzo y días libres',
      'Verificación manual Pago Móvil / Zelle / Binance',
      'Programa de sellos 20+1 integrado',
    ],
  },
  {
    name: 'Barbero Pro',
    monthlyFee: 7,
    badge: 'Recomendado',
    features: [
      'Todo lo del plan Independiente',
      'Cobro de membresías ($15 y $25 VIP) con control mensual',
      'Alertas de clientes inactivos para recuperación',
      'Galería ilimitada de cortes reales',
    ],
  },
  {
    name: 'Estudio',
    monthlyFee: 9,
    badge: 'Multisilla',
    features: [
      'Múltiples barberos en una misma sede',
      'Reportes financieros y ocupación por profesional',
      'Terminal presencial y recepción unificada',
      'Soporte prioritario Sistemas Simples VE',
    ],
  },
];

const STATUS_LABEL: Record<AppointmentStatus, string> = {
  reservado: 'Reservado',
  confirmado: 'Confirmado',
  llegada_registrada: 'En recepción',
  en_servicio: 'En silla',
  completado: 'Completado',
  cancelado: 'Cancelado',
};

export const BarberMobileView: React.FC = () => {
  const {
    state,
    activeBarber,
    setActiveBarberId,
    updateAppointmentStatus,
    confirmLoyaltyStamp,
    claimFree21stCut,
    reviewPendingPayment,
    registerBarberProfile,
    updateBarberProfile,
    payBarberSaasSubscription,
    toggleBarberSaasExpired,
  } = useBarberStore();
  const { pushToast } = useToast();

  const [tab, setTab] = useState<BarberTab>('hoy');
  const [showUpcomingDays, setShowUpcomingDays] = useState(true);
  const [showAllStudioPayments, setShowAllStudioPayments] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);

  // Register new barber modal
  const [registerModalOpen, setRegisterModalOpen] = useState(false);
  const [newBarberForm, setNewBarberForm] = useState({
    name: '',
    role: 'Barbero Independiente',
    specialty: 'Fade, Barba & Corte clásico',
    address: '',
    bio: '',
    workStart: '09:00',
    workEnd: '19:00',
    lunchStart: '13:00',
    lunchEnd: '14:00',
  });

  // Editable profile state synced with activeBarber
  const [profileForm, setProfileForm] = useState({
    name: activeBarber.name,
    role: activeBarber.role,
    specialty: activeBarber.specialty,
    address: activeBarber.address ?? '',
    bio: activeBarber.bio ?? '',
    workStart: activeBarber.workStart,
    workEnd: activeBarber.workEnd,
    lunchStart: activeBarber.lunchStart ?? '13:00',
    lunchEnd: activeBarber.lunchEnd ?? '14:00',
    workingDays: activeBarber.workingDays ?? [1, 2, 3, 4, 5, 6],
    blockedDates: activeBarber.blockedDates ?? [],
  });
  const [blockDateInput, setBlockDateInput] = useState(getTodayISO());
  const [newPhotoTitle, setNewPhotoTitle] = useState('');
  const [newPhotoUrl, setNewPhotoUrl] = useState('');

  // SaaS plan payment method
  const [saasPayMethod, setSaasPayMethod] = useState('Pago Móvil');

  useEffect(() => {
    setProfileForm({
      name: activeBarber.name,
      role: activeBarber.role,
      specialty: activeBarber.specialty,
      address: activeBarber.address ?? '',
      bio: activeBarber.bio ?? '',
      workStart: activeBarber.workStart,
      workEnd: activeBarber.workEnd,
      lunchStart: activeBarber.lunchStart ?? '13:00',
      lunchEnd: activeBarber.lunchEnd ?? '14:00',
      workingDays: activeBarber.workingDays ?? [1, 2, 3, 4, 5, 6],
      blockedDates: activeBarber.blockedDates ?? [],
    });
  }, [activeBarber]);

  const today = getTodayISO();

  const barberAppointments = useMemo(() => {
    return state.appointments
      .filter((a) => {
        if (a.professionalId !== activeBarber.id) return false;
        if (a.status === 'cancelado') return false;
        return showUpcomingDays ? a.date >= today : a.date === today;
      })
      .sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`));
  }, [state.appointments, activeBarber.id, showUpcomingDays, today]);

  const todayAppointmentsCount = useMemo(
    () =>
      state.appointments.filter(
        (a) => a.professionalId === activeBarber.id && a.date === today && a.status !== 'cancelado'
      ).length,
    [state.appointments, activeBarber.id, today]
  );

  const activeSubscribersForBarber = useMemo(
    () =>
      state.clients.filter(
        (c) =>
          c.subscription?.status === 'activa' &&
          c.subscription.preferredBarberId === activeBarber.id
      ),
    [state.clients, activeBarber.id]
  );

  const barberMonthlyRevenue = useMemo(() => {
    const subsRevenue = activeSubscribersForBarber.reduce(
      (sum, c) => sum + (c.subscription?.monthlyPrice ?? 0),
      0
    );
    const serviceRevenue = state.appointments
      .filter(
        (a) =>
          a.professionalId === activeBarber.id &&
          a.status === 'completado' &&
          a.coverageType === 'tienda'
      )
      .reduce((sum, a) => sum + a.price, 0);
    return subsRevenue + serviceRevenue;
  }, [activeSubscribersForBarber, state.appointments, activeBarber.id]);

  const pendingPaymentsList = useMemo(() => {
    return state.pendingPayments.filter((p) => {
      if (p.status !== 'pendiente') return false;
      return showAllStudioPayments ? true : p.barberId === activeBarber.id;
    });
  }, [state.pendingPayments, showAllStudioPayments, activeBarber.id]);

  const myPendingCount = useMemo(
    () =>
      state.pendingPayments.filter(
        (p) => p.status === 'pendiente' && p.barberId === activeBarber.id
      ).length,
    [state.pendingPayments, activeBarber.id]
  );

  const processedPaymentsList = useMemo(
    () =>
      state.pendingPayments
        .filter(
          (p) =>
            p.status !== 'pendiente' && (showAllStudioPayments || p.barberId === activeBarber.id)
        )
        .slice(0, 8),
    [state.pendingPayments, showAllStudioPayments, activeBarber.id]
  );

  const inviteLink = useMemo(() => {
    if (typeof window === 'undefined') return `?barber=${activeBarber.id}`;
    const base = `${window.location.origin}${window.location.pathname}`;
    return `${base}?barber=${encodeURIComponent(activeBarber.id)}`;
  }, [activeBarber.id]);

  const whatsappShareUrl = useMemo(() => {
    const text = `Hola! Reserva tu cita o activa tu membresía directamente conmigo (${activeBarber.name}) usando mi código ${activeBarber.inviteCode ?? activeBarber.id} aquí: ${inviteLink}`;
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  }, [activeBarber.inviteCode, activeBarber.name, activeBarber.id, inviteLink]);

  const handleCopyInviteLink = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(inviteLink);
      }
      pushToast({
        title: 'Enlace copiado',
        description: `Comparte tu enlace directo (${activeBarber.inviteCode ?? activeBarber.id}) con tus clientes.`,
        variant: 'success',
      });
    } catch {
      pushToast({
        title: 'Enlace listo',
        description: inviteLink,
        variant: 'info',
      });
    }
  };

  const handleAdvanceStatus = (aptId: string, nextStatus: AppointmentStatus, clientName: string) => {
    const res = updateAppointmentStatus(aptId, nextStatus);
    if (!res.ok) {
      pushToast({ title: 'No se pudo actualizar', description: res.error, variant: 'error' });
      return;
    }
    pushToast({
      title: STATUS_LABEL[nextStatus],
      description: `Cita de ${clientName} marcada como ${STATUS_LABEL[nextStatus].toLowerCase()}.`,
      variant: 'success',
    });
  };

  const handleValidateStamp = (clientId: string, clientName: string) => {
    const res = confirmLoyaltyStamp(clientId, activeBarber.name);
    if (!res.ok) {
      pushToast({ title: 'Aviso de sellos', description: res.error, variant: 'info' });
      return;
    }
    pushToast({
      title: 'Sello 20+1 confirmado',
      description: `Sumaste +1 visita verificada para ${clientName}.`,
      variant: 'success',
    });
  };

  const handleClaim21 = (clientId: string, clientName: string) => {
    const res = claimFree21stCut(clientId);
    if (!res.ok) {
      pushToast({ title: 'Aún no disponible', description: res.error, variant: 'error' });
      return;
    }
    pushToast({
      title: '¡Corte #21 Gratis validado!',
      description: `${clientName} canjeó su corte gratis + pedicure VIP.`,
      variant: 'success',
    });
  };

  const handleReviewPayment = (paymentId: string, decision: 'aprobado' | 'rechazado') => {
    const res = reviewPendingPayment(paymentId, decision);
    if (!res.ok) {
      pushToast({ title: 'Error al procesar', description: res.error, variant: 'error' });
      return;
    }
    pushToast({
      title: decision === 'aprobado' ? 'Pago verificado y activado' : 'Comprobante rechazado',
      description:
        decision === 'aprobado'
          ? 'Se activaron los cortes mensuales y se notificó al cliente.'
          : 'Se notificó al cliente para revisar su referencia.',
      variant: decision === 'aprobado' ? 'success' : 'info',
    });
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateBarberProfile(activeBarber.id, {
      name: profileForm.name.trim() || activeBarber.name,
      role: profileForm.role.trim() || activeBarber.role,
      specialty: profileForm.specialty.trim() || activeBarber.specialty,
      address: profileForm.address.trim(),
      bio: profileForm.bio.trim(),
      workStart: profileForm.workStart,
      workEnd: profileForm.workEnd,
      lunchStart: profileForm.lunchStart,
      lunchEnd: profileForm.lunchEnd,
      workingDays: profileForm.workingDays,
      blockedDates: profileForm.blockedDates,
    });
    pushToast({
      title: 'Perfil y horario guardados',
      description: 'Tu agenda y ficha pública ya reflejan estos cambios.',
      variant: 'success',
    });
  };

  const handleToggleDay = (day: number) => {
    setProfileForm((prev) => {
      const exists = prev.workingDays.includes(day);
      const next = exists ? prev.workingDays.filter((d) => d !== day) : [...prev.workingDays, day];
      return { ...prev, workingDays: next };
    });
  };

  const handleAddBlockedDate = () => {
    if (!blockDateInput) return;
    if (profileForm.blockedDates.includes(blockDateInput)) return;
    const next = [...profileForm.blockedDates, blockDateInput].sort();
    setProfileForm((prev) => ({ ...prev, blockedDates: next }));
    updateBarberProfile(activeBarber.id, { blockedDates: next });
    pushToast({
      title: 'Día bloqueado en tu agenda',
      description: `${formatReadableDate(blockDateInput)} no aceptará nuevas reservas.`,
      variant: 'info',
    });
  };

  const handleRemoveBlockedDate = (date: string) => {
    const next = profileForm.blockedDates.filter((d) => d !== date);
    setProfileForm((prev) => ({ ...prev, blockedDates: next }));
    updateBarberProfile(activeBarber.id, { blockedDates: next });
  };

  const handleFileUploadPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const title = newPhotoTitle.trim() || file.name.replace(/\.[^.]+$/, '') || 'Corte real';
        const nextGallery = [
          { title, imageUrl: reader.result },
          ...(activeBarber.workGallery ?? []),
        ];
        updateBarberProfile(activeBarber.id, { workGallery: nextGallery });
        setNewPhotoTitle('');
        pushToast({
          title: 'Foto agregada al portafolio',
          description: `"${title}" ya es visible para tus clientes.`,
          variant: 'success',
        });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleAddPhotoUrl = () => {
    if (!newPhotoUrl.trim()) return;
    const title = newPhotoTitle.trim() || 'Trabajo reciente';
    const nextGallery = [
      { title, imageUrl: newPhotoUrl.trim() },
      ...(activeBarber.workGallery ?? []),
    ];
    updateBarberProfile(activeBarber.id, { workGallery: nextGallery });
    setNewPhotoTitle('');
    setNewPhotoUrl('');
    pushToast({
      title: 'Foto agregada',
      description: `"${title}" añadida a tu galería.`,
      variant: 'success',
    });
  };

  const handleRemoveGalleryPhoto = (idx: number) => {
    const nextGallery = (activeBarber.workGallery ?? []).filter((_, i) => i !== idx);
    updateBarberProfile(activeBarber.id, { workGallery: nextGallery });
  };

  const handleRegisterNewBarber = (e: React.FormEvent) => {
    e.preventDefault();
    const res = registerBarberProfile(newBarberForm);
    if (!res.ok) {
      pushToast({ title: 'Falta información', description: res.error, variant: 'error' });
      return;
    }
    pushToast({
      title: '¡Perfil de barbero creado!',
      description: `${res.data?.name} tiene 14 días de prueba gratis y código ${res.data?.inviteCode}.`,
      variant: 'success',
    });
    setRegisterModalOpen(false);
    setNewBarberForm({
      name: '',
      role: 'Barbero Independiente',
      specialty: 'Fade, Barba & Corte clásico',
      address: '',
      bio: '',
      workStart: '09:00',
      workEnd: '19:00',
      lunchStart: '13:00',
      lunchEnd: '14:00',
    });
    setTab('perfil');
  };

  const handlePaySaas = (planName: string, monthlyFee: number) => {
    const res = payBarberSaasSubscription(activeBarber.id, planName, monthlyFee, saasPayMethod);
    if (!res.ok) {
      pushToast({ title: 'Error', description: res.error, variant: 'error' });
      return;
    }
    pushToast({
      title: `Plan ${planName} activo`,
      description: `Suscripción Barber App renovada ($${monthlyFee}/mes por ${saasPayMethod}).`,
      variant: 'success',
    });
  };

  const saasBadge = (barber: Professional) => {
    if (barber.saasStatus === 'vencida') {
      return {
        label: 'Plan vencido · Agenda pausada',
        cls: 'bg-[#E63D3A]/15 text-[#E63D3A] border-[#E63D3A]/30',
      };
    }
    if (barber.saasStatus === 'prueba_gratis') {
      return {
        label: `${barber.saasTrialDaysLeft ?? 14} días prueba gratis`,
        cls: 'bg-[#131313] text-white border-[#131313]',
      };
    }
    return {
      label: `${barber.saasPlanName ?? 'Pro'} activo`,
      cls: 'bg-[#22A66F]/15 text-[#15803D] border-[#22A66F]/30',
    };
  };

  const badgeInfo = saasBadge(activeBarber);

  return (
    <div className="max-w-3xl mx-auto space-y-4 animate-fade-in">
      {/* Top Mobile-First Barber Header + Switcher */}
      <section className="saas-card p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src={activeBarber.avatarUrl}
              alt={activeBarber.name}
              className="h-14 w-14 rounded-2xl object-cover border-2 border-[#E63D3A] shrink-0"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg font-extrabold text-[#131313]">{activeBarber.name}</h1>
                <span className="rounded-lg bg-[#F2F2F2] border border-[#DAD9D4] px-2 py-0.5 text-[11px] font-extrabold text-[#131313]">
                  {activeBarber.inviteCode ?? activeBarber.id}
                </span>
              </div>
              <p className="text-xs font-semibold text-[#9D9C98]">{activeBarber.specialty}</p>
              <span
                className={`mt-1.5 inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${badgeInfo.cls}`}
              >
                <ShieldCheck className="h-3 w-3" />
                {badgeInfo.label}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <select
              aria-label="Cambiar barbero activo"
              value={activeBarber.id}
              onChange={(e) => setActiveBarberId(e.target.value)}
              className="flex-1 sm:flex-none rounded-xl border border-[#DAD9D4] bg-[#F2F2F2] px-3 min-h-[42px] text-xs font-bold text-[#131313]"
            >
              {state.professionals.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setRegisterModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#131313] px-3.5 min-h-[42px] text-xs font-bold text-white hover:bg-[#E63D3A] transition-colors"
            >
              <UserPlus className="h-3.5 w-3.5" />
              <span>Registrar barbero</span>
            </button>
          </div>
        </div>

        {/* Soft lock alert if expired */}
        {activeBarber.saasStatus === 'vencida' && (
          <div className="rounded-2xl border border-[#E63D3A]/35 bg-[#E63D3A]/10 p-3.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="h-5 w-5 text-[#E63D3A] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-extrabold text-[#131313]">
                  Bloqueo suave activo: tu suscripción Barber App venció
                </p>
                <p className="text-xs text-[#131313]/80">
                  Tus datos y clientes siguen guardados, pero no recibirás nuevas reservas hasta renovar tu plan.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setTab('plan')}
              className="rounded-xl bg-[#E63D3A] px-3.5 min-h-[38px] text-xs font-extrabold text-white"
            >
              Renovar ahora
            </button>
          </div>
        )}

        {/* Monthly Barber Summary KPI Strip */}
        <div className="grid grid-cols-3 gap-2.5">
          <div className="rounded-2xl bg-[#F2F2F2] p-3 border border-[#DAD9D4]/70">
            <p className="text-[11px] font-bold text-[#9D9C98] flex items-center justify-between gap-1">
              <span className="flex items-center gap-1">
                <Users className="h-3.5 w-3.5 text-[#E63D3A] shrink-0" />
                <span>Plan mensual</span>
              </span>
              <button
                type="button"
                aria-label="Qué significa Plan mensual"
                onClick={() =>
                  pushToast({
                    title: 'Clientes con plan mensual',
                    description: 'Cantidad de clientes que pagan mensualidad ($15 o $25) directamente contigo.',
                    variant: 'info',
                  })
                }
                className="text-[#9D9C98] hover:text-[#131313]"
              >
                <HelpCircle className="h-3.5 w-3.5" />
              </button>
            </p>
            <p className="text-lg sm:text-xl font-extrabold text-[#131313] mt-0.5">
              {activeSubscribersForBarber.length}
            </p>
          </div>
          <div className="rounded-2xl bg-[#F2F2F2] p-3 border border-[#DAD9D4]/70">
            <p className="text-[11px] font-bold text-[#9D9C98] flex items-center justify-between gap-1">
              <span className="flex items-center gap-1">
                <DollarSign className="h-3.5 w-3.5 text-[#22A66F] shrink-0" />
                <span>Ganado mes</span>
              </span>
              <button
                type="button"
                aria-label="Qué significa Ganado mes"
                onClick={() =>
                  pushToast({
                    title: 'Lo que llevas ganado este mes',
                    description: 'Suma tus planes mensuales activos más los cortes cobrados en el local.',
                    variant: 'info',
                  })
                }
                className="text-[#9D9C98] hover:text-[#131313]"
              >
                <HelpCircle className="h-3.5 w-3.5" />
              </button>
            </p>
            <p className="text-lg sm:text-xl font-extrabold text-[#131313] mt-0.5">
              {formatCurrency(barberMonthlyRevenue, state.config.currencySymbol)}
            </p>
          </div>
          <div className="rounded-2xl bg-[#F2F2F2] p-3 border border-[#DAD9D4]/70">
            <p className="text-[11px] font-bold text-[#9D9C98] flex items-center justify-between gap-1">
              <span className="flex items-center gap-1">
                <Scissors className="h-3.5 w-3.5 text-[#131313] shrink-0" />
                <span>Citas hoy</span>
              </span>
              <button
                type="button"
                aria-label="Qué significa Citas hoy"
                onClick={() =>
                  pushToast({
                    title: 'Citas de hoy',
                    description: 'Total de clientes agendados contigo para el día de hoy.',
                    variant: 'info',
                  })
                }
                className="text-[#9D9C98] hover:text-[#131313]"
              >
                <HelpCircle className="h-3.5 w-3.5" />
              </button>
            </p>
            <p className="text-lg sm:text-xl font-extrabold text-[#131313] mt-0.5">
              {todayAppointmentsCount}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setGuideOpen(true)}
          className="w-full rounded-xl bg-[#F2F2F2] border border-[#DAD9D4] px-3 min-h-[40px] text-xs font-extrabold text-[#131313] inline-flex items-center justify-center gap-1.5 hover:bg-[#DAD9D4]/60 transition-colors"
        >
          <HelpCircle className="h-4 w-4 text-[#E63D3A]" />
          <span>¿Cómo funciona mi panel? (Guía rápida en 3 pasos)</span>
        </button>
      </section>

      {/* Mobile-First Segmented Navigation */}
      <nav className="grid grid-cols-4 gap-1.5 rounded-2xl bg-white p-1.5 border border-[#DAD9D4]">
        {(
          [
            { id: 'hoy', label: 'Hoy', count: barberAppointments.length },
            { id: 'pagos', label: 'Pagos', count: myPendingCount },
            { id: 'perfil', label: 'Mi Perfil' },
            { id: 'plan', label: 'Mi Plan' },
          ] as Array<{ id: BarberTab; label: string; count?: number }>
        ).map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`rounded-xl min-h-[44px] px-2 py-2 text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 transition-all ${
                active ? 'bg-[#131313] text-white shadow-sm' : 'text-[#131313] hover:bg-[#F2F2F2]'
              }`}
            >
              <span>{item.label}</span>
              {typeof item.count === 'number' && item.count > 0 && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                    active ? 'bg-[#E63D3A] text-white' : 'bg-[#E63D3A]/15 text-[#E63D3A]'
                  }`}
                >
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* TAB 1: HOY (Citas + Confirmación de sellos 20+1) */}
      {tab === 'hoy' && (
        <section className="space-y-3">
          <div className="saas-card p-3.5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-[#131313]">Agenda del barbero</h2>
              <p className="text-xs text-[#9D9C98]">
                Cambia el estado en un toque y valida el sello 20+1 al atender al cliente
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowUpcomingDays((v) => !v)}
              className="rounded-xl border border-[#DAD9D4] bg-[#F2F2F2] px-3 min-h-[38px] text-xs font-bold text-[#131313]"
            >
              {showUpcomingDays ? 'Mostrando hoy + próximos' : 'Solo citas de hoy'}
            </button>
          </div>

          {barberAppointments.length === 0 ? (
            <div className="saas-card p-6 text-center space-y-2">
              <p className="text-sm font-extrabold text-[#131313]">
                Sin citas activas para mostrar
              </p>
              <p className="text-xs text-[#9D9C98]">
                Comparte tu enlace directo en "Mi Perfil" para que tus clientes reserven contigo.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {barberAppointments.map((apt) => {
                const client = state.clients.find((c) => c.id === apt.clientId);
                const stamps = client?.loyaltyStamps ?? 0;
                const freeReady = Boolean(client?.free21stReady || stamps >= 20);

                return (
                  <article key={apt.id} className="saas-card p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        {client?.avatarUrl && (
                          <img
                            src={client.avatarUrl}
                            alt={apt.clientName}
                            className="h-11 w-11 rounded-2xl object-cover border border-[#DAD9D4] shrink-0"
                          />
                        )}
                        <div>
                          <p className="text-sm font-extrabold text-[#131313]">{apt.clientName}</p>
                          <p className="text-xs font-bold text-[#131313]/85 whitespace-nowrap">
                            {apt.serviceName}
                          </p>
                          <p className="text-xs text-[#9D9C98] flex items-center gap-1 mt-0.5">
                            <Clock className="h-3.5 w-3.5" />
                            <span>
                              {formatReadableDate(apt.date)} · {apt.time}
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="text-right space-y-1">
                        <span
                          className={`inline-block rounded-full px-2.5 py-1 text-[11px] font-extrabold ${
                            apt.status === 'completado'
                              ? 'bg-[#22A66F]/15 text-[#15803D]'
                              : apt.status === 'en_servicio'
                                ? 'bg-[#E63D3A]/15 text-[#E63D3A]'
                                : 'bg-[#F2F2F2] text-[#131313]'
                          }`}
                        >
                          {STATUS_LABEL[apt.status]}
                        </span>
                        <p className="text-xs font-extrabold text-[#131313]">
                          {apt.coverageType === 'membresia'
                            ? 'Incluido en membresía'
                            : formatCurrency(apt.price, state.config.currencySymbol)}
                        </p>
                      </div>
                    </div>

                    {/* One-tap status + loyalty controls */}
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-[#DAD9D4]/60">
                      {apt.status === 'reservado' && (
                        <button
                          type="button"
                          onClick={() => handleAdvanceStatus(apt.id, 'confirmado', apt.clientName)}
                          className="flex-1 min-w-[120px] rounded-xl bg-[#131313] text-white px-3 min-h-[42px] text-xs font-bold"
                        >
                          Confirmar cita
                        </button>
                      )}
                      {(apt.status === 'confirmado' || apt.status === 'llegada_registrada') && (
                        <button
                          type="button"
                          onClick={() => handleAdvanceStatus(apt.id, 'en_servicio', apt.clientName)}
                          className="flex-1 min-w-[120px] rounded-xl bg-[#E63D3A] text-white px-3 min-h-[42px] text-xs font-bold"
                        >
                          Pasar a silla
                        </button>
                      )}
                      {apt.status !== 'completado' && (
                        <button
                          type="button"
                          onClick={() => handleAdvanceStatus(apt.id, 'completado', apt.clientName)}
                          className="flex-1 min-w-[120px] rounded-xl bg-[#22A66F] text-white px-3 min-h-[42px] text-xs font-bold"
                        >
                          Marcar completado
                        </button>
                      )}

                      {client && !freeReady && (
                        <button
                          type="button"
                          onClick={() => handleValidateStamp(client.id, client.name)}
                          className="rounded-xl border border-[#131313] bg-white text-[#131313] px-3 min-h-[42px] text-xs font-extrabold inline-flex items-center gap-1.5 hover:bg-[#F2F2F2]"
                        >
                          <Award className="h-3.5 w-3.5 text-[#E63D3A]" />
                          <span>Sumar visita ({stamps}/20)</span>
                        </button>
                      )}

                      {client && freeReady && (
                        <button
                          type="button"
                          onClick={() => handleClaim21(client.id, client.name)}
                          className="rounded-xl bg-[#22A66F] text-white px-3 min-h-[42px] text-xs font-extrabold inline-flex items-center gap-1.5"
                        >
                          <Award className="h-3.5 w-3.5" />
                          <span>Canjear Corte #21 Gratis</span>
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* TAB 2: PAGOS PENDIENTES (Pago Móvil / Zelle / Binance) */}
      {tab === 'pagos' && (
        <section className="space-y-3">
          <div className="saas-card p-3.5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-[#131313]">
                Verificación de pagos locales
              </h2>
              <p className="text-xs text-[#9D9C98]">
                Confirma el Pago Móvil, Zelle o Binance Pay antes de liberar cortes mensuales
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAllStudioPayments((v) => !v)}
              className={`rounded-xl px-3 min-h-[38px] text-xs font-bold border ${
                showAllStudioPayments
                  ? 'bg-[#131313] text-white border-[#131313]'
                  : 'bg-[#F2F2F2] text-[#131313] border-[#DAD9D4]'
              }`}
            >
              {showAllStudioPayments ? 'Viendo todos los barberos' : `Solo de ${activeBarber.name}`}
            </button>
          </div>

          {pendingPaymentsList.length === 0 ? (
            <div className="saas-card p-6 text-center space-y-2">
              <CheckCircle2 className="h-8 w-8 text-[#22A66F] mx-auto" />
              <p className="text-sm font-extrabold text-[#131313]">
                No tienes comprobantes pendientes por revisar
              </p>
              <p className="text-xs text-[#9D9C98]">
                Cuando un cliente reporte un Pago Móvil, Zelle o Binance Pay aparecerá aquí.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {pendingPaymentsList.map((pay) => (
                <article
                  key={pay.id}
                  className="saas-card p-4 border-l-4 border-l-[#E63D3A] space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <span className="inline-block rounded-full bg-[#E63D3A]/15 text-[#E63D3A] px-2.5 py-0.5 text-[11px] font-extrabold">
                        Pendiente de verificar
                      </span>
                      <h3 className="text-base font-extrabold text-[#131313] mt-1">
                        {pay.clientName}
                      </h3>
                      <p className="text-xs font-semibold text-[#9D9C98]">
                        {pay.planName} · Barbero: {pay.barberName}
                      </p>
                    </div>
                    <p className="text-xl font-extrabold text-[#131313]">
                      {formatCurrency(pay.amount, state.config.currencySymbol)}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#F2F2F2] p-3 grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-[#9D9C98] font-bold block">Método</span>
                      <span className="font-extrabold text-[#131313]">{pay.paymentMethod}</span>
                    </div>
                    <div>
                      <span className="text-[#9D9C98] font-bold block">Referencia</span>
                      <span className="font-extrabold text-[#131313]">{pay.referenceCode}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleReviewPayment(pay.id, 'aprobado')}
                      className="flex-1 min-w-[140px] rounded-xl bg-[#22A66F] text-white px-4 min-h-[44px] text-xs font-extrabold inline-flex items-center justify-center gap-1.5"
                    >
                      <Check className="h-4 w-4" />
                      <span>Aprobar pago y activar</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReviewPayment(pay.id, 'rechazado')}
                      className="rounded-xl border border-[#DC5252] text-[#DC5252] bg-white px-4 min-h-[44px] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 hover:bg-[#DC5252]/10"
                    >
                      <XCircle className="h-4 w-4" />
                      <span>Rechazar</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          {processedPaymentsList.length > 0 && (
            <div className="saas-card p-4 space-y-2.5">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#9D9C98]">
                Historial reciente de verificaciones
              </h3>
              <div className="space-y-2">
                {processedPaymentsList.map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F2F2F2] px-3 py-2.5 text-xs"
                  >
                    <div>
                      <p className="font-extrabold text-[#131313]">
                        {p.clientName} · {p.planName}
                      </p>
                      <p className="text-[#9D9C98]">
                        {p.paymentMethod} · Ref {p.referenceCode}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                        p.status === 'aprobado'
                          ? 'bg-[#22A66F]/15 text-[#15803D]'
                          : 'bg-[#DC5252]/15 text-[#DC5252]'
                      }`}
                    >
                      {p.status === 'aprobado' ? 'Aprobado' : 'Rechazado'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* TAB 3: MI PERFIL (Link único, autogestión de horario, almuerzo, días libres y fotos reales) */}
      {tab === 'perfil' && (
        <section className="space-y-4">
          {/* Invite Code & Direct Link */}
          <div className="rounded-[18px] shadow-[0_6px_22px_rgba(19,19,19,0.12)] border border-[#131313] p-4 space-y-3 bg-[#131313] text-white">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#E63D3A]">
                  Mi enlace de cliente directo
                </p>
                <h2 className="text-base font-extrabold text-white mt-0.5">
                  Comparte tu código y enlace único
                </h2>
              </div>
              <span className="rounded-xl bg-white/15 text-white px-3 py-1.5 text-xs font-extrabold tracking-wider">
                {activeBarber.inviteCode ?? activeBarber.id}
              </span>
            </div>

            <div className="rounded-xl bg-white/10 p-3 text-xs break-all font-mono text-white">
              {inviteLink}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleCopyInviteLink}
                className="flex-1 min-w-[140px] rounded-xl bg-[#E63D3A] text-white px-4 min-h-[44px] text-xs font-extrabold inline-flex items-center justify-center gap-1.5"
              >
                <Copy className="h-4 w-4" />
                <span>Copiar enlace</span>
              </button>
              <a
                href={whatsappShareUrl}
                target="_blank"
                rel="noreferrer"
                className="flex-1 min-w-[160px] rounded-xl bg-[#22A66F] text-white px-4 min-h-[44px] text-xs font-extrabold inline-flex items-center justify-center gap-1.5"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Compartir por WhatsApp</span>
              </a>
            </div>
            <p className="text-[11px] text-[#DAD9D4] flex items-center gap-1.5">
              <Link2 className="h-3.5 w-3.5 shrink-0" />
              <span>
                Quien abra este enlace entra a la App del Cliente vinculado directamente contigo.
              </span>
            </p>
          </div>

          {/* Editable Barber Info + Work Hours + Lunch + Days */}
          <form onSubmit={handleSaveProfile} className="saas-card p-4 space-y-4">
            <h3 className="text-base font-extrabold text-[#131313]">
              Datos públicos y horarios de atención
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-[#9D9C98] block mb-1">Nombre público</label>
                <input
                  type="text"
                  value={profileForm.name}
                  onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
                  className="w-full rounded-xl border border-[#DAD9D4] bg-[#F2F2F2] px-3 min-h-[42px] text-sm font-semibold text-[#131313]"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-[#9D9C98] block mb-1">Especialidad</label>
                <input
                  type="text"
                  value={profileForm.specialty}
                  onChange={(e) => setProfileForm((p) => ({ ...p, specialty: e.target.value }))}
                  className="w-full rounded-xl border border-[#DAD9D4] bg-[#F2F2F2] px-3 min-h-[42px] text-sm font-semibold text-[#131313]"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-[#9D9C98] flex items-center gap-1 mb-1">
                <MapPin className="h-3.5 w-3.5 text-[#E63D3A]" />
                <span>Dirección / Local del barbero</span>
              </label>
              <input
                type="text"
                value={profileForm.address}
                onChange={(e) => setProfileForm((p) => ({ ...p, address: e.target.value }))}
                placeholder="Ej: Av. Principal de Las Mercedes, Local 4"
                className="w-full rounded-xl border border-[#DAD9D4] bg-[#F2F2F2] px-3 min-h-[42px] text-sm font-semibold text-[#131313]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#9D9C98] block mb-1">Biografía corta</label>
              <textarea
                rows={2}
                value={profileForm.bio}
                onChange={(e) => setProfileForm((p) => ({ ...p, bio: e.target.value }))}
                className="w-full rounded-xl border border-[#DAD9D4] bg-[#F2F2F2] p-3 text-sm font-medium text-[#131313]"
              />
            </div>

            {/* Working Days */}
            <div>
              <label className="text-xs font-bold text-[#9D9C98] block mb-2">Días laborales</label>
              <div className="flex flex-wrap gap-1.5">
                {WEEKDAYS.map((wd) => {
                  const active = profileForm.workingDays.includes(wd.day);
                  return (
                    <button
                      key={wd.day}
                      type="button"
                      onClick={() => handleToggleDay(wd.day)}
                      className={`rounded-xl px-3 min-h-[38px] text-xs font-extrabold border transition-all ${
                        active
                          ? 'bg-[#131313] text-white border-[#131313]'
                          : 'bg-[#F2F2F2] text-[#9D9C98] border-[#DAD9D4]'
                      }`}
                    >
                      {wd.short}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Shift & Lunch Break */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div>
                <label className="text-[11px] font-bold text-[#9D9C98] block mb-1">Inicio</label>
                <input
                  type="time"
                  value={profileForm.workStart}
                  onChange={(e) => setProfileForm((p) => ({ ...p, workStart: e.target.value }))}
                  className="w-full rounded-xl border border-[#DAD9D4] bg-[#F2F2F2] px-2.5 min-h-[42px] text-xs font-bold"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-[#9D9C98] block mb-1">Cierre</label>
                <input
                  type="time"
                  value={profileForm.workEnd}
                  onChange={(e) => setProfileForm((p) => ({ ...p, workEnd: e.target.value }))}
                  className="w-full rounded-xl border border-[#DAD9D4] bg-[#F2F2F2] px-2.5 min-h-[42px] text-xs font-bold"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-[#E63D3A] block mb-1">
                  Almuerzo desde
                </label>
                <input
                  type="time"
                  value={profileForm.lunchStart}
                  onChange={(e) => setProfileForm((p) => ({ ...p, lunchStart: e.target.value }))}
                  className="w-full rounded-xl border border-[#DAD9D4] bg-[#F2F2F2] px-2.5 min-h-[42px] text-xs font-bold"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-[#E63D3A] block mb-1">
                  Almuerzo hasta
                </label>
                <input
                  type="time"
                  value={profileForm.lunchEnd}
                  onChange={(e) => setProfileForm((p) => ({ ...p, lunchEnd: e.target.value }))}
                  className="w-full rounded-xl border border-[#DAD9D4] bg-[#F2F2F2] px-2.5 min-h-[42px] text-xs font-bold"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-[#131313] text-white min-h-[44px] text-sm font-extrabold hover:bg-[#E63D3A] transition-colors"
            >
              Guardar perfil y horario
            </button>
          </form>

          {/* Blocked Dates / Vacations */}
          <div className="saas-card p-4 space-y-3">
            <div>
              <h3 className="text-sm font-extrabold text-[#131313] flex items-center gap-1.5">
                <CalendarOff className="h-4 w-4 text-[#E63D3A]" />
                <span>Días libres o feriados bloqueados</span>
              </h3>
              <p className="text-xs text-[#9D9C98]">
                Las fechas agregadas quedan bloqueadas automáticamente en la agenda del cliente
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <input
                type="date"
                min={today}
                value={blockDateInput}
                onChange={(e) => setBlockDateInput(e.target.value)}
                className="flex-1 min-w-[160px] rounded-xl border border-[#DAD9D4] bg-[#F2F2F2] px-3 min-h-[42px] text-sm font-semibold"
              />
              <button
                type="button"
                onClick={handleAddBlockedDate}
                className="rounded-xl bg-[#E63D3A] text-white px-4 min-h-[42px] text-xs font-extrabold inline-flex items-center gap-1.5"
              >
                <Plus className="h-4 w-4" />
                <span>Bloquear fecha</span>
              </button>
            </div>

            {profileForm.blockedDates.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {profileForm.blockedDates.map((d) => (
                  <span
                    key={d}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#F2F2F2] border border-[#DAD9D4] px-3 py-1 text-xs font-bold text-[#131313]"
                  >
                    <span>{formatReadableDate(d)}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveBlockedDate(d)}
                      aria-label={`Quitar fecha bloqueada ${d}`}
                      className="text-[#E63D3A] hover:text-[#131313]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Real Cut Photos Upload & Gallery */}
          <div className="saas-card p-4 space-y-3">
            <div>
              <h3 className="text-sm font-extrabold text-[#131313] flex items-center gap-1.5">
                <Camera className="h-4 w-4 text-[#E63D3A]" />
                <span>Fotos reales de tus cortes</span>
              </h3>
              <p className="text-xs text-[#9D9C98]">
                Sube imágenes desde tu dispositivo o pega un enlace para mostrarlas en tu ficha
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={newPhotoTitle}
                onChange={(e) => setNewPhotoTitle(e.target.value)}
                placeholder="Título del corte (ej. Mid Fade a navaja)"
                className="rounded-xl border border-[#DAD9D4] bg-[#F2F2F2] px-3 min-h-[42px] text-xs font-semibold"
              />
              <label className="rounded-xl bg-[#131313] text-white px-4 min-h-[42px] text-xs font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer hover:bg-[#E63D3A] transition-colors">
                <Camera className="h-4 w-4" />
                <span>Subir foto desde dispositivo</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUploadPhoto}
                  className="hidden"
                />
              </label>
            </div>

            <div className="flex gap-2">
              <input
                type="url"
                value={newPhotoUrl}
                onChange={(e) => setNewPhotoUrl(e.target.value)}
                placeholder="O pega URL de imagen (https://...)"
                className="flex-1 rounded-xl border border-[#DAD9D4] bg-[#F2F2F2] px-3 min-h-[40px] text-xs font-semibold"
              />
              <button
                type="button"
                onClick={handleAddPhotoUrl}
                className="rounded-xl border border-[#131313] px-3 min-h-[40px] text-xs font-bold text-[#131313]"
              >
                Agregar URL
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {(activeBarber.workGallery ?? []).map((item, idx) => (
                <div
                  key={`${item.title}-${idx}`}
                  className="rounded-2xl border border-[#DAD9D4] bg-[#F2F2F2] overflow-hidden"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="h-28 w-full object-cover"
                  />
                  <div className="p-2 flex items-center justify-between gap-1">
                    <span className="text-[11px] font-bold text-[#131313] leading-tight">
                      {item.title}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveGalleryPhoto(idx)}
                      aria-label={`Eliminar foto ${item.title}`}
                      className="text-[#9D9C98] hover:text-[#E63D3A] shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* TAB 4: MI PLAN (Suscripción Barber App para el barbero) */}
      {tab === 'plan' && (
        <section className="space-y-4">
          <div className="saas-card p-4 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#F2F2F2] px-2.5 py-0.5 text-[11px] font-extrabold text-[#131313]">
                  <Crown className="h-3.5 w-3.5 text-[#E63D3A]" />
                  <span>Suscripción Barber App · Sistemas Simples VE</span>
                </span>
                <h2 className="text-lg font-extrabold text-[#131313] mt-1">
                  {activeBarber.saasStatus === 'prueba_gratis'
                    ? `Prueba gratis · ${activeBarber.saasTrialDaysLeft ?? 14} días restantes`
                    : activeBarber.saasStatus === 'vencida'
                      ? 'Suscripción vencida (bloqueo suave)'
                      : `Plan ${activeBarber.saasPlanName} activo`}
                </h2>
                <p className="text-xs text-[#9D9C98]">
                  {activeBarber.saasNextBillingDate
                    ? `Próximo corte de ciclo: ${formatReadableDate(activeBarber.saasNextBillingDate)}`
                    : 'Mantén tu cuenta al día para recibir reservas ilimitadas.'}
                </p>
              </div>

              <button
                type="button"
                onClick={() => toggleBarberSaasExpired(activeBarber.id)}
                className={`rounded-xl px-3.5 min-h-[40px] text-xs font-extrabold border ${
                  activeBarber.saasStatus === 'vencida'
                    ? 'bg-[#22A66F] text-white border-[#22A66F]'
                    : 'bg-white text-[#E63D3A] border-[#E63D3A]/40 hover:bg-[#E63D3A]/10'
                }`}
              >
                {activeBarber.saasStatus === 'vencida'
                  ? 'Restaurar estado activo'
                  : 'Simular vencimiento'}
              </button>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-[#DAD9D4]/70">
              <label className="text-xs font-bold text-[#9D9C98] block">
                Método para renovar tu licencia Barber App
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {['Pago Móvil', 'Zelle', 'Binance Pay', 'Tarjeta USD'].map((method) => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setSaasPayMethod(method)}
                    className={`rounded-xl px-3 min-h-[38px] text-xs font-bold border ${
                      saasPayMethod === method
                        ? 'bg-[#131313] text-white border-[#131313]'
                        : 'bg-[#F2F2F2] text-[#131313] border-[#DAD9D4]'
                    }`}
                  >
                    {method}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 3 Economic SaaS Plans */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {SAAS_PLANS.map((sp) => {
              const isCurrent =
                activeBarber.saasStatus === 'activa' && activeBarber.saasPlanName === sp.name;
              const isRecommended = sp.name === 'Barbero Pro';
              return (
                <div
                  key={sp.name}
                  className={`saas-card p-4 flex flex-col justify-between gap-4 border-2 ${
                    isRecommended ? 'border-[#E63D3A]' : 'border-transparent'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-[#9D9C98]">
                        {sp.badge}
                      </span>
                      {isCurrent && (
                        <span className="rounded-full bg-[#22A66F]/15 text-[#15803D] px-2 py-0.5 text-[11px] font-extrabold">
                          Actual
                        </span>
                      )}
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold text-[#131313]">{sp.name}</h3>
                      <p className="text-2xl font-extrabold text-[#131313] mt-1">
                        {formatCurrency(sp.monthlyFee, state.config.currencySymbol)}
                        <span className="text-xs font-semibold text-[#9D9C98]">/mes</span>
                      </p>
                    </div>
                    <ul className="space-y-1.5 text-xs text-[#131313]/85">
                      {sp.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-1.5">
                          <Check className="h-3.5 w-3.5 text-[#22A66F] shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => handlePaySaas(sp.name, sp.monthlyFee)}
                    className={`w-full rounded-xl min-h-[42px] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 ${
                      isRecommended
                        ? 'bg-[#E63D3A] text-white hover:bg-[#cf3330]'
                        : 'bg-[#131313] text-white hover:bg-[#E63D3A]'
                    }`}
                  >
                    <CreditCard className="h-3.5 w-3.5" />
                    <span>{isCurrent ? 'Renovar 30 días' : `Activar ${sp.name}`}</span>
                  </button>
                </div>
              );
            })}
          </div>

          {/* Payment history to Sistemas Simples VE */}
          <div className="saas-card p-4 space-y-2.5">
            <h3 className="text-sm font-extrabold text-[#131313]">
              Historial de pagos a Sistemas Simples VE
            </h3>
            {(activeBarber.saasPaymentHistory ?? []).length === 0 ? (
              <p className="text-xs text-[#9D9C98]">
                Aún no registras facturas pagadas porque estás en período de prueba gratis.
              </p>
            ) : (
              <div className="space-y-2">
                {(activeBarber.saasPaymentHistory ?? []).map((rec) => (
                  <div
                    key={rec.id}
                    className="flex items-center justify-between gap-2 rounded-xl bg-[#F2F2F2] px-3 py-2.5 text-xs"
                  >
                    <div>
                      <p className="font-extrabold text-[#131313]">
                        Plan {rec.planName} ({rec.method})
                      </p>
                      <p className="text-[#9D9C98]">{formatReadableDate(rec.date)}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-extrabold text-[#131313]">
                        {formatCurrency(rec.amount, state.config.currencySymbol)}
                      </p>
                      <span className="text-[11px] font-bold text-[#22A66F]">Pagado</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Modal: Register New Self-Service Barber */}
      <Modal
        open={registerModalOpen}
        onClose={() => setRegisterModalOpen(false)}
        title="Registrar nuevo barbero"
        subtitle="Incluye 14 días de prueba gratis, enlace único y agenda independiente"
      >
        <form onSubmit={handleRegisterNewBarber} className="space-y-3">
          <div>
            <label className="text-xs font-bold text-[#9D9C98] block mb-1">Nombre completo</label>
            <input
              type="text"
              required
              value={newBarberForm.name}
              onChange={(e) => setNewBarberForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="Ej: Mateo Vargas"
              className="w-full rounded-xl border border-[#DAD9D4] bg-[#F2F2F2] px-3 min-h-[42px] text-sm font-semibold"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="text-xs font-bold text-[#9D9C98] block mb-1">Rol</label>
              <input
                type="text"
                value={newBarberForm.role}
                onChange={(e) => setNewBarberForm((f) => ({ ...f, role: e.target.value }))}
                className="w-full rounded-xl border border-[#DAD9D4] bg-[#F2F2F2] px-3 min-h-[42px] text-xs font-semibold"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#9D9C98] block mb-1">Especialidad</label>
              <input
                type="text"
                value={newBarberForm.specialty}
                onChange={(e) => setNewBarberForm((f) => ({ ...f, specialty: e.target.value }))}
                className="w-full rounded-xl border border-[#DAD9D4] bg-[#F2F2F2] px-3 min-h-[42px] text-xs font-semibold"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-[#9D9C98] block mb-1">
              Dirección del local
            </label>
            <input
              type="text"
              value={newBarberForm.address}
              onChange={(e) => setNewBarberForm((f) => ({ ...f, address: e.target.value }))}
              placeholder="Ej: CC Sambil, Nivel Feria, Local 12"
              className="w-full rounded-xl border border-[#DAD9D4] bg-[#F2F2F2] px-3 min-h-[42px] text-xs font-semibold"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div>
              <label className="text-[11px] font-bold text-[#9D9C98] block mb-1">Inicio</label>
              <input
                type="time"
                value={newBarberForm.workStart}
                onChange={(e) => setNewBarberForm((f) => ({ ...f, workStart: e.target.value }))}
                className="w-full rounded-xl border border-[#DAD9D4] bg-[#F2F2F2] px-2 min-h-[40px] text-xs font-bold"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-[#9D9C98] block mb-1">Cierre</label>
              <input
                type="time"
                value={newBarberForm.workEnd}
                onChange={(e) => setNewBarberForm((f) => ({ ...f, workEnd: e.target.value }))}
                className="w-full rounded-xl border border-[#DAD9D4] bg-[#F2F2F2] px-2 min-h-[40px] text-xs font-bold"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-[#E63D3A] block mb-1">Almuerzo</label>
              <input
                type="time"
                value={newBarberForm.lunchStart}
                onChange={(e) => setNewBarberForm((f) => ({ ...f, lunchStart: e.target.value }))}
                className="w-full rounded-xl border border-[#DAD9D4] bg-[#F2F2F2] px-2 min-h-[40px] text-xs font-bold"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-[#E63D3A] block mb-1">Regreso</label>
              <input
                type="time"
                value={newBarberForm.lunchEnd}
                onChange={(e) => setNewBarberForm((f) => ({ ...f, lunchEnd: e.target.value }))}
                className="w-full rounded-xl border border-[#DAD9D4] bg-[#F2F2F2] px-2 min-h-[40px] text-xs font-bold"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setRegisterModalOpen(false)}
              className="rounded-xl px-4 min-h-[42px] text-xs font-bold text-[#9D9C98]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#E63D3A] text-white px-5 min-h-[42px] text-xs font-extrabold"
            >
              Crear perfil (14 días gratis)
            </button>
          </div>
        </form>
      </Modal>

      <QuickGuideModal
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        initialRole="barbero"
      />
    </div>
  );
};
