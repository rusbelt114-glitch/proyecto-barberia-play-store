import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Check,
  CreditCard,
  Crown,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { useBarberStore } from '../../store/BarberStoreContext';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/Modal';
import type { PaymentCoverageType, ServiceItem, SubscriptionPlan } from '../../types/domain';
import {
  addDaysISO,
  formatReadableDate,
  generateTimeSlots,
  getDayChipInfo,
  getTodayISO,
} from '../../utils/dateUtils';
import { formatCurrency } from '../../utils/financeUtils';

export type CatalogSubTab = 'servicios' | 'suscripciones' | 'bonos';

interface ClientCatalogTabProps {
  subTab: CatalogSubTab;
  onSubTabChange: (tab: CatalogSubTab) => void;
  onBookingCompleted: () => void;
}

export const ClientCatalogTab: React.FC<ClientCatalogTabProps> = ({
  subTab,
  onSubTabChange,
  onBookingCompleted,
}) => {
  const {
    state,
    activeClient,
    isSlotAvailable,
    bookAppointment,
    subscribeClientToPlan,
  } = useBarberStore();
  const { pushToast } = useToast();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');

  // Direct booking inside Servicios bound to the client's confirmed barber
  const [bookingService, setBookingService] = useState<ServiceItem | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>(getTodayISO());
  const [showDistantCalendar, setShowDistantCalendar] = useState(false);
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [coverageType, setCoverageType] = useState<PaymentCoverageType>('tienda');

  // Membership checkout state
  const [confirmPlan, setConfirmPlan] = useState<SubscriptionPlan | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<string>('Pago Móvil');
  const [paymentReference, setPaymentReference] = useState<string>('');

  const assignedBarber = useMemo(
    () =>
      state.professionals.find((p) => p.id === activeClient.preferredBarberId) ??
      state.professionals[0],
    [activeClient.preferredBarberId, state.professionals]
  );

  const activeServices = useMemo(
    () => state.services.filter((s) => s.active),
    [state.services]
  );

  const categories = useMemo(() => {
    const cats = Array.from(new Set(activeServices.map((s) => s.category)));
    return ['Todos', ...cats];
  }, [activeServices]);

  const filteredServices = useMemo(() => {
    return activeServices.filter((s) => {
      const matchesCat = selectedCategory === 'Todos' || s.category === selectedCategory;
      const q = search.trim().toLowerCase();
      const matchesQuery =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [activeServices, search, selectedCategory]);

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
          a.clientId === activeClient.id &&
          a.coverageType === 'membresia' &&
          a.status !== 'completado' &&
          a.status !== 'cancelado'
      ).length,
    [activeClient.id, state.appointments]
  );

  const hasMatchingMembership = Boolean(
    activeClient.subscription &&
      activeClient.subscription.status === 'activa' &&
      (!activeClient.subscription.preferredBarberId ||
        activeClient.subscription.preferredBarberId === assignedBarber?.id)
  );

  const membershipCreditsLeft =
    hasMatchingMembership && activeClient.subscription
      ? Math.max(0, activeClient.subscription.cutsRemaining - pendingMembershipBookings)
      : 0;

  const openScheduleForService = (srv: ServiceItem) => {
    setBookingService(srv);
    setSelectedDate(getTodayISO());
    setSelectedTime('');
    setShowDistantCalendar(false);
    setCoverageType(membershipCreditsLeft > 0 ? 'membresia' : 'tienda');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmBooking = () => {
    if (!bookingService || !assignedBarber || !selectedTime) return;
    const res = bookAppointment({
      clientId: activeClient.id,
      serviceId: bookingService.id,
      professionalId: assignedBarber.id,
      date: selectedDate,
      time: selectedTime,
      coverageType,
      source: 'cliente',
    });

    if (!res.ok) {
      pushToast({
        title: 'No se pudo agendar',
        description: res.error,
        variant: 'error',
      });
      return;
    }

    pushToast({
      title: '¡Cita agendada!',
      description: `${bookingService.name} con ${assignedBarber.name} · ${formatReadableDate(selectedDate)} ${selectedTime}`,
      variant: 'success',
    });
    setBookingService(null);
    setSelectedTime('');
    onBookingCompleted();
  };

  const handleActivatePlan = () => {
    if (!confirmPlan || !assignedBarber) return;
    const res = subscribeClientToPlan(
      activeClient.id,
      confirmPlan.id,
      assignedBarber.id,
      paymentMethod,
      paymentReference
    );
    if (!res.ok) {
      pushToast({ title: 'Error', description: res.error, variant: 'error' });
      return;
    }
    if (res.data?.pending) {
      pushToast({
        title: 'Comprobante enviado a revisión',
        description: `${assignedBarber.name} validará tu ${paymentMethod} y activará tu membresía.`,
        variant: 'info',
      });
    } else {
      pushToast({
        title: `¡${confirmPlan.name} activada!`,
        description: `Pago con ${paymentMethod} registrado para ${assignedBarber.name}.`,
        variant: 'success',
      });
    }
    setPaymentReference('');
    setConfirmPlan(null);
  };

  const activeTabNormalized = subTab === 'bonos' ? 'suscripciones' : subTab;

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Assigned Barber Context Card */}
      {assignedBarber && (
        <section className="saas-card p-3.5 sm:p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src={assignedBarber.avatarUrl}
              alt={assignedBarber.name}
              className="h-12 w-12 rounded-2xl object-cover border border-[#E63D3A] shrink-0"
            />
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#9D9C98]">
                Agendando con tu barbero
              </p>
              <p className="text-sm sm:text-base font-extrabold text-[#131313] leading-snug">
                {assignedBarber.name}
              </p>
            </div>
          </div>
          <span className="rounded-full bg-[#F2F2F2] border border-[#DAD9D4] px-3 py-1 text-xs font-bold text-[#131313] shrink-0">
            Fijo
          </span>
        </section>
      )}

      {/* Segmented Pill Bar */}
      <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-white p-1.5 shadow-xs border border-[#DAD9D4]">
        {(
          [
            { id: 'servicios', label: 'Servicios' },
            { id: 'suscripciones', label: 'Membresías ($15 / $25)' },
          ] as const
        ).map((tab) => {
          const active = activeTabNormalized === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setBookingService(null);
                onSubTabChange(tab.id);
              }}
              className={`rounded-xl min-h-[44px] text-xs sm:text-sm font-extrabold transition-all ${
                active
                  ? 'bg-[#131313] text-white shadow-xs'
                  : 'text-[#9D9C98] hover:text-[#131313]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: SERVICES + IN-PLACE SCHEDULING */}
      {activeTabNormalized === 'servicios' && bookingService && assignedBarber && (
        <div className="saas-card p-4 sm:p-5 space-y-4 animate-fade-in">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setBookingService(null)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#F2F2F2] border border-[#DAD9D4] px-3 py-1.5 text-xs font-extrabold text-[#131313] hover:border-[#131313]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Volver a servicios
            </button>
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
          </div>

          {/* Chosen Service + Mascot Summary */}
          <div className="rounded-2xl bg-[#F2F2F2] border border-[#DAD9D4] p-3.5 flex items-center gap-3.5">
            <img
              src={bookingService.imageUrl}
              alt={bookingService.name}
              className="h-16 w-20 rounded-xl object-cover shrink-0 bg-white"
            />
            <div className="flex-1 space-y-0.5">
              <p className="text-sm sm:text-base font-extrabold text-[#131313] whitespace-nowrap">
                {bookingService.name}
              </p>
              <p className="text-xs sm:text-sm text-[#9D9C98]">
                Con <strong>{assignedBarber.name}</strong> ·{' '}
                <strong className="text-[#131313]">
                  {formatCurrency(bookingService.price, state.config.currencySymbol)}
                </strong>
              </p>
            </div>
          </div>

          {showDistantCalendar && (
            <div className="rounded-2xl bg-[#DAD9D4]/55 border border-[#DAD9D4] p-3.5 space-y-2 animate-fade-in">
              <label
                htmlFor="service-distant-date"
                className="text-xs font-extrabold uppercase tracking-wider text-[#131313] block"
              >
                Elige cualquier fecha futura en calendario
              </label>
              <input
                id="service-distant-date"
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

          {/* Day Strip */}
          <div className="rounded-[20px] bg-[#131313] p-4 text-white space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#DAD9D4]">
                {formatReadableDate(selectedDate)} ({selectedDate})
              </span>
              <Calendar className="h-4 w-4 text-[#E63D3A]" />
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
                    className={`flex flex-col items-center justify-center rounded-2xl min-w-[64px] px-3 py-2.5 transition-all ${
                      isClosed
                        ? 'opacity-35 cursor-not-allowed bg-white/5'
                        : isSelected
                          ? 'bg-[#E63D3A] text-white shadow-md'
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

          {/* Time Grid */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-3.5 text-xs text-[#9D9C98] px-1">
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

            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
              {allSlots.map((slot) => {
                const check = isSlotAvailable(
                  assignedBarber.id,
                  selectedDate,
                  slot,
                  bookingService.durationMinutes,
                  { clientId: activeClient.id }
                );
                const isSelected = selectedTime === slot;

                return (
                  <button
                    key={slot}
                    type="button"
                    disabled={!check.available}
                    title={check.reason}
                    onClick={() => setSelectedTime(slot)}
                    className={`rounded-2xl border px-2 min-h-[46px] text-sm font-extrabold transition-all ${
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
          </div>

          {/* Payment Method */}
          <div className="space-y-2.5 pt-2 border-t border-[#DAD9D4]">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#9D9C98]">
              Forma de pago
            </p>

            {membershipCreditsLeft > 0 && (
              <button
                type="button"
                onClick={() => setCoverageType('membresia')}
                className={`w-full flex items-center justify-between rounded-2xl border p-3.5 text-left transition-all ${
                  coverageType === 'membresia'
                    ? 'border-[#131313] bg-[#DAD9D4]/45'
                    : 'border-[#DAD9D4] bg-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Sparkles className="h-5 w-5 text-[#E63D3A]" />
                  <div>
                    <p className="text-sm font-extrabold text-[#131313]">
                      Usar corte de {activeClient.subscription?.planName}
                    </p>
                    <p className="text-xs text-[#9D9C98]">
                      Te quedan {membershipCreditsLeft} cortes con {assignedBarber.name}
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
              className={`w-full flex items-center justify-between rounded-2xl border p-3.5 text-left transition-all ${
                coverageType === 'tienda'
                  ? 'border-[#131313] bg-[#DAD9D4]/45'
                  : 'border-[#DAD9D4] bg-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <CreditCard className="h-5 w-5 text-[#131313]" />
                <div>
                  <p className="text-sm font-extrabold text-[#131313]">Pago directo por servicio</p>
                  <p className="text-xs text-[#9D9C98]">
                    Suma +1 visita hacia tu corte #21 gratis al confirmar tu barbero
                  </p>
                </div>
              </div>
              <span className="text-base font-extrabold text-[#131313]">
                {formatCurrency(bookingService.price, state.config.currencySymbol)}
              </span>
            </button>
          </div>

          <button
            type="button"
            disabled={!selectedTime}
            onClick={handleConfirmBooking}
            className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#E63D3A] px-5 min-h-[48px] text-sm sm:text-base font-extrabold text-white shadow-sm hover:bg-[#cf3330] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <UserCheck className="h-5 w-5" />
            <span>
              {selectedTime
                ? `Confirmar cita (${selectedTime})`
                : 'Selecciona una hora disponible'}
            </span>
          </button>
        </div>
      )}

      {/* TAB 1: SERVICES CATALOG */}
      {activeTabNormalized === 'servicios' && !bookingService && (
        <div className="space-y-4">
          <div className="saas-card p-3.5 space-y-3">
            <div className="relative flex items-center">
              <Search className="absolute left-4 h-5 w-5 text-[#9D9C98] pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar corte fade, barba, facial..."
                className="w-full h-12 rounded-full border border-[#DAD9D4] bg-[#F2F2F2] pl-12 pr-4 text-sm sm:text-base text-[#131313] placeholder:text-[#9D9C98] focus:border-[#E63D3A] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full px-4 min-h-[38px] text-xs font-extrabold uppercase tracking-wide whitespace-nowrap transition-colors ${
                    selectedCategory === cat
                      ? 'bg-[#E63D3A] text-white shadow-xs'
                      : 'bg-[#F2F2F2] text-[#131313]/75 border border-[#DAD9D4] hover:border-[#131313]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {filteredServices.length === 0 ? (
            <div className="saas-card p-8 text-center">
              <p className="text-base font-bold text-[#131313]">Sin coincidencias</p>
              <p className="mt-1 text-sm text-[#9D9C98]">
                Prueba otra palabra clave o categoría.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {filteredServices.map((srv) => (
                <article key={srv.id} className="saas-card overflow-hidden flex flex-col sm:flex-row">
                  <img
                    src={srv.imageUrl}
                    alt={srv.name}
                    className="h-48 sm:h-auto sm:w-48 object-cover shrink-0 bg-[#F2F2F2]"
                  />
                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold uppercase tracking-wider text-[#E63D3A]">
                          {srv.category}
                        </span>
                        <span className="rounded-2xl bg-[#131313] px-3 py-1 text-base font-extrabold text-white shrink-0">
                          {formatCurrency(srv.price, state.config.currencySymbol)}
                        </span>
                      </div>
                      <h3 className="text-base sm:text-lg font-extrabold text-[#131313] leading-snug">
                        {srv.name}
                      </h3>
                      <p className="text-sm text-[#131313]/75 leading-relaxed">
                        {srv.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-end pt-3 border-t border-[#DAD9D4]/70">
                      <button
                        type="button"
                        onClick={() => openScheduleForService(srv)}
                        className="w-full sm:w-auto rounded-2xl bg-[#E63D3A] px-5 min-h-[44px] text-sm font-extrabold text-white hover:bg-[#cf3330] transition-colors"
                      >
                        Agendar cita
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: MEMBERSHIPS ($15 / $25 VIP with Assigned Barber) */}
      {activeTabNormalized === 'suscripciones' && (
        <div className="space-y-4">
          <div className="saas-card p-4 flex items-start gap-3 text-xs sm:text-sm text-[#131313] border border-[#DAD9D4]">
            <ShieldCheck className="h-5 w-5 text-[#E63D3A] shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>Totalmente opcional:</strong> puedes pagar por cada cita suelta o activar una
              membresía mensual directa con{' '}
              <strong>{assignedBarber?.name ?? 'tu barbero'}</strong>. Si cambias de barbero en el
              futuro, los beneficios del plan permanecen sujetos a tu barbero afiliado.
            </p>
          </div>

          {activeClient.subscription && activeClient.subscription.status === 'activa' && (
            <div className="rounded-[20px] bg-[#131313] p-5 text-white shadow-sm space-y-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2.5">
                  <Crown className="h-5 w-5 text-[#E63D3A]" />
                  <span className="text-base font-extrabold">
                    {activeClient.subscription.planName}
                  </span>
                </div>
                <span className="rounded-full bg-[#E63D3A] px-3 py-1 text-xs font-extrabold text-white">
                  {activeClient.subscription.cutsRemaining} / {activeClient.subscription.cutsIncluded}{' '}
                  cortes restantes
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#DAD9D4]">
                Barbero afiliado:{' '}
                <strong className="text-white">
                  {activeClient.subscription.preferredBarberName ?? assignedBarber?.name}
                </strong>{' '}
                · Próxima renovación: {activeClient.subscription.nextRenewalAt}
              </p>
            </div>
          )}

          {state.plans
            .filter((p) => p.active)
            .map((plan) => {
              const isCurrent =
                activeClient.subscription?.status === 'activa' &&
                activeClient.subscription.planId === plan.id;
              const isVip = plan.priceMonthly >= 25;

              return (
                <div
                  key={plan.id}
                  className={`saas-card p-5 sm:p-6 space-y-4 ${
                    isVip ? 'border-2 border-[#131313]' : 'border border-[#DAD9D4]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      {plan.badge && (
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold mb-2 ${
                            isVip
                              ? 'bg-[#131313] text-white'
                              : 'bg-[#E63D3A]/12 text-[#E63D3A]'
                          }`}
                        >
                          {plan.badge}
                        </span>
                      )}
                      <h3 className="text-xl font-extrabold text-[#131313]">{plan.name}</h3>
                    </div>
                    <div className="text-right">
                      <p className="text-3xl font-extrabold text-[#131313]">
                        {formatCurrency(plan.priceMonthly, state.config.currencySymbol)}
                      </p>
                      <p className="text-xs font-semibold text-[#9D9C98]">al mes (USD)</p>
                    </div>
                  </div>

                  <ul className="space-y-2.5">
                    {plan.benefits.map((b) => (
                      <li key={b} className="flex items-center gap-2.5 text-sm text-[#131313]/85">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F2F2F2] text-[#E63D3A]">
                          <Check className="h-3.5 w-3.5" />
                        </span>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    disabled={isCurrent}
                    onClick={() => setConfirmPlan(plan)}
                    className={`w-full rounded-2xl min-h-[48px] text-base font-extrabold transition-all ${
                      isCurrent
                        ? 'bg-[#22A66F]/15 text-[#15803D] cursor-default'
                        : isVip
                          ? 'bg-[#131313] text-white hover:bg-[#E63D3A]'
                          : 'bg-[#E63D3A] text-white hover:bg-[#cf3330] shadow-sm'
                    }`}
                  >
                    {isCurrent
                      ? 'Plan activo este mes'
                      : `Elegir ${plan.name} (${formatCurrency(plan.priceMonthly, state.config.currencySymbol)}/mes)`}
                  </button>
                </div>
              );
            })}
        </div>
      )}

      {/* Payment Gateway Modal */}
      <Modal
        open={Boolean(confirmPlan)}
        onClose={() => setConfirmPlan(null)}
        title="Pasarela de pago · Membresía"
        subtitle={
          assignedBarber
            ? `Beneficiario directo: ${assignedBarber.name}`
            : undefined
        }
      >
        {confirmPlan && assignedBarber && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-[#131313] text-white p-4 flex items-center justify-between">
              <div>
                <p className="text-base font-extrabold">{confirmPlan.name}</p>
                <p className="text-xs text-[#DAD9D4]">
                  {confirmPlan.includedCutsPerMonth} servicios mensuales con {assignedBarber.name}
                </p>
              </div>
              <p className="text-2xl font-extrabold text-[#E63D3A]">
                {formatCurrency(confirmPlan.priceMonthly, state.config.currencySymbol)}/mes
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-extrabold uppercase tracking-wider text-[#9D9C98] block">
                Método de pago
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: 'Pago Móvil', icon: <Smartphone className="h-4 w-4" /> },
                  { label: 'Zelle', icon: <CreditCard className="h-4 w-4" /> },
                  { label: 'Tarjeta USD', icon: <CreditCard className="h-4 w-4" /> },
                  { label: 'Binance Pay', icon: <ShieldCheck className="h-4 w-4" /> },
                ].map((m) => (
                  <button
                    key={m.label}
                    type="button"
                    onClick={() => setPaymentMethod(m.label)}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-bold transition-all ${
                      paymentMethod === m.label
                        ? 'border-[#131313] bg-[#131313] text-white'
                        : 'border-[#DAD9D4] bg-white text-[#131313]'
                    }`}
                  >
                    {m.icon}
                    <span>{m.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {paymentMethod !== 'Tarjeta USD' && (
              <div className="rounded-2xl bg-[#F2F2F2] border border-[#DAD9D4] p-3.5 space-y-2">
                <label className="text-xs font-extrabold text-[#131313] block">
                  Número de referencia / comprobante ({paymentMethod})
                </label>
                <input
                  type="text"
                  value={paymentReference}
                  onChange={(e) => setPaymentReference(e.target.value)}
                  placeholder="Ej: 849201 o código de confirmación"
                  className="w-full rounded-xl border border-[#DAD9D4] bg-white px-3 min-h-[42px] text-sm font-semibold text-[#131313]"
                />
                <p className="text-[11px] text-[#9D9C98]">
                  Tu pago quedará en revisión y {assignedBarber.name} activará tus cortes al verificar la referencia.
                </p>
              </div>
            )}

            <div className="flex gap-2 justify-end pt-1">
              <button
                type="button"
                onClick={() => setConfirmPlan(null)}
                className="rounded-xl px-4 min-h-[44px] text-sm font-semibold text-[#9D9C98] hover:text-[#131313]"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleActivatePlan}
                className="rounded-xl bg-[#E63D3A] px-5 min-h-[44px] text-sm font-extrabold text-white hover:bg-[#cf3330]"
              >
                {paymentMethod === 'Tarjeta USD'
                  ? `Pagar ${formatCurrency(confirmPlan.priceMonthly, state.config.currencySymbol)} ahora`
                  : `Enviar comprobante (${formatCurrency(confirmPlan.priceMonthly, state.config.currencySymbol)})`}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
