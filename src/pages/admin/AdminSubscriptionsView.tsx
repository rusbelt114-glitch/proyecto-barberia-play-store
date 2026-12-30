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
  const [planPrice, setPlanPrice] = useState('15');
  const [planCuts, setPlanCuts] = useState('2');
  const [planDiscount, setPlanDiscount] = useState('0');
  const [planBenefitsText, setPlanBenefitsText] = useState('');

  const openCreatePlan = () => {
    setEditingPlan(null);
    setPlanName('Plan Mensual Especial');
    setPlanPrice('20');
    setPlanCuts('3');
    setPlanDiscount('5');
    setPlanBenefitsText('Tres cortes mensuales\nVálido con el barbero elegido\nPrioridad de turno');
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
      priceMonthly: Math.max(1, Number(planPrice) || 15),
      includedCutsPerMonth: Math.max(1, Number(planCuts) || 2),
      discountPercent: Math.max(0, Number(planDiscount) || 0),
      priorityBooking: true,
      benefits: benefits.length > 0 ? benefits : ['Beneficios del barbero'],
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
          <h1 className="text-xl font-extrabold text-[#131313]">Suscripciones y Modelo Comercial</h1>
          <p className="text-xs sm:text-sm text-[#131313]/60">
            Membresías para clientes ($15 / $25 VIP directo al barbero) y suscripción SaaS del barbero.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreatePlan}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#E63D3A] px-4 min-h-[42px] text-xs sm:text-sm font-extrabold text-white shadow-xs hover:bg-[#cf3330]"
        >
          <Plus className="h-4 w-4" />
          Crear plan
        </button>
      </div>

      {/* Barber SaaS Economic Plan Banner */}
      <div className="rounded-[20px] bg-[#131313] text-white p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1 max-w-xl">
          <span className="inline-block rounded-full bg-[#E63D3A] px-3 py-0.5 text-[11px] font-extrabold text-white">
            Suscripción de la App (Para Barberos)
          </span>
          <h2 className="text-base sm:text-lg font-extrabold">
            Clientes gratis · Barberos desde $5 a $9 / mes
          </h2>
          <p className="text-xs sm:text-sm text-[#DAD9D4]">
            El cliente nunca paga por usar la aplicación. Tú recaudas directamente los $15 o $25 VIP
            de tus clientes fieles y pagas una tarifa económica fija por tu espacio en Barber App.
          </p>
        </div>
        <div className="rounded-2xl bg-white/10 px-4 py-3 text-right shrink-0">
          <p className="text-[11px] uppercase text-[#9D9C98]">Plan Barbero Activo</p>
          <p className="text-xl font-extrabold text-[#E63D3A]">$7 / mes</p>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="saas-card p-4">
          <p className="text-xs text-[#131313]/60">Ingresos recurrentes (MRR)</p>
          <p className="mt-1 text-2xl font-extrabold text-[#131313]">
            {formatCurrency(metrics.mrr, state.config.currencySymbol)}
          </p>
        </div>
        <div className="saas-card p-4">
          <p className="text-xs text-[#131313]/60">Suscriptores activos</p>
          <p className="mt-1 text-2xl font-extrabold text-[#131313]">
            {metrics.activeSubscribers}
          </p>
        </div>
        <div className="saas-card p-4">
          <p className="text-xs text-[#131313]/60">Renovaciones del mes</p>
          <p className="mt-1 text-2xl font-extrabold text-[#22A66F]">
            {metrics.renewalsThisMonth}
          </p>
        </div>
        <div className="saas-card p-4">
          <p className="text-xs text-[#131313]/60">Cancelaciones</p>
          <p className="mt-1 text-2xl font-extrabold text-[#E63D3A]">
            {metrics.cancellationsThisMonth}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="saas-card p-5 lg:col-span-8 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-[#131313]">
              Suscriptores e Ingresos Mensuales
            </h2>
            <TrendingUp className="h-4 w-4 text-[#E63D3A]" />
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartSeries} margin={{ top: 10, right: 10, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#DAD9D4" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#131313' }} />
                <YAxis tick={{ fontSize: 12, fill: '#131313' }} />
                <Tooltip />
                <Bar dataKey="mrr" name="MRR ($)" fill="#E63D3A" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="saas-card p-5 lg:col-span-4 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Target className="h-5 w-5 text-[#E63D3A]" />
              <h2 className="text-base font-extrabold text-[#131313]">Meta financiera MRR</h2>
            </div>
            <p className="text-3xl font-extrabold text-[#131313]">{goalPct}%</p>
            <div className="h-2.5 w-full rounded-full bg-[#131313]/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#E63D3A] transition-all"
                style={{ width: `${goalPct}%` }}
              />
            </div>
            <p className="text-xs sm:text-sm text-[#131313]/65">
              Actual: <strong>{formatCurrency(metrics.mrr, state.config.currencySymbol)}</strong> de{' '}
              <strong>
                {formatCurrency(state.config.monthlyRevenueGoal, state.config.currencySymbol)}
              </strong>
            </p>
          </div>

          <div className="space-y-2 pt-3 border-t border-[#131313]/8">
            <label className="text-xs font-bold text-[#131313]/75">
              Ajustar meta mensual ({state.config.currencySymbol})
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                value={goalInput}
                onChange={(e) => setGoalInput(e.target.value)}
                className="w-full rounded-xl border border-[#131313]/15 px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={() => {
                  updateConfig({ monthlyRevenueGoal: Math.max(500, Number(goalInput) || 5000) });
                  pushToast({ title: 'Meta actualizada', variant: 'success' });
                }}
                className="rounded-xl bg-[#E63D3A] px-4 py-2 text-xs font-extrabold text-white"
              >
                Guardar
              </button>
            </div>
          </div>
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="text-base font-extrabold text-[#131313]">Planes y beneficios configurados</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {state.plans.map((plan) => (
            <div key={plan.id} className="saas-card p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#131313] text-[#E63D3A]">
                    <Crown className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="text-base font-extrabold text-[#131313]">{plan.name}</h3>
                    <p className="text-xs text-[#131313]/60">
                      {plan.includedCutsPerMonth} servicios/mes · {plan.discountPercent}% dto. tienda
                    </p>
                  </div>
                </div>
                <span className="text-lg font-extrabold text-[#131313]">
                  {formatCurrency(plan.priceMonthly, state.config.currencySymbol)}/mes
                </span>
              </div>

              <ul className="space-y-1.5">
                {plan.benefits.map((b) => (
                  <li key={b} className="flex items-center gap-2 text-xs sm:text-sm text-[#131313]/80">
                    <Check className="h-4 w-4 text-[#22A66F]" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>

              <div className="flex justify-end pt-2 border-t border-[#131313]/8">
                <button
                  type="button"
                  onClick={() => openEditPlan(plan)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#E63D3A] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#cf3330]"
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
              className="mt-1 w-full rounded-xl border border-[#131313]/15 px-3 py-2 text-sm"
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
                className="mt-1 w-full rounded-xl border border-[#131313]/15 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold">Servicios/mes</label>
              <input
                type="number"
                required
                value={planCuts}
                onChange={(e) => setPlanCuts(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#131313]/15 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold">% Descuento</label>
              <input
                type="number"
                value={planDiscount}
                onChange={(e) => setPlanDiscount(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#131313]/15 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-bold">Beneficios (uno por línea)</label>
            <textarea
              rows={3}
              value={planBenefitsText}
              onChange={(e) => setPlanBenefitsText(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#131313]/15 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setPlanModalOpen(false)}
              className="rounded-xl px-4 py-2 text-sm font-semibold text-[#131313]/70"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#E63D3A] px-5 py-2 text-sm font-extrabold text-white"
            >
              Guardar plan
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
