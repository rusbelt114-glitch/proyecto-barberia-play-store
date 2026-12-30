import React, { useMemo, useState } from 'react';
import { Calendar, Clock, RefreshCw, XCircle } from 'lucide-react';
import { useBarberStore } from '../../store/BarberStoreContext';
import { useToast } from '../../hooks/useToast';
import { BookingWizard } from '../../components/BookingWizard';
import { StatusBadge } from '../../components/StatusBadge';
import { Modal } from '../../components/Modal';
import type { Appointment } from '../../types/domain';
import {
  addDaysISO,
  formatReadableDate,
  generateTimeSlots,
  getDayChipInfo,
  getTodayISO,
} from '../../utils/dateUtils';
import { formatCurrency } from '../../utils/financeUtils';

interface ClientBookingsTabProps {
  preselectedServiceId?: string;
  preselectedBarberId?: string;
}

export const ClientBookingsTab: React.FC<ClientBookingsTabProps> = ({
  preselectedServiceId,
  preselectedBarberId,
}) => {
  const {
    state,
    activeClient,
    isSlotAvailable,
    rescheduleAppointment,
    updateAppointmentStatus,
  } = useBarberStore();
  const { pushToast } = useToast();

  const [viewMode, setViewMode] = useState<'nueva' | 'mis_citas'>('nueva');
  const [rescheduleTarget, setRescheduleTarget] = useState<Appointment | null>(null);
  const [newDate, setNewDate] = useState<string>(getTodayISO());
  const [newTime, setNewTime] = useState<string>('');
  const [showFarCalendar, setShowFarCalendar] = useState(false);
  const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null);

  const clientAppointments = useMemo(
    () =>
      state.appointments
        .filter((a) => a.clientId === activeClient.id)
        .sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`)),
    [activeClient.id, state.appointments]
  );

  const upcomingDays = useMemo(() => {
    const today = getTodayISO();
    return Array.from({ length: 10 }, (_, idx) => getDayChipInfo(addDaysISO(today, idx)));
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

  const handleConfirmReschedule = () => {
    if (!rescheduleTarget || !newTime) return;
    const res = rescheduleAppointment(rescheduleTarget.id, newDate, newTime);
    if (!res.ok) {
      pushToast({ title: 'No se pudo reprogramar', description: res.error, variant: 'error' });
      return;
    }
    pushToast({
      title: 'Cita reprogramada',
      description: `Nuevo horario: ${formatReadableDate(newDate)} a las ${newTime}`,
      variant: 'success',
    });
    setRescheduleTarget(null);
    setNewTime('');
    setShowFarCalendar(false);
  };

  const handleConfirmCancel = () => {
    if (!cancelTarget) return;
    updateAppointmentStatus(cancelTarget.id, 'cancelado');
    pushToast({
      title: 'Cita cancelada',
      description: 'El horario quedó liberado automáticamente.',
      variant: 'info',
    });
    setCancelTarget(null);
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-white p-1.5 shadow-xs border border-[#DAD9D4]">
        <button
          type="button"
          onClick={() => setViewMode('nueva')}
          className={`rounded-xl min-h-[44px] text-sm font-extrabold transition-all ${
            viewMode === 'nueva'
              ? 'bg-[#131313] text-white shadow-xs'
              : 'text-[#9D9C98] hover:text-[#131313]'
          }`}
        >
          Reservar cita
        </button>
        <button
          type="button"
          onClick={() => setViewMode('mis_citas')}
          className={`rounded-xl min-h-[44px] text-sm font-extrabold transition-all ${
            viewMode === 'mis_citas'
              ? 'bg-[#131313] text-white shadow-xs'
              : 'text-[#9D9C98] hover:text-[#131313]'
          }`}
        >
          Mis citas ({clientAppointments.length})
        </button>
      </div>

      {viewMode === 'nueva' ? (
        <div className="saas-card p-4 sm:p-5">
          <BookingWizard
            client={activeClient}
            source="cliente"
            initialServiceId={preselectedServiceId}
            initialBarberId={preselectedBarberId}
            onSuccess={() => setViewMode('mis_citas')}
          />
        </div>
      ) : (
        <div className="space-y-3.5">
          {clientAppointments.length === 0 ? (
            <div className="saas-card p-8 text-center space-y-3">
              <p className="text-base font-extrabold text-[#131313]">Aún no tienes citas</p>
              <p className="text-sm text-[#9D9C98]">
                Agenda tu primera visita en menos de 30 segundos.
              </p>
              <button
                type="button"
                onClick={() => setViewMode('nueva')}
                className="mt-2 rounded-2xl bg-[#E63D3A] px-5 min-h-[44px] text-sm font-extrabold text-white"
              >
                Reservar cita
              </button>
            </div>
          ) : (
            clientAppointments.map((apt) => {
              const canModify =
                apt.status === 'reservado' || apt.status === 'confirmado';
              return (
                <div key={apt.id} className="saas-card p-4 sm:p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-base font-extrabold text-[#131313]">{apt.serviceName}</p>
                      <p className="text-sm text-[#9D9C98] mt-0.5">
                        Barbero: {apt.professionalName}
                      </p>
                    </div>
                    <StatusBadge status={apt.status} />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-[#131313]/85 bg-[#F2F2F2] rounded-2xl px-3.5 py-3">
                    <span className="inline-flex items-center gap-1.5 font-bold text-[#131313]">
                      <Calendar className="h-4 w-4 text-[#E63D3A]" />
                      {formatReadableDate(apt.date)} ({apt.date})
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-bold">
                      <Clock className="h-4 w-4 text-[#131313]" />
                      {apt.time} · {apt.durationMinutes} min
                    </span>
                    <span className="font-extrabold text-[#131313]">
                      {apt.coverageType === 'membresia'
                        ? 'Membresía'
                        : apt.coverageType === 'bono'
                          ? 'Fidelidad'
                          : formatCurrency(apt.price, state.config.currencySymbol)}
                    </span>
                  </div>

                  {canModify && (
                    <div className="flex items-center justify-end gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setRescheduleTarget(apt);
                          setNewDate(apt.date);
                          setNewTime('');
                          setShowFarCalendar(false);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#131313] px-4 min-h-[42px] text-xs sm:text-sm font-extrabold text-white hover:bg-[#E63D3A] transition-colors"
                      >
                        <RefreshCw className="h-4 w-4" />
                        Reprogramar
                      </button>
                      <button
                        type="button"
                        onClick={() => setCancelTarget(apt)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#E63D3A]/35 bg-[#E63D3A]/8 px-4 min-h-[42px] text-xs sm:text-sm font-bold text-[#E63D3A] hover:bg-[#E63D3A] hover:text-white transition-colors"
                      >
                        <XCircle className="h-4 w-4" />
                        Cancelar
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Reschedule Modal with distant calendar option */}
      <Modal
        open={Boolean(rescheduleTarget)}
        onClose={() => setRescheduleTarget(null)}
        title="Reprogramar cita"
        subtitle={
          rescheduleTarget
            ? `${rescheduleTarget.serviceName} con ${rescheduleTarget.professionalName}`
            : undefined
        }
      >
        {rescheduleTarget && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#9D9C98]">
                Fecha seleccionada: {newDate}
              </span>
              <button
                type="button"
                onClick={() => setShowFarCalendar((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#131313] px-3 py-1.5 text-xs font-extrabold text-white hover:bg-[#E63D3A] transition-colors"
              >
                <Calendar className="h-3.5 w-3.5" />
                Calendario fecha lejana
              </button>
            </div>

            {showFarCalendar && (
              <div className="rounded-2xl bg-[#F2F2F2] p-3 border border-[#DAD9D4]">
                <input
                  type="date"
                  min={getTodayISO()}
                  value={newDate}
                  onChange={(e) => {
                    if (e.target.value) {
                      setNewDate(e.target.value);
                      setNewTime('');
                    }
                  }}
                  className="w-full rounded-xl border border-[#DAD9D4] bg-white px-3 py-2 text-sm font-bold text-[#131313] focus:border-[#E63D3A] focus:outline-none"
                />
              </div>
            )}

            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
              {upcomingDays.map((day) => {
                const selected = day.iso === newDate;
                return (
                  <button
                    key={day.iso}
                    type="button"
                    onClick={() => {
                      setNewDate(day.iso);
                      setNewTime('');
                    }}
                    className={`flex flex-col items-center rounded-2xl min-w-[60px] px-3 py-2.5 text-xs font-bold border transition-all ${
                      selected
                        ? 'bg-[#E63D3A] text-white border-[#E63D3A]'
                        : 'bg-[#F2F2F2] text-[#131313] border-[#DAD9D4]'
                    }`}
                  >
                    <span className="text-[11px] opacity-80">{day.weekdayShort}</span>
                    <span className="text-base font-extrabold">{day.dayNumber}</span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {allSlots.map((slot) => {
                const check = isSlotAvailable(
                  rescheduleTarget.professionalId,
                  newDate,
                  slot,
                  rescheduleTarget.durationMinutes,
                  { excludeAppointmentId: rescheduleTarget.id, clientId: activeClient.id }
                );
                const selected = newTime === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    disabled={!check.available}
                    onClick={() => setNewTime(slot)}
                    className={`rounded-xl border min-h-[44px] text-sm font-extrabold transition-all ${
                      !check.available
                        ? 'bg-[#DAD9D4]/45 text-[#9D9C98] border-[#DAD9D4] line-through cursor-not-allowed'
                        : selected
                          ? 'bg-[#E63D3A] text-white border-[#E63D3A]'
                          : 'bg-white text-[#131313] border-[#DAD9D4] hover:border-[#131313]'
                    }`}
                  >
                    {slot}
                  </button>
                );
              })}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRescheduleTarget(null)}
                className="rounded-xl px-4 min-h-[44px] text-sm font-semibold text-[#9D9C98] hover:text-[#131313]"
              >
                Cerrar
              </button>
              <button
                type="button"
                disabled={!newTime}
                onClick={handleConfirmReschedule}
                className="rounded-xl bg-[#E63D3A] px-5 min-h-[44px] text-sm font-extrabold text-white disabled:opacity-40"
              >
                Guardar nuevo horario
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Cancel Modal */}
      <Modal
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        title="¿Cancelar esta cita?"
      >
        {cancelTarget && (
          <div className="space-y-4">
            <p className="text-sm sm:text-base text-[#131313]/80">
              Se cancelará tu cita de <strong>{cancelTarget.serviceName}</strong> el{' '}
              <strong>{formatReadableDate(cancelTarget.date)}</strong> a las{' '}
              <strong>{cancelTarget.time}</strong>.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="rounded-xl px-4 min-h-[44px] text-sm font-semibold text-[#9D9C98] hover:text-[#131313]"
              >
                Mantener cita
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                className="rounded-xl bg-[#E63D3A] px-5 min-h-[44px] text-sm font-bold text-white"
              >
                Sí, cancelar cita
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
