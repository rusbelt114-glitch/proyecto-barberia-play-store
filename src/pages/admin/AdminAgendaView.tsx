import React, { useMemo, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, Plus, Search } from 'lucide-react';
import { useBarberStore } from '../../store/BarberStoreContext';
import { useToast } from '../../hooks/useToast';
import { StatusBadge } from '../../components/StatusBadge';
import { Modal } from '../../components/Modal';
import type { AppointmentStatus, PaymentCoverageType } from '../../types/domain';
import {
  addDaysISO,
  formatFullMonthYear,
  formatReadableDate,
  generateTimeSlots,
  getCalendarGridDays,
  getTodayISO,
  getWeekDaysFrom,
  parseISODate,
} from '../../utils/dateUtils';
import { formatCurrency } from '../../utils/financeUtils';

const ALL_STATUSES: Array<{ value: AppointmentStatus; label: string }> = [
  { value: 'reservado', label: 'Reservado' },
  { value: 'confirmado', label: 'Confirmado' },
  { value: 'llegada_registrada', label: 'Llegada registrada' },
  { value: 'en_servicio', label: 'En servicio' },
  { value: 'completado', label: 'Completado' },
  { value: 'cancelado', label: 'Cancelado' },
];

export const AdminAgendaView: React.FC = () => {
  const { state, bookAppointment, updateAppointmentStatus, isSlotAvailable } = useBarberStore();
  const { pushToast } = useToast();

  const [viewType, setViewType] = useState<'diaria' | 'semanal' | 'mensual'>('diaria');
  const [selectedDate, setSelectedDate] = useState<string>(getTodayISO());
  const [filterProId, setFilterProId] = useState<string>('todos');
  const [filterStatus, setFilterStatus] = useState<string>('todos');
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);

  const [newClientId, setNewClientId] = useState(state.clients[0]?.id ?? '');
  const [newServiceId, setNewServiceId] = useState(state.services[0]?.id ?? '');
  const [newProId, setNewProId] = useState(state.professionals[0]?.id ?? '');
  const [newDate, setNewDate] = useState(getTodayISO());
  const [newTime, setNewTime] = useState('12:00');
  const [newCoverage, setNewCoverage] = useState<PaymentCoverageType>('tienda');

  const weekDays = useMemo(() => getWeekDaysFrom(selectedDate), [selectedDate]);
  const monthGrid = useMemo(() => {
    const d = parseISODate(selectedDate);
    return getCalendarGridDays(d.getFullYear(), d.getMonth());
  }, [selectedDate]);

  const filteredAppointments = useMemo(() => {
    return state.appointments
      .filter((a) => {
        if (filterProId !== 'todos' && a.professionalId !== filterProId) return false;
        if (filterStatus !== 'todos' && a.status !== filterStatus) return false;
        if (search.trim()) {
          const q = search.toLowerCase();
          if (
            !a.clientName.toLowerCase().includes(q) &&
            !a.serviceName.toLowerCase().includes(q)
          ) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
  }, [filterProId, filterStatus, search, state.appointments]);

  const dayAppointments = useMemo(
    () => filteredAppointments.filter((a) => a.date === selectedDate),
    [filteredAppointments, selectedDate]
  );

  const allSlots = useMemo(
    () =>
      generateTimeSlots(
        state.config.openHour,
        state.config.closeHour,
        state.config.slotIntervalMinutes
      ),
    [state.config.openHour, state.config.closeHour, state.config.slotIntervalMinutes]
  );

  const handleStatusChange = (aptId: string, nextStatus: AppointmentStatus) => {
    const res = updateAppointmentStatus(aptId, nextStatus);
    if (!res.ok) {
      pushToast({ title: 'Error', description: res.error, variant: 'error' });
      return;
    }
    pushToast({
      title: `Estado actualizado a "${ALL_STATUSES.find((s) => s.value === nextStatus)?.label}"`,
      description:
        nextStatus === 'completado'
          ? 'Puntos acreditados sin duplicar y KPIs recalculados.'
          : undefined,
      variant: 'success',
    });
  };

  const handleCreateAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    const res = bookAppointment({
      clientId: newClientId,
      serviceId: newServiceId,
      professionalId: newProId,
      date: newDate,
      time: newTime,
      coverageType: newCoverage,
      source: 'administracion',
    });
    if (!res.ok) {
      pushToast({ title: 'Conflicto de horario', description: res.error, variant: 'error' });
      return;
    }
    pushToast({
      title: 'Cita creada en Agenda',
      description: `Agendada para ${newDate} a las ${newTime}`,
      variant: 'success',
    });
    setCreateOpen(false);
  };

  const shiftDate = (delta: number) => {
    if (viewType === 'diaria') setSelectedDate((d) => addDaysISO(d, delta));
    else if (viewType === 'semanal') setSelectedDate((d) => addDaysISO(d, delta * 7));
    else setSelectedDate((d) => addDaysISO(d, delta * 30));
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-[#111318]">Agenda y Control de Citas</h1>
          <p className="text-xs sm:text-sm text-[#111318]/60">
            Vistas diaria, semanal y mensual con bloqueo automático de superposiciones.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setNewDate(selectedDate);
            setCreateOpen(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#FACC15] px-4 min-h-[42px] text-xs sm:text-sm font-extrabold text-[#111318] shadow-xs hover:bg-[#EAB308]"
        >
          <Plus className="h-4 w-4" />
          Nueva cita
        </button>
      </div>

      {/* Controls Bar */}
      <div className="saas-card p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl bg-[#F7F7F5] p-1 border border-[#111318]/8">
          {(['diaria', 'semanal', 'mensual'] as const).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setViewType(v)}
              className={`rounded-lg px-3.5 min-h-[36px] text-xs font-extrabold capitalize transition-all ${
                viewType === v ? 'bg-[#FACC15] text-[#111318]' : 'text-[#111318]/65'
              }`}
            >
              {v}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => shiftDate(-1)}
            className="rounded-xl p-2 bg-[#F7F7F5] hover:bg-[#FACC15] text-[#111318]"
            aria-label="Anterior"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-[#111318] min-w-[130px] justify-center">
            <Calendar className="h-4 w-4 text-[#CA8A04]" />
            {viewType === 'mensual'
              ? formatFullMonthYear(selectedDate)
              : `${formatReadableDate(selectedDate)} (${selectedDate})`}
          </span>
          <button
            type="button"
            onClick={() => shiftDate(1)}
            className="rounded-xl p-2 bg-[#F7F7F5] hover:bg-[#FACC15] text-[#111318]"
            aria-label="Siguiente"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setSelectedDate(getTodayISO())}
            className="rounded-xl bg-[#111318] px-3 py-1.5 text-xs font-bold text-[#FACC15]"
          >
            Hoy
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#111318]/45" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar cliente..."
              className="rounded-xl border border-[#111318]/12 bg-[#F7F7F5] py-2 pl-8 pr-3 text-xs focus:outline-none focus:border-[#FACC15]"
            />
          </div>

          <select
            value={filterProId}
            onChange={(e) => setFilterProId(e.target.value)}
            className="rounded-xl border border-[#111318]/12 bg-white px-2.5 py-2 text-xs font-semibold"
          >
            <option value="todos">Todos los profesionales</option>
            {state.professionals.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="rounded-xl border border-[#111318]/12 bg-white px-2.5 py-2 text-xs font-semibold"
          >
            <option value="todos">Todos los estados</option>
            {ALL_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* DAILY VIEW */}
      {viewType === 'diaria' && (
        <div className="space-y-2.5">
          {dayAppointments.length === 0 ? (
            <div className="saas-card p-8 text-center">
              <p className="text-sm font-bold text-[#111318]">Sin citas para este día</p>
              <p className="mt-1 text-xs text-[#111318]/60">
                Crea una nueva cita o cambia los filtros seleccionados.
              </p>
            </div>
          ) : (
            dayAppointments.map((apt) => (
              <div
                key={apt.id}
                className="saas-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3">
                  <div className="rounded-2xl bg-[#111318] px-3 py-2 text-center min-w-[70px]">
                    <p className="text-sm font-extrabold text-[#FACC15]">{apt.time}</p>
                    <p className="text-[10px] font-semibold text-white/80">
                      {apt.durationMinutes} min
                    </p>
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm sm:text-base font-extrabold text-[#111318]">
                        {apt.clientName}
                      </p>
                      <StatusBadge status={apt.status} compact />
                      <span className="rounded-md bg-[#F7F7F5] px-1.5 py-0.5 text-[10px] font-bold text-[#111318]/60 uppercase">
                        {apt.source}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#111318]/70 mt-0.5">
                      {apt.serviceName} · Con <strong>{apt.professionalName}</strong>
                    </p>
                    <p className="text-xs text-[#111318]/55 mt-0.5">
                      Cobertura:{' '}
                      <strong>
                        {apt.coverageType === 'membresia'
                          ? 'Membresía Club'
                          : apt.coverageType === 'bono'
                            ? 'Bono Prepagado'
                            : formatCurrency(apt.price, state.config.currencySymbol)}
                      </strong>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <select
                    value={apt.status}
                    onChange={(e) =>
                      handleStatusChange(apt.id, e.target.value as AppointmentStatus)
                    }
                    className="rounded-xl border border-[#111318]/15 bg-[#FEF9C3] px-3 py-2 text-xs sm:text-sm font-extrabold text-[#111318] focus:border-[#111318] focus:outline-none"
                    aria-label={`Cambiar estado de cita de ${apt.clientName}`}
                  >
                    {ALL_STATUSES.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* WEEKLY VIEW */}
      {viewType === 'semanal' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-2.5">
          {weekDays.map((dayIso) => {
            const list = filteredAppointments.filter((a) => a.date === dayIso);
            const isSelected = dayIso === selectedDate;
            return (
              <div
                key={dayIso}
                className={`saas-card p-3 space-y-2 ${
                  isSelected ? 'ring-2 ring-[#FACC15]' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDate(dayIso);
                    setViewType('diaria');
                  }}
                  className="w-full flex items-center justify-between border-b border-[#111318]/8 pb-2 text-left"
                >
                  <span className="text-xs font-extrabold text-[#111318]">
                    {formatReadableDate(dayIso)}
                  </span>
                  <span className="rounded-full bg-[#FACC15] px-2 py-0.5 text-[10px] font-extrabold text-[#111318]">
                    {list.length}
                  </span>
                </button>
                <div className="space-y-1.5">
                  {list.length === 0 ? (
                    <p className="text-[11px] text-[#111318]/40 py-2">Libre</p>
                  ) : (
                    list.map((apt) => (
                      <div
                        key={apt.id}
                        className="rounded-xl bg-[#F7F7F5] p-2 text-[11px] space-y-1"
                      >
                        <div className="flex items-center justify-between font-bold text-[#111318]">
                          <span>{apt.time}</span>
                          <StatusBadge status={apt.status} compact />
                        </div>
                        <p className="font-semibold truncate">{apt.clientName}</p>
                        <p className="text-[#111318]/60 truncate">{apt.serviceName}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MONTHLY VIEW */}
      {viewType === 'mensual' && (
        <div className="saas-card p-4">
          <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-bold text-[#111318]/55 mb-2">
            {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {monthGrid.map((cell) => {
              const count = filteredAppointments.filter((a) => a.date === cell.iso).length;
              const isToday = cell.iso === getTodayISO();
              return (
                <button
                  key={cell.iso}
                  type="button"
                  onClick={() => {
                    setSelectedDate(cell.iso);
                    setViewType('diaria');
                  }}
                  className={`min-h-[68px] rounded-xl border p-2 text-left flex flex-col justify-between transition-all ${
                    !cell.inCurrentMonth
                      ? 'bg-[#F7F7F5]/60 border-transparent opacity-45'
                      : isToday
                        ? 'bg-[#FEF9C3] border-[#FACC15]'
                        : 'bg-white border-[#111318]/10 hover:border-[#FACC15]'
                  }`}
                >
                  <span className="text-xs font-bold text-[#111318]">
                    {Number(cell.iso.slice(8, 10))}
                  </span>
                  {count > 0 && (
                    <span className="self-start rounded-full bg-[#111318] px-2 py-0.5 text-[10px] font-bold text-[#FACC15]">
                      {count} {count === 1 ? 'cita' : 'citas'}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Create Appointment Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Registrar nueva cita"
        subtitle="Recepción administrativa"
      >
        <form onSubmit={handleCreateAppointment} className="space-y-3">
          <div>
            <label className="text-xs font-bold text-[#111318]">Cliente</label>
            <select
              value={newClientId}
              onChange={(e) => setNewClientId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#111318]/15 px-3 py-2.5 text-sm"
            >
              {state.clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.qrCode})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-[#111318]">Servicio</label>
              <select
                value={newServiceId}
                onChange={(e) => setNewServiceId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#111318]/15 px-3 py-2.5 text-sm"
              >
                {state.services
                  .filter((s) => s.active)
                  .map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.durationMinutes} min)
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-[#111318]">Profesional</label>
              <select
                value={newProId}
                onChange={(e) => setNewProId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#111318]/15 px-3 py-2.5 text-sm"
              >
                {state.professionals
                  .filter((p) => p.available)
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-[#111318]">Fecha</label>
              <input
                type="date"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#111318]/15 px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#111318]">Hora</label>
              <select
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#111318]/15 px-3 py-2.5 text-sm"
              >
                {allSlots.map((slot) => {
                  const srv = state.services.find((s) => s.id === newServiceId);
                  const check = isSlotAvailable(
                    newProId,
                    newDate,
                    slot,
                    srv?.durationMinutes ?? 30
                  );
                  return (
                    <option key={slot} value={slot} disabled={!check.available}>
                      {slot} {!check.available ? '(Ocupado)' : ''}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-[#111318]">Cobertura</label>
            <select
              value={newCoverage}
              onChange={(e) => setNewCoverage(e.target.value as PaymentCoverageType)}
              className="mt-1 w-full rounded-xl border border-[#111318]/15 px-3 py-2.5 text-sm"
            >
              <option value="tienda">Pago en local</option>
              <option value="membresia">Membresía Club (si activa)</option>
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="rounded-xl px-4 py-2 text-sm font-semibold text-[#111318]/70"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#FACC15] px-5 py-2.5 text-sm font-extrabold text-[#111318] hover:bg-[#EAB308]"
            >
              Guardar cita
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
