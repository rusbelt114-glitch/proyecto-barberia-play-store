import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  Clock,
  Crown,
  QrCode,
  Search,
  Sparkles,
  Ticket,
} from 'lucide-react';
import { useBarberStore } from '../../store/BarberStoreContext';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/Modal';
import type { SubscriptionPlan, VoucherTemplate } from '../../types/domain';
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
  const { state, activeClient, subscribeClientToPlan, purchaseVoucher } = useBarberStore();
  const { pushToast } = useToast();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');
  const [confirmPlan, setConfirmPlan] = useState<SubscriptionPlan | null>(null);
  const [confirmVoucher, setConfirmVoucher] = useState<VoucherTemplate | null>(null);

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

  const handleActivatePlan = () => {
    if (!confirmPlan) return;
    const res = subscribeClientToPlan(activeClient.id, confirmPlan.id);
    if (!res.ok) {
      pushToast({ title: 'Error', description: res.error, variant: 'error' });
      return;
    }
    pushToast({
      title: `¡${confirmPlan.name} activada!`,
      description: `Se acreditaron ${confirmPlan.includedCutsPerMonth} ${state.config.unitLabelPlural} y se actualizó el panel administrativo.`,
      variant: 'success',
    });
    setConfirmPlan(null);
  };

  const handleBuyVoucher = () => {
    if (!confirmVoucher) return;
    const res = purchaseVoucher(activeClient.id, confirmVoucher.id);
    if (!res.ok) {
      pushToast({ title: 'Error', description: res.error, variant: 'error' });
      return;
    }
    pushToast({
      title: 'Bono prepagado adquirido',
      description: `${confirmVoucher.name} con ${confirmVoucher.totalUses} usos disponible en tu cuenta.`,
      variant: 'success',
    });
    setConfirmVoucher(null);
  };

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Segmented Pill Bar */}
      <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-white p-1.5 shadow-xs border border-[#111318]/10">
        {(
          [
            { id: 'servicios', label: 'Servicios' },
            { id: 'suscripciones', label: 'Suscripciones' },
            { id: 'bonos', label: 'Bonos' },
          ] as const
        ).map((tab) => {
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSubTabChange(tab.id)}
              className={`rounded-xl min-h-[44px] text-xs sm:text-sm font-extrabold transition-all ${
                active
                  ? 'bg-[#FACC15] text-[#111318] shadow-xs'
                  : 'text-[#111318]/70 hover:text-[#111318]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: SERVICES */}
      {subTab === 'servicios' && (
        <div className="space-y-4">
          <div className="relative flex items-center">
            <Search className="absolute left-4 h-5 w-5 text-[#111318]/45 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar corte, barba o tratamiento..."
              className="w-full h-12 rounded-full border border-[#111318]/15 bg-white pl-12 pr-12 text-sm sm:text-base text-[#111318] placeholder:text-[#111318]/45 shadow-xs focus:border-[#FACC15] focus:ring-2 focus:ring-[#FACC15]/30 focus:outline-none"
            />
            <span className="absolute right-4 text-[#111318]/65">
              <QrCode className="h-5 w-5" />
            </span>
          </div>

          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-4 min-h-[40px] text-xs sm:text-sm font-extrabold uppercase tracking-wide whitespace-nowrap transition-colors ${
                  selectedCategory === cat
                    ? 'bg-[#111318] text-[#FACC15] shadow-xs'
                    : 'bg-white text-[#111318]/75 border border-[#111318]/12 hover:border-[#FACC15]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {filteredServices.length === 0 ? (
            <div className="saas-card p-8 text-center">
              <p className="text-base font-bold text-[#111318]">Sin coincidencias</p>
              <p className="mt-1 text-sm text-[#111318]/60">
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
                    className="h-44 sm:h-auto sm:w-44 object-cover shrink-0"
                  />
                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="text-xs font-extrabold uppercase tracking-wider text-[#CA8A04]">
                            {srv.category}
                          </span>
                          <h3 className="mt-0.5 text-lg font-extrabold text-[#111318]">
                            {srv.name}
                          </h3>
                        </div>
                        <span className="rounded-2xl bg-[#111318] px-3 py-1.5 text-base font-extrabold text-[#FACC15] shrink-0">
                          {formatCurrency(srv.price, state.config.currencySymbol)}
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-[#111318]/70 leading-relaxed">
                        {srv.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-[#111318]/8">
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#111318]/65">
                        <Clock className="h-4 w-4 text-[#CA8A04]" />
                        {srv.durationMinutes} min
                      </span>
                      <button
                        type="button"
                        onClick={() => onBookService(srv.id)}
                        className="rounded-2xl bg-[#FACC15] px-5 min-h-[44px] text-sm font-extrabold text-[#111318] hover:bg-[#EAB308] transition-colors"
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

      {/* TAB 2: SUBSCRIPTIONS */}
      {subTab === 'suscripciones' && (
        <div className="space-y-4">
          {activeClient.subscription && activeClient.subscription.status === 'activa' && (
            <div className="rounded-[20px] bg-[#111318] border border-[#FACC15] p-5 text-white shadow-sm">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2.5">
                  <Crown className="h-5 w-5 text-[#FACC15]" />
                  <span className="text-base font-extrabold">
                    Tu membresía: {activeClient.subscription.planName}
                  </span>
                </div>
                <span className="rounded-full bg-[#FACC15] px-3 py-1 text-xs font-extrabold text-[#111318]">
                  {activeClient.subscription.cutsRemaining} / {activeClient.subscription.cutsIncluded}{' '}
                  disponibles
                </span>
              </div>
              <p className="mt-1.5 text-sm text-white/85">
                Próxima renovación automática simulada: {activeClient.subscription.nextRenewalAt}
              </p>
            </div>
          )}

          {state.plans
            .filter((p) => p.active)
            .map((plan) => {
              const isCurrent =
                activeClient.subscription?.status === 'activa' &&
                activeClient.subscription.planId === plan.id;

              return (
                <div
                  key={plan.id}
                  className={`saas-card p-5 sm:p-6 space-y-4 ${
                    plan.priceMonthly === 29 ? 'ring-2 ring-[#FACC15]' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      {plan.badge && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF9C3] px-3 py-1 text-xs font-extrabold text-[#111318] mb-2">
                          <Sparkles className="h-3.5 w-3.5 text-[#CA8A04]" />
                          {plan.badge}
                        </span>
                      )}
                      <h3 className="text-xl font-extrabold text-[#111318]">{plan.name}</h3>
                    </div>
                    <div className="text-right">
                      <p className="text-3xl font-extrabold text-[#111318]">
                        {formatCurrency(plan.priceMonthly, state.config.currencySymbol)}
                      </p>
                      <p className="text-xs font-semibold text-[#111318]/55">al mes</p>
                    </div>
                  </div>

                  <ul className="space-y-2.5">
                    {plan.benefits.map((b) => (
                      <li key={b} className="flex items-center gap-2.5 text-sm text-[#111318]/85">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FEF9C3] text-[#111318]">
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
                        : 'bg-[#FACC15] text-[#111318] hover:bg-[#EAB308] shadow-sm'
                    }`}
                  >
                    {isCurrent
                      ? 'Membresía activa actualmente'
                      : `Contratar ${plan.name} (${formatCurrency(plan.priceMonthly, state.config.currencySymbol)}/mes)`}
                  </button>
                </div>
              );
            })}
        </div>
      )}

      {/* TAB 3: VOUCHERS */}
      {subTab === 'bonos' && (
        <div className="space-y-4">
          {activeClient.vouchers.length > 0 && (
            <div className="space-y-2.5">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#111318]/60 px-1">
                Tus bonos vigentes
              </h3>
              {activeClient.vouchers.map((v) => {
                const pct = Math.round((v.remainingUses / v.totalUses) * 100);
                return (
                  <div key={v.id} className="saas-card p-5 space-y-3 border-[#FACC15]/60">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <Ticket className="h-5 w-5 text-[#CA8A04]" />
                        <p className="text-base font-extrabold text-[#111318]">{v.name}</p>
                      </div>
                      <span className="rounded-full bg-[#FEF9C3] px-3 py-1 text-xs font-extrabold text-[#111318]">
                        {v.remainingUses} / {v.totalUses} usos
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-[#111318]/8 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#FACC15] transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs sm:text-sm text-[#111318]/65">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-4 w-4" />
                        Vigente hasta {v.expiresAt}
                      </span>
                      <span>Adquirido: {v.purchasedAt}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#111318]/60 px-1">
              Bonos prepagados disponibles
            </h3>
            {state.voucherTemplates
              .filter((t) => t.active)
              .map((tpl) => (
                <div key={tpl.id} className="saas-card p-5 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h4 className="text-lg font-extrabold text-[#111318]">{tpl.name}</h4>
                      <p className="mt-1 text-sm text-[#111318]/70">{tpl.description}</p>
                    </div>
                    <span className="text-xl font-extrabold text-[#111318] shrink-0">
                      {formatCurrency(tpl.price, state.config.currencySymbol)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-[#111318]/8 text-sm">
                    <span className="text-[#111318]/65 font-medium">
                      {tpl.totalUses} sesiones · {tpl.validityDays} días
                    </span>
                    <button
                      type="button"
                      onClick={() => setConfirmVoucher(tpl)}
                      className="rounded-2xl bg-[#FACC15] px-5 min-h-[44px] font-extrabold text-[#111318] hover:bg-[#EAB308] transition-colors"
                    >
                      Adquirir bono
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Simulated Subscription Activation Modal */}
      <Modal
        open={Boolean(confirmPlan)}
        onClose={() => setConfirmPlan(null)}
        title="Confirmar alta de membresía"
        subtitle="Simulación comercial sin cobro real"
      >
        {confirmPlan && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-[#FEF9C3]/75 border border-[#FACC15]/50 p-4 space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-base font-extrabold text-[#111318]">{confirmPlan.name}</p>
                <p className="text-xl font-extrabold text-[#111318]">
                  {formatCurrency(confirmPlan.priceMonthly, state.config.currencySymbol)}/mes
                </p>
              </div>
              <p className="text-sm text-[#111318]/75">
                Se activará inmediatamente para <strong>{activeClient.name}</strong> y sumará al MRR
                del panel administrativo.
              </p>
            </div>
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setConfirmPlan(null)}
                className="rounded-xl px-4 min-h-[44px] text-sm font-semibold text-[#111318]/70 hover:bg-[#F7F7F5]"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleActivatePlan}
                className="rounded-xl bg-[#FACC15] px-5 min-h-[44px] text-sm font-extrabold text-[#111318] hover:bg-[#EAB308]"
              >
                Activar membresía ahora
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Simulated Voucher Purchase Modal */}
      <Modal
        open={Boolean(confirmVoucher)}
        onClose={() => setConfirmVoucher(null)}
        title="Adquirir bono prepagado"
        subtitle="Simulación local de saldo y vigencia"
      >
        {confirmVoucher && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-[#F7F7F5] p-4 space-y-1.5">
              <p className="text-base font-extrabold text-[#111318]">{confirmVoucher.name}</p>
              <p className="text-sm text-[#111318]/75">
                Incluye {confirmVoucher.totalUses} usos válidos durante {confirmVoucher.validityDays} días.
              </p>
              <p className="text-lg font-extrabold text-[#111318] pt-1">
                Total simulado: {formatCurrency(confirmVoucher.price, state.config.currencySymbol)}
              </p>
            </div>
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setConfirmVoucher(null)}
                className="rounded-xl px-4 min-h-[44px] text-sm font-semibold text-[#111318]/70 hover:bg-[#F7F7F5]"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleBuyVoucher}
                className="rounded-xl bg-[#FACC15] px-5 min-h-[44px] text-sm font-extrabold text-[#111318] hover:bg-[#EAB308]"
              >
                Confirmar bono
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
