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
    <div className="space-y-5 animate-fade-in">
      {/* 1. Clean Personal Greeting */}
      <div className="flex items-baseline justify-between gap-2 px-0.5">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#131313]">
            Hola, {activeClient.name.split(' ')[0]}
          </h1>
          <p className="text-xs sm:text-sm text-[#9D9C98] font-medium">
            Elige con quién quieres cortarte o afeitar hoy
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigateTab('perfil')}
          className="text-sm font-extrabold text-[#131313] underline decoration-[#E63D3A] decoration-2 underline-offset-4 hover:text-[#E63D3A] shrink-0"
        >
          Mi cuenta
        </button>
      </div>

      {/* 2. Barber Face Selector (Recipients-inspired circular avatars from reference) */}
      <section className="saas-card p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-[#131313]">Elige tu barbero</h2>
          {selectedBarber && (
            <span className="rounded-full bg-[#F2F2F2] border border-[#DAD9D4] px-2.5 py-0.5 text-xs font-bold text-[#131313]">
              Elegido: {selectedBarber.name.split(' ')[0]}
            </span>
          )}
        </div>

        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
          {availableBarbers.map((barber) => {
            const isSelected = selectedBarber?.id === barber.id;
            return (
              <button
                key={barber.id}
                type="button"
                onClick={() => selectPreferredBarber(activeClient.id, barber.id)}
                className="flex flex-col items-center gap-1.5 min-w-[74px] group shrink-0"
              >
                <div
                  className={`relative rounded-full p-0.5 transition-all ${
                    isSelected
                      ? 'ring-2 ring-[#E63D3A] bg-[#E63D3A]'
                      : 'ring-1 ring-[#DAD9D4] bg-white group-hover:ring-[#131313]'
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
                  className={`text-xs truncate max-w-[74px] ${
                    isSelected ? 'font-extrabold text-[#131313]' : 'font-semibold text-[#9D9C98]'
                  }`}
                >
                  {barber.name.split(' ')[0]}
                </span>
                <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-[#131313]/70 -mt-1">
                  <Star className="h-2.5 w-2.5 fill-[#E63D3A] text-[#E63D3A]" />
                  {barber.rating.toFixed(1)}
                </span>
              </button>
            );
          })}
        </div>

        {selectedBarber && (
          <div className="rounded-2xl bg-[#F2F2F2] px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
            <div className="min-w-0">
              <p className="font-extrabold text-[#131313] truncate">
                {selectedBarber.name} · {selectedBarber.role}
              </p>
              <p className="text-[#9D9C98] truncate">{selectedBarber.specialty}</p>
            </div>
            <span className="rounded-xl bg-white border border-[#DAD9D4] px-2.5 py-1 font-bold text-[#131313] shrink-0">
              {selectedBarber.workStart}–{selectedBarber.workEnd}
            </span>
          </div>
        )}
      </section>

      {/* 3. Main Dark Action Card (#131313) with ONLY "Reservar cita" action */}
      <section className="rounded-[22px] bg-[#131313] p-5 text-white shadow-md space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            {upcomingAppointment ? (
              <>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#9D9C98]">
                    Tu próxima cita
                  </span>
                  <StatusBadge status={upcomingAppointment.status} compact />
                </div>
                <p className="text-lg font-extrabold text-white truncate">
                  {upcomingAppointment.serviceName}
                </p>
                <p className="text-xs sm:text-sm text-[#DAD9D4]">
                  {formatReadableDate(upcomingAppointment.date)} · {upcomingAppointment.time} ·{' '}
                  {upcomingAppointment.professionalName}
                </p>
              </>
            ) : (
              <>
                <span className="text-xs font-bold uppercase tracking-wider text-[#9D9C98]">
                  Agenda abierta
                </span>
                <p className="text-lg font-extrabold text-white">
                  {selectedBarber
                    ? `Agenda tu turno con ${selectedBarber.name.split(' ')[0]}`
                    : 'Reserva tu próximo corte'}
                </p>
                <p className="text-xs sm:text-sm text-[#DAD9D4]">
                  Elige fecha cercana o programa una fecha lejana en calendario.
                </p>
              </>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() =>
            onNavigateTab('citas', { barberId: selectedBarber?.id })
          }
          className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#E63D3A] hover:bg-[#cf3330] px-5 min-h-[48px] text-sm sm:text-base font-extrabold text-white shadow-sm transition-colors"
        >
          <CalendarPlus className="h-5 w-5" />
          <span>Reservar cita</span>
        </button>
      </section>

      {/* Unread Barber Notifications */}
      {clientNotifications.length > 0 && (
        <section className="space-y-2.5">
          {clientNotifications.slice(0, 2).map((n) => (
            <div
              key={n.id}
              className="rounded-[20px] border border-[#E63D3A]/45 bg-white p-4 shadow-xs flex items-start justify-between gap-3"
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#131313] text-[#E63D3A]">
                  <Bell className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-extrabold text-[#131313]">{n.title}</p>
                  <p className="mt-1 text-sm text-[#131313]/75 leading-relaxed">{n.message}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => markNotificationRead(n.id)}
                className="rounded-xl px-3 py-1.5 text-xs font-extrabold text-white bg-[#131313] hover:bg-[#E63D3A] transition-colors shrink-0"
              >
                Ok
              </button>
            </div>
          ))}
        </section>
      )}

      {/* 4. Compact Two-Card Row (Stone & Coral from reference image) */}
      <section className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onNavigateTab('club')}
          className="rounded-[20px] bg-[#DAD9D4]/65 border border-[#DAD9D4] p-4 text-left flex flex-col justify-between gap-3 hover:border-[#131313] transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#131313]/75">
              Corte #21 Gratis
            </span>
            <Award className="h-4 w-4 text-[#E63D3A]" />
          </div>

          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-extrabold text-[#131313]">{stampsCount}</span>
              <span className="text-xs font-bold text-[#131313]/65">/ 20 visitas</span>
            </div>
            <p className="text-[11px] font-semibold text-[#131313]/70 mt-0.5">
              {activeClient.free21stReady
                ? '¡Listo para canjear!'
                : 'Validado por barbero'}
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
          className="rounded-[20px] bg-[#E63D3A] p-4 text-left text-white flex flex-col justify-between gap-3 hover:opacity-95 transition-opacity shadow-xs"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-white/85">
              Suscripción
            </span>
            <Scissors className="h-4 w-4 text-white" />
          </div>

          <div>
            {hasActiveSub && activeClient.subscription ? (
              <>
                <p className="text-xl font-extrabold text-white leading-tight">
                  {activeClient.subscription.cutsRemaining}/{activeClient.subscription.cutsIncluded} cortes
                </p>
                <p className="text-[11px] text-white/85 mt-0.5 truncate">
                  {activeClient.subscription.preferredBarberName
                    ? `Con ${activeClient.subscription.preferredBarberName.split(' ')[0]}`
                    : activeClient.subscription.planName}
                </p>
              </>
            ) : (
              <>
                <p className="text-xl font-extrabold text-white leading-tight">$15 / $25</p>
                <p className="text-[11px] text-white/85 mt-0.5">Opcional · Con tu barbero</p>
              </>
            )}
          </div>

          <span className="inline-block rounded-lg bg-[#131313]/25 px-2.5 py-1 text-[11px] font-bold text-white w-fit">
            {hasActiveSub ? 'Ver plan →' : 'Ver planes →'}
          </span>
        </button>
      </section>

      {/* 5. Featured Services featuring Cloud Mascot */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-0.5">
          <h2 className="text-lg font-extrabold text-[#131313]">Servicios destacados</h2>
          <button
            type="button"
            onClick={() => onNavigateTab('servicios', { catalogSubTab: 'servicios' })}
            className="text-sm font-extrabold text-[#131313] underline decoration-[#E63D3A] decoration-2 underline-offset-4"
          >
            Ver todos
          </button>
        </div>

        <div className="space-y-3">
          {state.services
            .filter((s) => s.active)
            .slice(0, 3)
            .map((srv) => (
              <div key={srv.id} className="saas-card p-3.5 flex items-center gap-3.5">
                <img
                  src={srv.imageUrl}
                  alt={srv.name}
                  className="h-16 w-20 rounded-2xl object-cover shrink-0 bg-[#F2F2F2]"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm sm:text-base font-extrabold text-[#131313] truncate">
                    {srv.name}
                  </p>
                  <p className="mt-0.5 text-xs sm:text-sm text-[#9D9C98] flex items-center gap-2">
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
                <button
                  type="button"
                  onClick={() =>
                    onNavigateTab('citas', {
                      serviceId: srv.id,
                      barberId: selectedBarber?.id,
                    })
                  }
                  className="rounded-2xl bg-[#131313] px-4 min-h-[42px] text-xs sm:text-sm font-extrabold text-white hover:bg-[#E63D3A] transition-colors shrink-0"
                >
                  Reservar
                </button>
              </div>
            ))}
        </div>
      </section>
    </div>
  );
};
