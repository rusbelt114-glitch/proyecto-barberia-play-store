import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  Check,
  ChevronRight,
  Clock,
  CreditCard,
  ShieldCheck,
  Sparkles,
  Star,
  UserCheck,
} from 'lucide-react';
import { useBarberStore } from '../store/BarberStoreContext';
import { useToast } from '../hooks/useToast';
import type { Client, PaymentCoverageType } from '../types/domain';
import {
  addDaysISO,
  formatReadableDate,
  generateTimeSlots,
  getDayChipInfo,
  getTodayISO,
} from '../utils/dateUtils';
import { formatCurrency } from '../utils/financeUtils';

interface BookingWizardProps {
  client: Client;
  source: 'cliente' | 'terminal';
  initialServiceId?: string;
  initialBarberId?: string;
  touchLarge?: boolean;
  onSuccess?: () => void;
}

export const BookingWizard: React.FC<BookingWizardProps> = ({
  client,
  source,
  initialServiceId,
  initialBarberId,
  touchLarge = false,
  onSuccess,
}) => {
  const { state, isSlotAvailable, bookAppointment } = useBarberStore();
  const { pushToast } = useToast();

  const activeServices = useMemo(
    () => state.services.filter((s) => s.active),
    [state.services]
  );
  const availablePros = useMemo(
    () => state.professionals.filter((p) => p.available),
    [state.professionals]
  );

  const [step, setStep] = useState<1 | 2 | 3 | 4>(initialServiceId ? 2 : 1);
  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    initialServiceId ?? activeServices[0]?.id ?? ''
  );
  const [selectedProId, setSelectedProId] = useState<string>(
    initialBarberId ?? client.preferredBarberId ?? availablePros[0]?.id ?? ''
  );
  const [selectedDate, setSelectedDate] = useState<string>(getTodayISO());
  const [showDistantCalendar, setShowDistantCalendar] = useState<boolean>(false);
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [coverageType, setCoverageType] = useState<PaymentCoverageType>('tienda');

  useEffect(() => {
    if (initialBarberId) setSelectedProId(initialBarberId);
  }, [initialBarberId]);

  const selectedService = activeServices.find((s) => s.id === selectedServiceId);
  const selectedPro = availablePros.find((p) => p.id === selectedProId);

  const upcomingDays = useMemo(() => {
    const today = getTodayISO();
    return Array.from({ length: 14 }, (_, idx) => getDayChipInfo(addDaysISO(today, idx)));
  }, []);

  const allSlots = useMemo(
    () =>
      generateTimeSlots(
        state.config.openHour,
        state.config.closeHour,
        state.config.slotIntervalMinutes
      ),
    [state.config.openHour, state.config.closeHour, state.config.slotIntervalMinutes]
  );

  const pendingMembershipBookings = useMemo(
    () =>
      state.appointments.filter(
        (a) =>
          a.clientId === client.id &&
          a.coverageType === 'membresia' &&
          a.status !== 'completado' &&
          a.status !== 'cancelado'
      ).length,
    [client.id, state.appointments]
  );

  const hasActiveMembership = Boolean(
    client.subscription && client.subscription.status === 'activa'
  );
  const membershipLockedToBarberId = client.subscription?.preferredBarberId;
  const isBarberMatchingMembership =
    !membershipLockedToBarberId || membershipLockedToBarberId === selectedProId;

  const membershipCreditsLeft =
    hasActiveMembership && client.subscription && isBarberMatchingMembership
      ? Math.max(0, client.subscription.cutsRemaining - pendingMembershipBookings)
      : 0;

  useEffect(() => {
    if (membershipCreditsLeft > 0) {
      setCoverageType('membresia');
    } else {
      setCoverageType('tienda');
    }
  }, [membershipCreditsLeft, selectedProId]);

  const handleConfirm = () => {
    if (!selectedService || !selectedPro || !selectedTime) return;
    const res = bookAppointment({
      clientId: client.id,
      serviceId: selectedService.id,
      professionalId: selectedPro.id,
      date: selectedDate,
      time: selectedTime,
      coverageType,
      source,
    });

    if (!res.ok) {
      pushToast({
        title: 'No se pudo completar la reserva',
        description: res.error,
        variant: 'error',
      });
      return;
    }

    pushToast({
      title: '¡Cita reservada con éxito!',
      description: `${selectedService.name} con ${selectedPro.name} · ${formatReadableDate(selectedDate)} ${selectedTime}`,
      variant: 'success',
    });
    setStep(1);
    setSelectedTime('');
    setShowDistantCalendar(false);
    onSuccess?.();
  };

  const stepsMeta = [
    { num: 1, label: 'Servicio' },
    { num: 2, label: 'Barbero' },
    { num: 3, label: 'Fecha' },
    { num: 4, label: 'Confirmar' },
  ] as const;

  return (
    <div className="space-y-4">
      {/* Stepper */}
      <div className="grid grid-cols-4 gap-1.5 rounded-2xl bg-[#F2F2F2] p-1.5 border border-[#DAD9D4]">
        {stepsMeta.map((item) => {
          const isCurrent = step === item.num;
          const isDone = step > item.num;
          return (
            <button
              key={item.num}
              type="button"
              disabled={item.num > step && !(item.num === 4 && selectedTime)}
              onClick={() => {
                if (item.num <= step) setStep(item.num);
              }}
              className={`flex items-center justify-center gap-1.5 rounded-xl px-2 min-h-[40px] text-xs sm:text-sm font-bold transition-all ${
                isCurrent
                  ? 'bg-[#E63D3A] text-white shadow-xs'
                  : isDone
                    ? 'bg-[#131313] text-white'
                    : 'text-[#9D9C98]'
              }`}
            >
              <span
                className={`flex h-5 w-5 items-center justify-center rounded-full text-xs font-extrabold ${
                  isCurrent
                    ? 'bg-white text-[#E63D3A]'
                    : isDone
                      ? 'bg-[#E63D3A] text-white'
                      : 'bg-[#DAD9D4] text-[#131313]'
                }`}
              >
                {isDone ? <Check className="h-3 w-3" /> : item.num}
              </span>
              <span className="hidden sm:inline">{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Step 1: Service */}
      {step === 1 && (
        <div className="space-y-3 animate-fade-in">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-extrabold text-[#131313]">1. Elige el servicio</h3>
            <span className="text-xs font-semibold text-[#9D9C98]">
              {activeServices.length} disponibles
            </span>
          </div>
          <div className="grid grid-cols-1 gap-3">
            {activeServices.map((srv) => {
              const selected = srv.id === selectedServiceId;
              return (
                <button
                  key={srv.id}
                  type="button"
                  onClick={() => {
                    setSelectedServiceId(srv.id);
                    setSelectedTime('');
                    setStep(2);
                  }}
                  className={`flex items-start gap-3.5 rounded-2xl border p-4 text-left transition-all ${
                    touchLarge ? 'min-h-[96px]' : ''
                  } ${
                    selected
                      ? 'border-[#E63D3A] bg-[#E63D3A]/6 shadow-sm'
                      : 'border-[#DAD9D4] bg-white hover:border-[#131313]'
                  }`}
                >
                  <img
                    src={srv.imageUrl}
                    alt={srv.name}
                    className="h-20 w-24 rounded-xl object-cover shrink-0 bg-[#F2F2F2]"
                  />
                  <div className="flex-1 space-y-1.5">
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <p className="text-sm sm:text-base font-extrabold text-[#131313] leading-snug">
                        {srv.name}
                      </p>
                      <span className="rounded-xl bg-[#131313] px-2.5 py-0.5 text-sm font-extrabold text-white shrink-0">
                        {formatCurrency(srv.price, state.config.currencySymbol)}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#9D9C98] leading-relaxed">
                      {srv.description}
                    </p>
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#131313]/70">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-[#E63D3A]" />
                        {srv.durationMinutes} min
                      </span>
                      <span>·</span>
                      <span>{srv.category}</span>
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 shrink-0 text-[#131313] mt-1" />
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Step 2: Barber */}
      {step === 2 && (
        <div className="space-y-3.5 animate-fade-in">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h3 className="text-base font-extrabold text-[#131313]">2. Elige tu barbero</h3>
            <button
              type="button"
              onClick={() => setStep(1)}
              className="text-xs sm:text-sm font-bold text-[#131313] underline decoration-[#E63D3A] decoration-2 underline-offset-4"
            >
              Cambiar servicio
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {availablePros.map((pro) => {
              const selected = pro.id === selectedProId;
              const isSubscribedBarber =
                hasActiveMembership && client.subscription?.preferredBarberId === pro.id;

              return (
                <button
                  key={pro.id}
                  type="button"
                  onClick={() => {
                    setSelectedProId(pro.id);
                    setSelectedTime('');
                    setStep(3);
                  }}
                  className={`flex items-center gap-3.5 rounded-2xl border p-4 text-left transition-all ${
                    touchLarge ? 'min-h-[92px]' : ''
                  } ${
                    selected
                      ? 'border-[#E63D3A] bg-[#E63D3A]/6 shadow-sm'
                      : 'border-[#DAD9D4] bg-white hover:border-[#131313]'
                  }`}
                >
                  <img
                    src={pro.avatarUrl}
                    alt={pro.name}
                    className="h-16 w-16 rounded-2xl object-cover shrink-0 border border-white shadow-xs"
                  />
                  <div className="flex-1 space-y-0.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <p className="text-sm sm:text-base font-extrabold text-[#131313] leading-snug">
                        {pro.name}
                      </p>
                      {isSubscribedBarber && (
                        <span className="rounded-md bg-[#E63D3A] px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                          Tu plan
                        </span>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm font-bold text-[#E63D3A] leading-snug">
                      {pro.role}
                    </p>
                    <p className="text-xs text-[#9D9C98] leading-snug">{pro.specialty}</p>
                    <div className="pt-0.5 inline-flex items-center gap-1 text-xs font-bold text-[#131313]">
                      <Star className="h-3.5 w-3.5 fill-[#E63D3A] text-[#E63D3A]" />
                      <span>{pro.rating.toFixed(1)}</span>
                      <span className="text-[#9D9C98] font-normal">({pro.reviewsCount})</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Step 3: Sleek Dark Date Strip + Distant Calendar Button + Slot Grid */}
      {step === 3 && (
        <div className="space-y-4 animate-fade-in">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h3 className="text-base font-extrabold text-[#131313]">3. Elige fecha y hora</h3>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setShowDistantCalendar((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold transition-colors ${
                  showDistantCalendar
                    ? 'bg-[#E63D3A] text-white'
                    : 'bg-[#131313] text-white hover:bg-[#E63D3A]'
                }`}
              >
                <Calendar className="h-3.5 w-3.5" />
                Calendario (fecha lejana)
              </button>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="text-xs sm:text-sm font-bold text-[#131313] underline decoration-[#E63D3A] decoration-2 underline-offset-4"
              >
                Cambiar barbero
              </button>
            </div>
          </div>

          {showDistantCalendar && (
            <div className="rounded-2xl bg-[#DAD9D4]/55 border border-[#DAD9D4] p-3.5 space-y-2 animate-fade-in">
              <label
                htmlFor="distant-date-picker"
                className="text-xs font-extrabold uppercase tracking-wider text-[#131313] block"
              >
                Selecciona cualquier fecha futura en el calendario
              </label>
              <input
                id="distant-date-picker"
                type="date"
                min={getTodayISO()}
                value={selectedDate}
                onChange={(e) => {
                  if (e.target.value) {
                    setSelectedDate(e.target.value);
                    setSelectedTime('');
                  }
                }}
                className="w-full rounded-xl border border-[#DAD9D4] bg-white px-3.5 py-2.5 text-sm font-extrabold text-[#131313] focus:border-[#E63D3A] focus:outline-none"
              />
            </div>
          )}

          <div className="rounded-[20px] bg-[#131313] p-4 text-white shadow-md space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-[#E63D3A]" />
                <span className="text-xs font-bold uppercase tracking-wider text-[#DAD9D4]">
                  {formatReadableDate(selectedDate)} ({selectedDate})
                </span>
              </div>
              {selectedPro && (
                <span className="rounded-full bg-white/12 px-3 py-1 text-xs font-bold text-white">
                  {selectedPro.name.split(' ')[0]}
                </span>
              )}
            </div>

            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
              {upcomingDays.map((day) => {
                const isSelected = day.iso === selectedDate;
                const isClosed = !state.config.workingDays.includes(day.dayOfWeek);
                return (
                  <button
                    key={day.iso}
                    type="button"
                    disabled={isClosed}
                    onClick={() => {
                      setSelectedDate(day.iso);
                      setSelectedTime('');
                    }}
                    className={`flex flex-col items-center justify-center rounded-2xl min-w-[64px] px-3 py-3 transition-all ${
                      isClosed
                        ? 'opacity-35 cursor-not-allowed bg-white/5'
                        : isSelected
                          ? 'bg-[#E63D3A] text-white shadow-md scale-[1.02]'
                          : 'bg-white/12 text-white hover:bg-white/20'
                    }`}
                  >
                    <span className="text-[11px] font-bold uppercase opacity-85">
                      {day.weekdayShort}
                    </span>
                    <span className="text-lg font-extrabold leading-tight mt-0.5">
                      {day.dayNumber}
                    </span>
                    <span className="text-[11px] opacity-80">{day.monthShort}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs sm:text-sm text-[#9D9C98]">
            <div className="flex items-center gap-3.5">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full bg-white border border-[#131313]/40" />
                Disponible
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full bg-[#E63D3A]" />
                Seleccionado
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full bg-[#DAD9D4]" />
                Ocupado
              </span>
            </div>
            {selectedService && (
              <span className="font-extrabold text-[#131313]">
                {selectedService.durationMinutes} min
              </span>
            )}
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
            {allSlots.map((slot) => {
              const duration = selectedService?.durationMinutes ?? 30;
              const check = isSlotAvailable(selectedProId, selectedDate, slot, duration, {
                clientId: client.id,
              });
              const isSelected = selectedTime === slot;

              return (
                <button
                  key={slot}
                  type="button"
                  disabled={!check.available}
                  title={check.reason}
                  onClick={() => setSelectedTime(slot)}
                  className={`rounded-2xl border px-2 min-h-[46px] text-sm font-extrabold transition-all ${
                    touchLarge ? 'min-h-[54px] text-base' : ''
                  } ${
                    !check.available
                      ? 'border-[#DAD9D4] bg-[#DAD9D4]/45 text-[#9D9C98] line-through cursor-not-allowed'
                      : isSelected
                        ? 'border-[#E63D3A] bg-[#E63D3A] text-white shadow-sm'
                        : 'border-[#DAD9D4] bg-white text-[#131313] hover:border-[#131313]'
                  }`}
                >
                  {slot}
                </button>
              );
            })}
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="button"
              disabled={!selectedTime}
              onClick={() => setStep(4)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-[#E63D3A] px-6 min-h-[48px] text-sm sm:text-base font-extrabold text-white shadow-sm transition-all hover:bg-[#cf3330] disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Continuar a confirmación
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}

      {/* Step 4: Confirmation */}
      {step === 4 && selectedService && selectedPro && (
        <div className="space-y-4 animate-fade-in">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-[#131313]">4. Confirmar reserva</h3>
            <button
              type="button"
              onClick={() => setStep(3)}
              className="text-xs sm:text-sm font-bold text-[#131313] underline decoration-[#E63D3A] decoration-2 underline-offset-4"
            >
              Cambiar horario
            </button>
          </div>

          <div className="rounded-2xl bg-[#131313] text-white p-4 space-y-3">
            <div className="flex items-center gap-3.5">
              <img
                src={selectedPro.avatarUrl}
                alt={selectedPro.name}
                className="h-14 w-14 rounded-2xl object-cover border border-[#E63D3A]/60"
              />
              <div className="flex-1 min-w-0">
                <p className="text-base font-extrabold text-white">{selectedService.name}</p>
                <p className="text-sm text-[#E63D3A] font-semibold">
                  Con {selectedPro.name} · {selectedService.durationMinutes} min
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2.5 border-t border-white/15 text-sm">
              <div>
                <span className="text-xs text-[#9D9C98] block">Fecha</span>
                <span className="font-extrabold text-white">
                  {formatReadableDate(selectedDate)} ({selectedDate})
                </span>
              </div>
              <div>
                <span className="text-xs text-[#9D9C98] block">Hora</span>
                <span className="font-extrabold text-[#E63D3A]">{selectedTime}</span>
              </div>
            </div>
          </div>

          {hasActiveMembership && !isBarberMatchingMembership && (
            <div className="rounded-2xl bg-[#E63D3A]/10 border border-[#E63D3A]/35 p-3.5 flex items-start gap-2.5 text-xs text-[#131313]">
              <AlertTriangle className="h-4 w-4 text-[#E63D3A] shrink-0 mt-0.5" />
              <span>
                Tu <strong>{client.subscription?.planName}</strong> está afiliada a{' '}
                <strong>{client.subscription?.preferredBarberName}</strong>. Al elegir a{' '}
                <strong>{selectedPro.name}</strong>, los beneficios de esa suscripción no aplican y
                la cita se cobra a tarifa normal.
              </span>
            </div>
          )}

          <div className="space-y-2.5">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#9D9C98]">
              Forma de pago
            </p>

            {membershipCreditsLeft > 0 && (
              <button
                type="button"
                onClick={() => setCoverageType('membresia')}
                className={`w-full flex items-center justify-between rounded-2xl border p-4 text-left transition-all ${
                  coverageType === 'membresia'
                    ? 'border-[#131313] bg-[#DAD9D4]/45'
                    : 'border-[#DAD9D4] bg-white hover:border-[#131313]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Sparkles className="h-5 w-5 text-[#E63D3A]" />
                  <div>
                    <p className="text-sm font-extrabold text-[#131313]">
                      Usar corte de {client.subscription?.planName}
                    </p>
                    <p className="text-xs text-[#9D9C98]">
                      Te quedan {membershipCreditsLeft} cortes con {selectedPro.name}
                    </p>
                  </div>
                </div>
                <span className="rounded-xl bg-[#22A66F]/15 px-2.5 py-1 text-xs font-extrabold text-[#15803D]">
                  Incluido
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setCoverageType('tienda')}
              className={`w-full flex items-center justify-between rounded-2xl border p-4 text-left transition-all ${
                coverageType === 'tienda'
                  ? 'border-[#131313] bg-[#DAD9D4]/45'
                  : 'border-[#DAD9D4] bg-white hover:border-[#131313]'
              }`}
            >
              <div className="flex items-center gap-3">
                <CreditCard className="h-5 w-5 text-[#131313]" />
                <div>
                  <p className="text-sm font-extrabold text-[#131313]">Pago directo por servicio</p>
                  <p className="text-xs text-[#9D9C98]">
                    Suma +1 visita hacia tu corte #21 gratis al confirmar el barbero
                  </p>
                </div>
              </div>
              <span className="text-base font-extrabold text-[#131313]">
                {formatCurrency(selectedService.price, state.config.currencySymbol)}
              </span>
            </button>
          </div>

          <div className="flex items-center gap-2.5 rounded-2xl bg-[#22A66F]/12 px-4 py-3 text-xs sm:text-sm text-[#15803D]">
            <ShieldCheck className="h-5 w-5 shrink-0" />
            <span>
              Al completar tu visita tu barbero confirmará +1 sello rumbo a tu corte #21 gratis.
            </span>
          </div>

          <button
            type="button"
            onClick={handleConfirm}
            className={`w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#E63D3A] font-extrabold text-white shadow-md transition-all hover:bg-[#cf3330] ${
              touchLarge ? 'min-h-[56px] text-base' : 'min-h-[48px] text-base'
            }`}
          >
            <UserCheck className="h-5 w-5" />
            Confirmar reservación
          </button>
        </div>
      )}
    </div>
  );
};
