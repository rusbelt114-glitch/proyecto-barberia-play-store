import React, { useState } from 'react';
import { Check, Crown, Edit2, Plus, Target, TrendingUp } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useBarberStore } from '../../store/BarberStoreContext';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/Modal';
import type { SubscriptionPlan } from '../../types/domain';
import { formatCurrency } from '../../utils/financeUtils';

export const AdminSubscriptionsView: React.FC = () => {
  const { state, metrics, upsertPlan, updateConfig } = useBarberStore();
  const { pushToast } = useToast();

  const [goalInput, setGoalInput] = useState(String(state.config.monthlyRevenueGoal));
  const [editingPlan, setEditingPlan] = useState<SubscriptionPlan | null>(null);
  const [planModalOpen, setPlanModalOpen] = useState(false);

  const [planName, setPlanName] = useState('');
  const [planPrice, setPlanPrice] = useState('29');
  const [planCuts, setPlanCuts] = useState('2');
  const [planDiscount, setPlanDiscount] = useState('5');
  const [planBenefitsText, setPlanBenefitsText] = useState('');

  const openCreatePlan = () => {
    setEditingPlan(null);
    setPlanName('Plan Club Pro');
    setPlanPrice('39');
    setPlanCuts('3');
    setPlanDiscount('10');
    setPlanBenefitsText('Tres servicios mensuales\nReserva prioritaria\n10 % de descuento en productos');
    setPlanModalOpen(true);
  };

  const openEditPlan = (plan: SubscriptionPlan) => {
    setEditingPlan(plan);
    setPlanName(plan.name);
    setPlanPrice(String(plan.priceMonthly));
    setPlanCuts(String(plan.includedCutsPerMonth));
    setPlanDiscount(String(plan.discountPercent));
    setPlanBenefitsText(plan.benefits.join('\n'));
    setPlanModalOpen(true);
  };

  const handleSavePlan = (e: React.FormEvent) => {
    e.preventDefault();
    const benefits = planBenefitsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    upsertPlan({
      id: editingPlan?.id,
      name: planName.trim(),
      priceMonthly: Math.max(1, Number(planPrice) || 29),
      includedCutsPerMonth: Math.max(1, Number(planCuts) || 2),
      discountPercent: Math.max(0, Number(planDiscount) || 0),
      priorityBooking: true,
      benefits: benefits.length > 0 ? benefits : ['Beneficios del club'],
      badge: editingPlan?.badge ?? 'Personalizado',
      active: editingPlan?.active ?? true,
    });

    pushToast({
      title: editingPlan ? 'Plan actualizado' : 'Nuevo plan creado',
      description: 'Los cambios ya son visibles en el catálogo del cliente.',
      variant: 'success',
    });
    setPlanModalOpen(false);
  };

  const goalPct = Math.min(
    100,
    Math.round((metrics.mrr / Math.max(1, state.config.monthlyRevenueGoal)) * 100)
  );

  const chartSeries = state.historicalMetrics.map((m, idx) =>
    idx === state.historicalMetrics.length - 1
      ? { ...m, mrr: metrics.mrr, subscribers: metrics.activeSubscribers }
      : m
  );

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-[#20232D]">Gestión de Suscripciones</h1>
          <p className="text-xs text-[#20232D]/60">
            Ingresos recurrentes, renovaciones, metas financieras y edición de planes.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreatePlan}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#4655A5] px-4 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[#303D83]"
        >
          <Plus className="h-4 w-4" />
          Crear plan
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="saas-card p-4">
          <p className="text-xs text-[#20232D]/60">Ingresos recurrentes (MRR)</p>
          <p className="mt-1 text-2xl font-extrabold text-[#303D83]">
            {formatCurrency(metrics.mrr, state.config.currencySymbol)}
          </p>
        </div>
        <div className="saas-card p-4">
          <p className="text-xs text-[#20232D]/60">Suscriptores activos</p>
          <p className="mt-1 text-2xl font-extrabold text-[#20232D]">
            {metrics.activeSubscribers}
          </p>
        </div>
        <div className="saas-card p-4">
          <p className="text-xs text-[#20232D]/60">Renovaciones del mes</p>
          <p className="mt-1 text-2xl font-extrabold text-[#22A66F]">
            {metrics.renewalsThisMonth}
          </p>
        </div>
        <div className="saas-card p-4">
          <p className="text-xs text-[#20232D]/60">Cancelaciones</p>
          <p className="mt-1 text-2xl font-extrabold text-[#DC5252]">
            {metrics.cancellationsThisMonth}
          </p>
        </div>
      </div>

      {/* Monthly Chart + Goal */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="saas-card p-4 sm:p-5 lg:col-span-8 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-[#20232D]">
              Suscriptores e Ingresos Mensuales
            </h2>
            <TrendingUp className="h-4 w-4 text-[#4655A5]" />
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartSeries} margin={{ top: 10, right: 10, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8EBFA" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="mrr" name="MRR (€)" fill="#4655A5" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="saas-card p-5 lg:col-span-4 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Target className="h-5 w-5 text-[#4655A5]" />
              <h2 className="text-sm font-extrabold text-[#20232D]">Meta financiera MRR</h2>
            </div>
            <p className="text-3xl font-extrabold text-[#303D83]">{goalPct}%</p>
            <div className="h-2.5 w-full rounded-full bg-[#F5F6FA] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#22A66F] transition-all"
                style={{ width: `${goalPct}%` }}
              />
            </div>
            <p className="text-xs text-[#20232D]/65">
              Actual: <strong>{formatCurrency(metrics.mrr, state.config.currencySymbol)}</strong> de{' '}
              <strong>
                {formatCurrency(state.config.monthlyRevenueGoal, state.config.currencySymbol)}
              </strong>
            </p>
          </div>

          <div className="space-y-2 pt-3 border-t border-[#20232D]/8">
            <label className="text-[11px] font-bold text-[#20232D]/70">
              Ajustar meta mensual ({state.config.currencySymbol})
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                value={goalInput}
                onChange={(e) => setGoalInput(e.target.value)}
                className="w-full rounded-xl border border-[#20232D]/12 px-3 py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={() => {
                  updateConfig({ monthlyRevenueGoal: Math.max(500, Number(goalInput) || 5000) });
                  pushToast({ title: 'Meta actualizada', variant: 'success' });
                }}
                className="rounded-xl bg-[#E8EBFA] px-3 py-1.5 text-xs font-bold text-[#303D83]"
              >
                Guardar
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Plans Editor */}
      <section className="space-y-3">
        <h2 className="text-sm font-extrabold text-[#20232D]">Planes y beneficios configurados</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {state.plans.map((plan) => (
            <div key={plan.id} className="saas-card p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8EBFA] text-[#303D83]">
                    <Crown className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="text-base font-extrabold text-[#20232D]">{plan.name}</h3>
                    <p className="text-xs text-[#20232D]/60">
                      {plan.includedCutsPerMonth} servicios/mes · {plan.discountPercent}% dto. tienda
                    </p>
                  </div>
                </div>
                <span className="text-lg font-extrabold text-[#303D83]">
                  {formatCurrency(plan.priceMonthly, state.config.currencySymbol)}/mes
                </span>
              </div>

              <ul className="space-y-1.5">
                {plan.benefits.map((b) => (
                  <li key={b} className="flex items-center gap-2 text-xs text-[#20232D]/75">
                    <Check className="h-3.5 w-3.5 text-[#22A66F]" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>

              <div className="flex justify-end pt-2 border-t border-[#20232D]/6">
                <button
                  type="button"
                  onClick={() => openEditPlan(plan)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#F5F6FA] px-3.5 py-1.5 text-xs font-bold text-[#303D83] hover:bg-[#E8EBFA]"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                  Editar plan
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <Modal
        open={planModalOpen}
        onClose={() => setPlanModalOpen(false)}
        title={editingPlan ? 'Editar plan de suscripción' : 'Crear plan de suscripción'}
      >
        <form onSubmit={handleSavePlan} className="space-y-3">
          <div>
            <label className="text-xs font-bold">Nombre del plan</label>
            <input
              type="text"
              required
              value={planName}
              onChange={(e) => setPlanName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#20232D]/12 px-3 py-2 text-xs"
            />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-xs font-bold">Precio mensual</label>
              <input
                type="number"
                required
                value={planPrice}
                onChange={(e) => setPlanPrice(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#20232D]/12 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold">Servicios/mes</label>
              <input
                type="number"
                required
                value={planCuts}
                onChange={(e) => setPlanCuts(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#20232D]/12 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold">% Descuento</label>
              <input
                type="number"
                value={planDiscount}
                onChange={(e) => setPlanDiscount(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#20232D]/12 px-3 py-2 text-xs"
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-bold">Beneficios (uno por línea)</label>
            <textarea
              rows={3}
              value={planBenefitsText}
              onChange={(e) => setPlanBenefitsText(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#20232D]/12 px-3 py-2 text-xs"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setPlanModalOpen(false)}
              className="rounded-xl px-4 py-2 text-xs font-semibold text-[#20232D]/70"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#4655A5] px-5 py-2 text-xs font-bold text-white"
            >
              Guardar plan
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
