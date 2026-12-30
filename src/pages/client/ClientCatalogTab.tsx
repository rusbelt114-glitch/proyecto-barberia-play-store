import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Clock,
  CreditCard,
  Crown,
  Search,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { useBarberStore } from '../../store/BarberStoreContext';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/Modal';
import type { SubscriptionPlan } from '../../types/domain';
import { formatCurrency } from '../../utils/financeUtils';

export type CatalogSubTab = 'servicios' | 'suscripciones' | 'bonos';

interface ClientCatalogTabProps {
  subTab: CatalogSubTab;
  onSubTabChange: (tab: CatalogSubTab) => void;
  onBookService: (serviceId: string) => void;
}

export const ClientCatalogTab: React.FC<ClientCatalogTabProps> = ({
  subTab,
  onSubTabChange,
  onBookService,
}) => {
  const { state, activeClient, subscribeClientToPlan } = useBarberStore();
  const { pushToast } = useToast();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');
  const [confirmPlan, setConfirmPlan] = useState<SubscriptionPlan | null>(null);
  const [selectedPlanBarberId, setSelectedPlanBarberId] = useState<string>(
    activeClient.preferredBarberId ?? state.professionals[0]?.id ?? ''
  );
  const [paymentMethod, setPaymentMethod] = useState<string>('Pago Móvil');

  const activeServices = useMemo(
    () => state.services.filter((s) => s.active),
    [state.services]
  );

  const availableBarbers = useMemo(
    () => state.professionals.filter((p) => p.available),
    [state.professionals]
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

  const openCheckoutForPlan = (plan: SubscriptionPlan) => {
    setSelectedPlanBarberId(
      activeClient.preferredBarberId ?? state.professionals[0]?.id ?? ''
    );
    setConfirmPlan(plan);
  };

  const handleActivatePlan = () => {
    if (!confirmPlan) return;
    const res = subscribeClientToPlan(
      activeClient.id,
      confirmPlan.id,
      selectedPlanBarberId,
      paymentMethod
    );
    if (!res.ok) {
      pushToast({ title: 'Error', description: res.error, variant: 'error' });
      return;
    }
    const barber = state.professionals.find((p) => p.id === selectedPlanBarberId);
    pushToast({
      title: `¡${confirmPlan.name} activada!`,
      description: `Pago con ${paymentMethod} registrado para ${
        barber?.name ?? 'tu barbero'
      }.`,
      variant: 'success',
    });
    setConfirmPlan(null);
  };

  const activeTabNormalized = subTab === 'bonos' ? 'suscripciones' : subTab;

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Segmented Pill Bar: Servicios | Membresías ($15 / $25 VIP) */}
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
              onClick={() => onSubTabChange(tab.id)}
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

      {/* TAB 1: SERVICES (with Cloud Barber Mascot performing every service) */}
      {activeTabNormalized === 'servicios' && (
        <div className="space-y-4">
          <div className="relative flex items-center">
            <Search className="absolute left-4 h-5 w-5 text-[#9D9C98] pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar corte fade, barba, facial..."
              className="w-full h-12 rounded-full border border-[#DAD9D4] bg-white pl-12 pr-4 text-sm sm:text-base text-[#131313] placeholder:text-[#9D9C98] shadow-xs focus:border-[#E63D3A] focus:ring-2 focus:ring-[#E63D3A]/20 focus:outline-none"
            />
          </div>

          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-4 min-h-[40px] text-xs sm:text-sm font-extrabold uppercase tracking-wide whitespace-nowrap transition-colors ${
                  selectedCategory === cat
                    ? 'bg-[#E63D3A] text-white shadow-xs'
                    : 'bg-white text-[#131313]/75 border border-[#DAD9D4] hover:border-[#131313]'
                }`}
              >
                {cat}
              </button>
            ))}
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
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="text-xs font-extrabold uppercase tracking-wider text-[#E63D3A]">
                            {srv.category}
                          </span>
                          <h3 className="mt-0.5 text-lg font-extrabold text-[#131313]">
                            {srv.name}
                          </h3>
                        </div>
                        <span className="rounded-2xl bg-[#131313] px-3 py-1.5 text-base font-extrabold text-white shrink-0">
                          {formatCurrency(srv.price, state.config.currencySymbol)}
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-[#131313]/75 leading-relaxed">
                        {srv.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-[#DAD9D4]/70">
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#9D9C98]">
                        <Clock className="h-4 w-4 text-[#E63D3A]" />
                        {srv.durationMinutes} min
                      </span>
                      <button
                        type="button"
                        onClick={() => onBookService(srv.id)}
                        className="rounded-2xl bg-[#E63D3A] px-5 min-h-[44px] text-sm font-extrabold text-white hover:bg-[#cf3330] transition-colors"
                      >
                        Reservar cita
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: MEMBERSHIPS ($15 / $25 VIP with Barber Loyalty Checkout) */}
      {activeTabNormalized === 'suscripciones' && (
        <div className="space-y-4">
          <div className="rounded-[20px] bg-[#DAD9D4]/60 border border-[#DAD9D4] p-4 flex items-start gap-3 text-xs sm:text-sm text-[#131313]">
            <ShieldCheck className="h-5 w-5 text-[#E63D3A] shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>Totalmente opcional:</strong> puedes pagar por cada cita suelta o elegir una
              membresía mensual directa con el barbero que prefieras. Si cambias de barbero durante
              el mes, los beneficios del plan permanecen sujetos a la regla de fidelidad con tu
              barbero asignado.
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
                Barbero asignado:{' '}
                <strong className="text-white">
                  {activeClient.subscription.preferredBarberName ?? 'Barbero principal'}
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
                    onClick={() => openCheckoutForPlan(plan)}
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
        subtitle="El monto va directo al barbero que elijas este mes"
      >
        {confirmPlan && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-[#131313] text-white p-4 flex items-center justify-between">
              <div>
                <p className="text-base font-extrabold">{confirmPlan.name}</p>
                <p className="text-xs text-[#DAD9D4]">
                  Incluye {confirmPlan.includedCutsPerMonth} servicios mensuales
                </p>
              </div>
              <p className="text-2xl font-extrabold text-[#E63D3A]">
                {formatCurrency(confirmPlan.priceMonthly, state.config.currencySymbol)}/mes
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-extrabold uppercase tracking-wider text-[#9D9C98] block">
                1. Barbero beneficiario de tu suscripción
              </label>
              <div className="grid grid-cols-2 gap-2">
                {availableBarbers.map((pro) => {
                  const chosen = selectedPlanBarberId === pro.id;
                  return (
                    <button
                      key={pro.id}
                      type="button"
                      onClick={() => setSelectedPlanBarberId(pro.id)}
                      className={`flex items-center gap-2.5 rounded-2xl border p-2.5 text-left transition-all ${
                        chosen
                          ? 'border-[#E63D3A] bg-[#E63D3A]/8'
                          : 'border-[#DAD9D4] bg-white'
                      }`}
                    >
                      <img
                        src={pro.avatarUrl}
                        alt={pro.name}
                        className="h-9 w-9 rounded-full object-cover shrink-0"
                      />
                      <span className="text-xs font-extrabold text-[#131313] leading-snug">
                        {pro.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl bg-[#F2F2F2] border border-[#DAD9D4] p-3 flex items-start gap-2.5 text-xs text-[#131313]">
              <AlertTriangle className="h-4 w-4 text-[#E63D3A] shrink-0 mt-0.5" />
              <span>
                <strong>Regla de fidelidad:</strong> Esta membresía se acredita a{' '}
                <strong>
                  {state.professionals.find((p) => p.id === selectedPlanBarberId)?.name ?? 'tu barbero'}
                </strong>
                . Si decides reservar con otro barbero distinto, los beneficios de este plan no
                serán válidos con el otro barbero.
              </span>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-extrabold uppercase tracking-wider text-[#9D9C98] block">
                2. Método de pago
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
                Pagar {formatCurrency(confirmPlan.priceMonthly, state.config.currencySymbol)} ahora
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
