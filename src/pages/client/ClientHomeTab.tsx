import React from 'react';
import {
  Award,
  Bell,
  CalendarPlus,
  ChevronRight,
  Clock,
  Crown,
  MapPin,
  QrCode,
  Sparkles,
  Ticket,
} from 'lucide-react';
import { useBarberStore } from '../../store/BarberStoreContext';
import { StatusBadge } from '../../components/StatusBadge';
import { addDaysISO, formatReadableDate, getDayChipInfo, getTodayISO } from '../../utils/dateUtils';
import { formatCurrency, getLoyaltyTier } from '../../utils/financeUtils';
import type { ClientTabId } from '../../layouts/ClientLayout';

interface ClientHomeTabProps {
  onNavigateTab: (
    tab: ClientTabId,
    options?: { catalogSubTab?: 'servicios' | 'suscripciones' | 'bonos' }
  ) => void;
  onOpenQrModal: () => void;
}

export const ClientHomeTab: React.FC<ClientHomeTabProps> = ({
  onNavigateTab,
  onOpenQrModal,
}) => {
  const { state, activeClient, markNotificationRead } = useBarberStore();

  const today = getTodayISO();
  const weekChips = Array.from({ length: 6 }, (_, i) => getDayChipInfo(addDaysISO(today, i)));

  const upcomingAppointment = state.appointments
    .filter(
      (a) =>
        a.clientId === activeClient.id &&
        a.status !== 'completado' &&
        a.status !== 'cancelado'
    )
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))[0];

  const clientNotifications = state.notifications.filter(
    (n) => n.clientId === activeClient.id && !n.read
  );

  const hasActiveSub =
    activeClient.subscription && activeClient.subscription.status === 'activa';
  const tierInfo = getLoyaltyTier(activeClient.points);

  const membershipProgress =
    hasActiveSub && activeClient.subscription
      ? Math.round(
          (activeClient.subscription.cutsRemaining /
            Math.max(1, activeClient.subscription.cutsIncluded)) *
            100
        )
      : 0;

  return (
    <div className="space-y-5 animate-fade-in">
      {/* 1. Cashea-style Top Pill Strip: Level | Location | QR */}
      <div className="flex items-center justify-between gap-1.5 py-0.5">
        <button
          type="button"
          onClick={() => onNavigateTab('club')}
          className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#20232D]/8 px-3 min-h-[40px] text-xs sm:text-sm font-bold text-[#20232D] shadow-xs shrink-0 hover:border-[#4655A5]"
        >
          <img
            src={activeClient.avatarUrl}
            alt={activeClient.name}
            className="h-5 w-5 sm:h-6 sm:w-6 rounded-full object-cover"
          />
          <span>Nivel {tierInfo.tier}</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('servicios', { catalogSubTab: 'servicios' })}
          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-white border border-[#20232D]/8 px-3 min-h-[40px] text-xs sm:text-sm font-semibold text-[#20232D]/80 shadow-xs min-w-0 hover:border-[#4655A5]"
        >
          <MapPin className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#4655A5] shrink-0" />
          <span className="truncate">Sede Principal</span>
        </button>

        <button
          type="button"
          onClick={onOpenQrModal}
          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#303D83] px-3.5 min-h-[40px] text-xs sm:text-sm font-bold text-white shadow-xs shrink-0 hover:bg-[#4655A5] transition-colors"
          aria-label="Mostrar mi código QR"
        >
          <QrCode className="h-4 w-4" />
          <span>QR</span>
        </button>
      </div>

      {/* 2. Section Heading + Action Link (Cashea "Tus líneas" | "Simula tu compra") */}
      <div className="flex items-baseline justify-between gap-2 px-0.5">
        <h1 className="text-2xl font-extrabold tracking-tight text-[#20232D]">
          Hola, {activeClient.name.split(' ')[0]}
        </h1>
        <button
          type="button"
          onClick={() => onNavigateTab('perfil')}
          className="text-sm font-bold text-[#303D83] underline underline-offset-4 hover:text-[#4655A5]"
        >
          Ver mi historial
        </button>
      </div>

      {/* 3. Soft Lavender Info Banner (Cashea style) */}
      <div className="rounded-[20px] bg-[#E8EBFA] border border-[#4655A5]/15 p-3.5 sm:p-4 flex items-center gap-3.5">
        <img
          src={state.config.heroImageUrl}
          alt={state.config.name}
          className="h-14 w-16 rounded-2xl object-cover shrink-0 shadow-xs"
        />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-[#20232D]/80 leading-snug">
            {hasActiveSub
              ? `Tienes ${activeClient.subscription?.cutsRemaining} ${state.config.unitLabelPlural} disponibles este mes.`
              : 'Activa tu membresía Club 29 € y obtén 2 servicios mensuales.'}
          </p>
          <button
            type="button"
            onClick={() =>
              onNavigateTab('servicios', { catalogSubTab: 'suscripciones' })
            }
            className="mt-0.5 text-sm font-extrabold text-[#303D83] hover:underline text-left"
          >
            {hasActiveSub ? '¿Cómo usar tus beneficios?' : 'Ver beneficios del Club →'}
          </button>
        </div>
      </div>

      {/* Unread Recovery / Admin Notifications */}
      {clientNotifications.length > 0 && (
        <section className="space-y-2.5">
          {clientNotifications.slice(0, 2).map((n) => (
            <div
              key={n.id}
              className="rounded-[20px] border border-[#4655A5]/25 bg-white p-4 shadow-xs flex items-start justify-between gap-3"
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#4655A5] text-white">
                  <Bell className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-extrabold text-[#303D83]">{n.title}</p>
                  <p className="mt-1 text-sm text-[#20232D]/80 leading-relaxed">{n.message}</p>
                  {n.offerCode && (
                    <span className="mt-2 inline-block rounded-xl bg-[#E8EBFA] px-3 py-1 font-mono text-xs font-extrabold text-[#303D83]">
                      Código: {n.offerCode}
                    </span>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => markNotificationRead(n.id)}
                className="rounded-xl px-3 py-1.5 text-xs font-bold text-[#303D83] bg-[#F5F6FA] hover:bg-[#E8EBFA] shrink-0"
              >
                Listo
              </button>
            </div>
          ))}
        </section>
      )}

      {/* 4. Side-by-Side Metric Cards with Bottom Progress Bar (Cashea Principal / Cotidiana style) */}
      <section className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() =>
            onNavigateTab('servicios', { catalogSubTab: 'suscripciones' })
          }
          className="saas-card saas-card-interactive p-4 text-left flex flex-col justify-between gap-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-[#20232D]">Membresía</span>
            <ChevronRight className="h-4 w-4 text-[#20232D]/50" />
          </div>

          <div>
            {hasActiveSub && activeClient.subscription ? (
              <div className="flex items-baseline gap-1.5 flex-wrap">
                <span className="text-2xl font-extrabold text-[#20232D]">
                  {activeClient.subscription.cutsRemaining}
                </span>
                <span className="text-xs font-semibold text-[#20232D]/60">
                  de {activeClient.subscription.cutsIncluded} {state.config.unitLabelPlural}
                </span>
              </div>
            ) : (
              <div className="flex items-baseline gap-1.5 flex-wrap">
                <span className="text-xl font-extrabold text-[#303D83]">29 €</span>
                <span className="text-xs font-semibold text-[#20232D]/60">/mes Club</span>
              </div>
            )}
          </div>

          <div className="h-2 w-full rounded-full bg-[#F5F6FA] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#4655A5] transition-all"
              style={{ width: `${hasActiveSub ? Math.max(18, membershipProgress) : 25}%` }}
            />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('club')}
          className="saas-card saas-card-interactive p-4 text-left flex flex-col justify-between gap-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-[#20232D]">Puntos Club</span>
            <ChevronRight className="h-4 w-4 text-[#20232D]/50" />
          </div>

          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="text-2xl font-extrabold text-[#20232D]">
              {activeClient.points}
            </span>
            <span className="text-xs font-semibold text-[#20232D]/60">
              de {tierInfo.nextThreshold} pts
            </span>
          </div>

          <div className="h-2 w-full rounded-full bg-[#F5F6FA] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#22A66F] transition-all"
              style={{ width: `${Math.max(15, tierInfo.progressPercent)}%` }}
            />
          </div>
        </button>
      </section>

      {/* 5. Cashea-style "Tu próxima cita" Card with Horizontal 6-Day Strip */}
      <section className="space-y-3">
        <h2 className="text-xl font-extrabold text-[#20232D] px-0.5">Tu próxima cita</h2>

        <div className="saas-card p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              {upcomingAppointment ? (
                <>
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-base font-extrabold text-[#20232D] truncate">
                      {upcomingAppointment.serviceName}
                    </p>
                    <StatusBadge status={upcomingAppointment.status} compact />
                  </div>
                  <p className="mt-1 text-sm text-[#20232D]/70">
                    {formatReadableDate(upcomingAppointment.date)} · {upcomingAppointment.time} ·{' '}
                    {upcomingAppointment.professionalName}
                  </p>
                </>
              ) : (
                <>
                  <p className="text-base font-bold text-[#20232D]">
                    Sin turno agendado aún
                  </p>
                  <p className="mt-0.5 text-sm text-[#20232D]/65">
                    Elige tu día favorito esta semana
                  </p>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => onNavigateTab('citas')}
              className="shrink-0 rounded-2xl bg-[#20232D] hover:bg-[#303D83] px-5 min-h-[44px] text-sm font-bold text-white shadow-xs transition-colors"
            >
              {upcomingAppointment ? 'Gestionar' : 'Reservar'}
            </button>
          </div>

          {/* 6-Day Horizontal Pill Strip inside the card */}
          <div className="grid grid-cols-6 gap-1.5 pt-2 border-t border-[#20232D]/6">
            {weekChips.map((chip, idx) => {
              const hasBookingThatDay =
                upcomingAppointment?.date === chip.iso || idx === 0;
              return (
                <button
                  key={chip.iso}
                  type="button"
                  onClick={() => onNavigateTab('citas')}
                  className={`flex flex-col items-center justify-center rounded-2xl py-2.5 px-1 transition-all ${
                    hasBookingThatDay
                      ? 'bg-[#E8EBFA] text-[#303D83] font-extrabold'
                      : 'text-[#20232D]/65 hover:bg-[#F5F6FA]'
                  }`}
                >
                  <span className="text-base font-extrabold leading-none">
                    {chip.dayNumber}
                  </span>
                  <span className="mt-1 text-[11px] font-bold uppercase tracking-wide">
                    {chip.weekdayShort}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Cashea-style 4-Tile Quick Actions Grid */}
      <section className="grid grid-cols-4 gap-2.5">
        <button
          type="button"
          onClick={() => onNavigateTab('citas')}
          className="saas-card saas-card-interactive p-3 flex flex-col items-center justify-center gap-2 text-center min-h-[104px]"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E8EBFA] text-[#303D83]">
            <CalendarPlus className="h-5 w-5" />
          </span>
          <span className="text-xs font-bold text-[#20232D] leading-tight">
            Reservar cita
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('servicios', { catalogSubTab: 'suscripciones' })}
          className="saas-card saas-card-interactive p-3 flex flex-col items-center justify-center gap-2 text-center min-h-[104px]"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E8EBFA] text-[#4655A5]">
            <Crown className="h-5 w-5" />
          </span>
          <span className="text-xs font-bold text-[#20232D] leading-tight">
            Club 29 €
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('servicios', { catalogSubTab: 'bonos' })}
          className="saas-card saas-card-interactive p-3 flex flex-col items-center justify-center gap-2 text-center min-h-[104px]"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#22A66F]/14 text-[#177A50]">
            <Ticket className="h-5 w-5" />
          </span>
          <span className="text-xs font-bold text-[#20232D] leading-tight">
            Bonos prepago
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenQrModal}
          className="saas-card saas-card-interactive p-3 flex flex-col items-center justify-center gap-2 text-center min-h-[104px]"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F5F6FA] text-[#20232D]">
            <Award className="h-5 w-5 text-[#4655A5]" />
          </span>
          <span className="text-xs font-bold text-[#20232D] leading-tight">
            Check-in QR
          </span>
        </button>
      </section>

      {/* 7. Popular Services Preview */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-0.5">
          <h2 className="text-lg font-extrabold text-[#20232D]">Servicios destacados</h2>
          <button
            type="button"
            onClick={() => onNavigateTab('servicios', { catalogSubTab: 'servicios' })}
            className="text-sm font-bold text-[#4655A5] hover:underline"
          >
            Ver todos
          </button>
        </div>

        <div className="space-y-3">
          {state.services
            .filter((s) => s.active)
            .slice(0, 3)
            .map((srv) => (
              <div
                key={srv.id}
                className="saas-card p-3.5 flex items-center gap-3.5"
              >
                <img
                  src={srv.imageUrl}
                  alt={srv.name}
                  className="h-16 w-20 rounded-2xl object-cover shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm sm:text-base font-extrabold text-[#20232D] truncate">
                    {srv.name}
                  </p>
                  <p className="mt-0.5 text-xs sm:text-sm text-[#20232D]/65 flex items-center gap-2">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-[#4655A5]" />
                      {srv.durationMinutes} min
                    </span>
                    <span>·</span>
                    <span className="font-bold text-[#303D83]">
                      {formatCurrency(srv.price, state.config.currencySymbol)}
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateTab('citas')}
                  className="rounded-2xl bg-[#E8EBFA] px-4 min-h-[42px] text-xs sm:text-sm font-bold text-[#303D83] hover:bg-[#4655A5] hover:text-white transition-colors shrink-0"
                >
                  Agendar
                </button>
              </div>
            ))}
        </div>
      </section>

      <div className="flex items-center justify-center gap-2 text-xs font-medium text-[#20232D]/50 pb-1">
        <Sparkles className="h-4 w-4 text-[#4655A5]" />
        <span>Sincronizado en tiempo real con recepción y terminal</span>
      </div>
    </div>
  );
};
