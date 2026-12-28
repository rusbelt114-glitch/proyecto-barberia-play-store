import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  ChevronRight,
  Clock,
  CreditCard,
  ShieldCheck,
  Sparkles,
  Star,
  Ticket,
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
  touchLarge?: boolean;
  onSuccess?: () => void;
}

export const BookingWizard: React.FC<BookingWizardProps> = ({
  client,
  source,
  initialServiceId,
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
  const [selectedProId, setSelectedProId] = useState<string>(availablePros[0]?.id ?? '');
  const [selectedDate, setSelectedDate] = useState<string>(getTodayISO());
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [coverageType, setCoverageType] = useState<PaymentCoverageType>(() => {
    if (
      client.subscription &&
      client.subscription.status === 'activa' &&
      client.subscription.cutsRemaining > 0
    ) {
      return 'membresia';
    }
    return 'tienda';
  });
  const [selectedVoucherId, setSelectedVoucherId] = useState<string>(
    client.vouchers.find((v) => v.remainingUses > 0)?.id ?? ''
  );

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

  const validVouchers = useMemo(
    () =>
      client.vouchers.filter(
        (v) => v.remainingUses > 0 && v.expiresAt >= getTodayISO()
      ),
    [client.vouchers]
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

  const membershipCreditsLeft =
    client.subscription && client.subscription.status === 'activa'
      ? Math.max(0, client.subscription.cutsRemaining - pendingMembershipBookings)
      : 0;

  const handleConfirm = () => {
    if (!selectedService || !selectedPro || !selectedTime) return;
    const res = bookAppointment({
      clientId: client.id,
      serviceId: selectedService.id,
      professionalId: selectedPro.id,
      date: selectedDate,
      time: selectedTime,
      coverageType,
      voucherId: coverageType === 'bono' ? selectedVoucherId : undefined,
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
    onSuccess?.();
  };

  const stepsMeta = [
    { num: 1, label: 'Servicio' },
    { num: 2, label: 'Profesional' },
    { num: 3, label: 'Fecha' },
    { num: 4, label: 'Confirmar' },
  ] as const;

  return (
    <div className="space-y-4">
      {/* Readable Stepper */}
      <div className="grid grid-cols-4 gap-1.5 rounded-2xl bg-[#F5F6FA] p-1.5 border border-[#20232D]/6">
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
                  ? 'bg-[#4655A5] text-white shadow-sm'
                  : isDone
                    ? 'bg-[#E8EBFA] text-[#303D83]'
                    : 'text-[#20232D]/45'
              }`}
            >
              <span
                className={`flex h-5 w-5 items-center justify-center rounded-full text-xs font-extrabold ${
                  isCurrent
                    ? 'bg-white/20 text-white'
                    : isDone
                      ? 'bg-[#4655A5] text-white'
                      : 'bg-[#20232D]/10 text-[#20232D]/60'
                }`}
              >
                {isDone ? <Check className="h-3 w-3" /> : item.num}
              </span>
              <span className="hidden sm:inline truncate">{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Step 1: Service */}
      {step === 1 && (
        <div className="space-y-3 animate-fade-in">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-[#20232D]">1. Elige el servicio</h3>
            <span className="text-xs font-semibold text-[#20232D]/60">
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
                  className={`flex items-center gap-3.5 rounded-2xl border p-3.5 text-left transition-all ${
                    touchLarge ? 'min-h-[88px]' : ''
                  } ${
                    selected
                      ? 'border-[#4655A5] bg-[#E8EBFA]/55 shadow-sm'
                      : 'border-[#20232D]/10 bg-white hover:border-[#4655A5]/45'
                  }`}
                >
                  <img
                    src={srv.imageUrl}
                    alt={srv.name}
                    className="h-16 w-20 rounded-xl object-cover shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm sm:text-base font-extrabold text-[#20232D] truncate">
                        {srv.name}
                      </p>
                      <span className="text-base font-extrabold text-[#303D83] shrink-0">
                        {formatCurrency(srv.price, state.config.currencySymbol)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs sm:text-sm text-[#20232D]/65 line-clamp-1">
                      {srv.description}
                    </p>
                    <div className="mt-1.5 flex items-center gap-2 text-xs font-semibold text-[#20232D]/65">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-[#4655A5]" />
                        {srv.durationMinutes} min
                      </span>
                      <span>·</span>
                      <span>{srv.category}</span>
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 shrink-0 text-[#4655A5]" />
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Step 2: Professional */}
      {step === 2 && (
        <div className="space-y-3.5 animate-fade-in">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-[#20232D]">2. Selecciona tu profesional</h3>
            <button
              type="button"
              onClick={() => setStep(1)}
              className="text-xs sm:text-sm font-bold text-[#4655A5] hover:underline"
            >
              Cambiar servicio
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {availablePros.map((pro) => {
              const selected = pro.id === selectedProId;
              return (
                <button
                  key={pro.id}
                  type="button"
                  onClick={() => {
                    setSelectedProId(pro.id);
                    setSelectedTime('');
                    setStep(3);
                  }}
                  className={`flex items-center gap-3.5 rounded-2xl border p-3.5 text-left transition-all ${
                    touchLarge ? 'min-h-[88px]' : ''
                  } ${
                    selected
                      ? 'border-[#4655A5] bg-[#E8EBFA]/55 shadow-sm'
                      : 'border-[#20232D]/10 bg-white hover:border-[#4655A5]/45'
                  }`}
                >
                  <img
                    src={pro.avatarUrl}
                    alt={pro.name}
                    className="h-16 w-16 rounded-2xl object-cover shrink-0 border border-white shadow-xs"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm sm:text-base font-extrabold text-[#20232D] truncate">
                      {pro.name}
                    </p>
                    <p className="text-xs sm:text-sm font-semibold text-[#4655A5] truncate">
                      {pro.role}
                    </p>
                    <p className="text-xs text-[#20232D]/60 truncate">{pro.specialty}</p>
                    <div className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-[#20232D]">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      <span>{pro.rating.toFixed(1)}</span>
                      <span className="text-[#20232D]/50 font-normal">({pro.reviewsCount})</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Step 3: Blue Calendar + Horizontal Day Selector + Readable Slot Grid */}
      {step === 3 && (
        <div className="space-y-4 animate-fade-in">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-[#20232D]">3. Elige fecha y hora</h3>
            <button
              type="button"
              onClick={() => setStep(2)}
              className="text-xs sm:text-sm font-bold text-[#4655A5] hover:underline"
            >
              Cambiar profesional
            </button>
          </div>

          <div className="rounded-[20px] bg-gradient-to-br from-[#303D83] to-[#4655A5] p-4 text-white shadow-md">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-[#E8EBFA]" />
                <span className="text-xs font-bold uppercase tracking-wider text-[#E8EBFA]">
                  Calendario de disponibilidad
                </span>
              </div>
              {selectedPro && (
                <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold">
                  {selectedPro.name}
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
                          ? 'bg-white text-[#303D83] shadow-md scale-[1.02]'
                          : 'bg-white/14 text-white hover:bg-white/24'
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

          <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs sm:text-sm text-[#20232D]/70">
            <div className="flex items-center gap-3.5">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full bg-white border border-[#4655A5]/45" />
                Disponible
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full bg-[#4655A5]" />
                Seleccionado
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full bg-[#DC5252]/30 border border-[#DC5252]/40" />
                Ocupado
              </span>
            </div>
            {selectedService && (
              <span className="font-bold text-[#303D83]">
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
                      ? 'border-[#DC5252]/15 bg-[#DC5252]/6 text-[#DC5252]/55 line-through cursor-not-allowed'
                      : isSelected
                        ? 'border-[#303D83] bg-[#4655A5] text-white shadow-sm ring-2 ring-[#4655A5]/25'
                        : 'border-[#20232D]/12 bg-white text-[#20232D] hover:border-[#4655A5] hover:bg-[#E8EBFA]/50'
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
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-[#4655A5] px-6 min-h-[48px] text-sm sm:text-base font-bold text-white shadow-sm transition-all hover:bg-[#303D83] disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Continuar a confirmación
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}

      {/* Step 4: Confirmation & Coverage Method */}
      {step === 4 && selectedService && selectedPro && (
        <div className="space-y-4 animate-fade-in">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-[#20232D]">4. Confirmar reserva</h3>
            <button
              type="button"
              onClick={() => setStep(3)}
              className="text-xs sm:text-sm font-bold text-[#4655A5] hover:underline"
            >
              Cambiar horario
            </button>
          </div>

          <div className="rounded-2xl bg-[#E8EBFA]/65 border border-[#4655A5]/20 p-4 space-y-3">
            <div className="flex items-center gap-3.5">
              <img
                src={selectedPro.avatarUrl}
                alt={selectedPro.name}
                className="h-14 w-14 rounded-2xl object-cover"
              />
              <div className="flex-1 min-w-0">
                <p className="text-base font-extrabold text-[#20232D]">{selectedService.name}</p>
                <p className="text-sm text-[#303D83] font-semibold">
                  Con {selectedPro.name} · {selectedService.durationMinutes} min
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2.5 border-t border-[#4655A5]/15 text-sm">
              <div>
                <span className="text-xs text-[#20232D]/60 block">Fecha</span>
                <span className="font-extrabold text-[#20232D]">
                  {formatReadableDate(selectedDate)} ({selectedDate})
                </span>
              </div>
              <div>
                <span className="text-xs text-[#20232D]/60 block">Hora</span>
                <span className="font-extrabold text-[#20232D]">{selectedTime}</span>
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#20232D]/60">
              Método de cobertura
            </p>

            {membershipCreditsLeft > 0 && (
              <button
                type="button"
                onClick={() => setCoverageType('membresia')}
                className={`w-full flex items-center justify-between rounded-2xl border p-4 text-left transition-all ${
                  coverageType === 'membresia'
                    ? 'border-[#22A66F] bg-[#22A66F]/10'
                    : 'border-[#20232D]/10 bg-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Sparkles className="h-5 w-5 text-[#22A66F]" />
                  <div>
                    <p className="text-sm font-extrabold text-[#20232D]">
                      Usar crédito de {client.subscription?.planName}
                    </p>
                    <p className="text-xs text-[#20232D]/65">
                      Te quedan {membershipCreditsLeft} {state.config.unitLabelPlural} este mes
                    </p>
                  </div>
                </div>
                <span className="text-sm font-extrabold text-[#22A66F]">Incluido</span>
              </button>
            )}

            {validVouchers.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setCoverageType('bono');
                  if (!selectedVoucherId) setSelectedVoucherId(validVouchers[0].id);
                }}
                className={`w-full flex items-center justify-between rounded-2xl border p-4 text-left transition-all ${
                  coverageType === 'bono'
                    ? 'border-[#4655A5] bg-[#E8EBFA]/60'
                    : 'border-[#20232D]/10 bg-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Ticket className="h-5 w-5 text-[#4655A5]" />
                  <div>
                    <p className="text-sm font-extrabold text-[#20232D]">Canjear Bono Prepagado</p>
                    <p className="text-xs text-[#20232D]/65">
                      {validVouchers[0].name} ({validVouchers[0].remainingUses} usos)
                    </p>
                  </div>
                </div>
                <span className="text-sm font-extrabold text-[#303D83]">1 uso</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setCoverageType('tienda')}
              className={`w-full flex items-center justify-between rounded-2xl border p-4 text-left transition-all ${
                coverageType === 'tienda'
                  ? 'border-[#4655A5] bg-[#E8EBFA]/50'
                  : 'border-[#20232D]/10 bg-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <CreditCard className="h-5 w-5 text-[#4655A5]" />
                <div>
                  <p className="text-sm font-extrabold text-[#20232D]">Pago en el local al finalizar</p>
                  <p className="text-xs text-[#20232D]/65">
                    Acredita +{state.config.pointsPerVisit} pts al completar el servicio
                  </p>
                </div>
              </div>
              <span className="text-base font-extrabold text-[#20232D]">
                {formatCurrency(selectedService.price, state.config.currencySymbol)}
              </span>
            </button>
          </div>

          <div className="flex items-center gap-2.5 rounded-2xl bg-[#22A66F]/10 px-4 py-3 text-xs sm:text-sm text-[#177A50]">
            <ShieldCheck className="h-5 w-5 shrink-0" />
            <span>
              Al completar tu visita sumarás <strong>+{state.config.pointsPerVisit} puntos</strong> en tu tarjeta del Club.
            </span>
          </div>

          <button
            type="button"
            onClick={handleConfirm}
            className={`w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#4655A5] font-bold text-white shadow-md transition-all hover:bg-[#303D83] ${
              touchLarge ? 'min-h-[56px] text-base' : 'min-h-[48px] text-base'
            }`}
          >
            <UserCheck className="h-5 w-5" />
            Confirmar reservación ahora
          </button>
        </div>
      )}
    </div>
  );
};
