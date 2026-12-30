import React from 'react';
import {
  Award,
  Bell,
  CalendarPlus,
  Check,
  Clock,
  Scissors,
  Star,
} from 'lucide-react';
import { useBarberStore } from '../../store/BarberStoreContext';
import { StatusBadge } from '../../components/StatusBadge';
import { formatReadableDate } from '../../utils/dateUtils';
import { formatCurrency } from '../../utils/financeUtils';
import type { ClientTabId } from '../../layouts/ClientLayout';

interface ClientHomeTabProps {
  onNavigateTab: (
    tab: ClientTabId,
    options?: {
      catalogSubTab?: 'servicios' | 'suscripciones' | 'bonos';
      serviceId?: string;
      barberId?: string;
    }
  ) => void;
}

export const ClientHomeTab: React.FC<ClientHomeTabProps> = ({ onNavigateTab }) => {
  const { state, activeClient, selectPreferredBarber, markNotificationRead } = useBarberStore();

  const availableBarbers = state.professionals.filter((p) => p.available);
  const selectedBarber =
    availableBarbers.find((p) => p.id === activeClient.preferredBarberId) ?? availableBarbers[0];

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
  const stampsCount = Math.min(20, activeClient.loyaltyStamps ?? 0);
  const stampsPct = Math.round((stampsCount / 20) * 100);

  return (
    <div className="space-y-4 animate-fade-in">
      {/* 1. Personal Greeting INSIDE its own crisp card (no floating text!) */}
      <section className="saas-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#131313] leading-snug">
            Hola, {activeClient.name.split(' ')[0]}
          </h1>
          <p className="text-xs sm:text-sm text-[#9D9C98] font-medium leading-relaxed">
            Elige con quién quieres cortarte o afeitarte hoy
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigateTab('perfil')}
          className="rounded-xl bg-[#F2F2F2] border border-[#DAD9D4] px-3.5 py-2 text-xs sm:text-sm font-extrabold text-[#131313] hover:border-[#E63D3A] transition-colors shrink-0"
        >
          Mi cuenta
        </button>
      </section>

      {/* 2. Barber Face Selector Card (full readable names, zero ellipsis) */}
      <section className="saas-card p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm sm:text-base font-extrabold text-[#131313]">
            Elige tu barbero
          </h2>
          {selectedBarber && (
            <span className="rounded-full bg-[#F2F2F2] border border-[#DAD9D4] px-3 py-1 text-xs font-bold text-[#131313]">
              Elegido: {selectedBarber.name}
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {availableBarbers.map((barber) => {
            const isSelected = selectedBarber?.id === barber.id;
            return (
              <button
                key={barber.id}
                type="button"
                onClick={() => selectPreferredBarber(activeClient.id, barber.id)}
                className={`flex flex-col items-center justify-center gap-1.5 rounded-2xl border p-3 text-center transition-all ${
                  isSelected
                    ? 'border-[#E63D3A] bg-[#E63D3A]/6 shadow-xs'
                    : 'border-[#DAD9D4] bg-[#F2F2F2]/50 hover:border-[#131313]'
                }`}
              >
                <div
                  className={`relative rounded-full p-0.5 transition-all ${
                    isSelected ? 'ring-2 ring-[#E63D3A] bg-[#E63D3A]' : 'ring-1 ring-[#DAD9D4] bg-white'
                  }`}
                >
                  <img
                    src={barber.avatarUrl}
                    alt={barber.name}
                    className="h-14 w-14 rounded-full object-cover"
                  />
                  {isSelected && (
                    <span className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#131313] text-white border-2 border-white">
                      <Check className="h-3 w-3" />
                    </span>
                  )}
                </div>
                <span
                  className={`text-xs sm:text-sm leading-snug ${
                    isSelected ? 'font-extrabold text-[#131313]' : 'font-bold text-[#131313]/80'
                  }`}
                >
                  {barber.name.split(' ')[0]}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#9D9C98]">
                  <Star className="h-3 w-3 fill-[#E63D3A] text-[#E63D3A]" />
                  {barber.rating.toFixed(1)}
                </span>
              </button>
            );
          })}
        </div>

        {selectedBarber && (
          <div className="rounded-2xl bg-[#F2F2F2] border border-[#DAD9D4]/70 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <div className="space-y-0.5">
              <p className="font-extrabold text-[#131313] leading-snug">
                {selectedBarber.name} · {selectedBarber.role}
              </p>
              <p className="text-[#9D9C98] leading-snug">{selectedBarber.specialty}</p>
            </div>
            <span className="rounded-xl bg-white border border-[#DAD9D4] px-3 py-1.5 text-xs font-bold text-[#131313] shrink-0">
              {selectedBarber.workStart} – {selectedBarber.workEnd}
            </span>
          </div>
        )}
      </section>

      {/* 3. Main Dark Action Card (#131313) with ONLY "Reservar cita" action */}
      <section className="rounded-[22px] bg-[#131313] p-5 text-white shadow-md space-y-4">
        <div className="space-y-1.5">
          {upcomingAppointment ? (
            <>
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-xs font-bold uppercase tracking-wider text-[#9D9C98]">
                  Tu próxima cita
                </span>
                <StatusBadge status={upcomingAppointment.status} compact />
              </div>
              <p className="text-lg font-extrabold text-white leading-snug">
                {upcomingAppointment.serviceName}
              </p>
              <p className="text-xs sm:text-sm text-[#DAD9D4] leading-relaxed">
                {formatReadableDate(upcomingAppointment.date)} · {upcomingAppointment.time} ·{' '}
                {upcomingAppointment.professionalName}
              </p>
            </>
          ) : (
            <>
              <span className="text-xs font-bold uppercase tracking-wider text-[#9D9C98]">
                Agenda abierta
              </span>
              <p className="text-lg font-extrabold text-white leading-snug">
                {selectedBarber
                  ? `Agenda tu turno con ${selectedBarber.name}`
                  : 'Reserva tu próximo corte'}
              </p>
              <p className="text-xs sm:text-sm text-[#DAD9D4] leading-relaxed">
                Elige fecha cercana o programa una fecha lejana en calendario.
              </p>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => onNavigateTab('citas', { barberId: selectedBarber?.id })}
          className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#E63D3A] hover:bg-[#cf3330] px-5 min-h-[48px] text-sm sm:text-base font-extrabold text-white shadow-sm transition-colors"
        >
          <CalendarPlus className="h-5 w-5" />
          <span>Reservar cita</span>
        </button>
      </section>

      {/* Unread Barber Notifications (each inside its card) */}
      {clientNotifications.length > 0 && (
        <section className="space-y-3">
          {clientNotifications.slice(0, 2).map((n) => (
            <div
              key={n.id}
              className="rounded-[20px] border border-[#E63D3A]/45 bg-white p-4 sm:p-5 shadow-xs flex items-start justify-between gap-3"
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#131313] text-[#E63D3A]">
                  <Bell className="h-5 w-5" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-extrabold text-[#131313] leading-snug">{n.title}</p>
                  <p className="text-sm text-[#131313]/75 leading-relaxed">{n.message}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => markNotificationRead(n.id)}
                className="rounded-xl px-3.5 py-2 text-xs font-extrabold text-white bg-[#131313] hover:bg-[#E63D3A] transition-colors shrink-0"
              >
                Ok
              </button>
            </div>
          ))}
        </section>
      )}

      {/* 4. Two Status Cards wrapped cleanly */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <button
          type="button"
          onClick={() => onNavigateTab('club')}
          className="rounded-[20px] bg-[#DAD9D4]/75 border border-[#DAD9D4] p-4 sm:p-5 text-left flex flex-col justify-between gap-3 hover:border-[#131313] transition-colors"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#131313]/80">
              Corte #21 Gratis
            </span>
            <Award className="h-4 w-4 text-[#E63D3A] shrink-0" />
          </div>

          <div className="space-y-0.5">
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-extrabold text-[#131313]">{stampsCount}</span>
              <span className="text-xs sm:text-sm font-bold text-[#131313]/70">/ 20 visitas</span>
            </div>
            <p className="text-xs font-semibold text-[#131313]/75 leading-snug">
              {activeClient.free21stReady
                ? '¡Listo para canjear con tu barbero!'
                : 'Validado por tu barbero al finalizar'}
            </p>
          </div>

          <div className="h-2 w-full rounded-full bg-white overflow-hidden">
            <div
              className="h-full rounded-full bg-[#131313] transition-all"
              style={{ width: `${Math.max(10, stampsPct)}%` }}
            />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('servicios', { catalogSubTab: 'suscripciones' })}
          className="rounded-[20px] bg-[#E63D3A] p-4 sm:p-5 text-left text-white flex flex-col justify-between gap-3 hover:opacity-95 transition-opacity shadow-xs"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-white/90">
              Suscripción opcional
            </span>
            <Scissors className="h-4 w-4 text-white shrink-0" />
          </div>

          <div className="space-y-0.5">
            {hasActiveSub && activeClient.subscription ? (
              <>
                <p className="text-xl font-extrabold text-white leading-snug">
                  {activeClient.subscription.cutsRemaining} de {activeClient.subscription.cutsIncluded} cortes disponibles
                </p>
                <p className="text-xs text-white/90 leading-snug">
                  {activeClient.subscription.preferredBarberName
                    ? `Barbero afiliado: ${activeClient.subscription.preferredBarberName}`
                    : activeClient.subscription.planName}
                </p>
              </>
            ) : (
              <>
                <p className="text-xl font-extrabold text-white leading-snug">
                  $15 Mensual · $25 VIP
                </p>
                <p className="text-xs text-white/90 leading-snug">
                  Directo al barbero que elijas
                </p>
              </>
            )}
          </div>

          <span className="inline-block rounded-xl bg-[#131313]/30 px-3 py-1.5 text-xs font-bold text-white w-fit">
            {hasActiveSub ? 'Ver mi plan →' : 'Ver planes →'}
          </span>
        </button>
      </section>

      {/* 5. Featured Services INSIDE their own outer card (zero floating heading!) */}
      <section className="saas-card p-4 sm:p-5 space-y-3.5">
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#DAD9D4]/70">
          <h2 className="text-base sm:text-lg font-extrabold text-[#131313]">
            Servicios destacados
          </h2>
          <button
            type="button"
            onClick={() => onNavigateTab('servicios', { catalogSubTab: 'servicios' })}
            className="rounded-xl bg-[#F2F2F2] border border-[#DAD9D4] px-3 py-1.5 text-xs sm:text-sm font-extrabold text-[#131313] hover:border-[#E63D3A] transition-colors shrink-0"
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
                className="rounded-2xl bg-[#F2F2F2] border border-[#DAD9D4]/75 p-3.5 space-y-3"
              >
                <div className="flex items-center gap-3.5">
                  <img
                    src={srv.imageUrl}
                    alt={srv.name}
                    className="h-20 w-24 rounded-2xl object-cover shrink-0 bg-white border border-[#DAD9D4]/60"
                  />
                  <div className="flex-1 space-y-1">
                    <p className="text-sm sm:text-base font-extrabold text-[#131313] leading-snug">
                      {srv.name}
                    </p>
                    <p className="text-xs sm:text-sm text-[#9D9C98] flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-[#E63D3A]" />
                        {srv.durationMinutes} min
                      </span>
                      <span>·</span>
                      <span className="font-extrabold text-[#131313]">
                        {formatCurrency(srv.price, state.config.currencySymbol)}
                      </span>
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onNavigateTab('citas', {
                      serviceId: srv.id,
                      barberId: selectedBarber?.id,
                    })
                  }
                  className="w-full rounded-xl bg-[#131313] px-4 min-h-[42px] text-xs sm:text-sm font-extrabold text-white hover:bg-[#E63D3A] transition-colors"
                >
                  Reservar este servicio
                </button>
              </div>
            ))}
        </div>
      </section>
    </div>
  );
};
