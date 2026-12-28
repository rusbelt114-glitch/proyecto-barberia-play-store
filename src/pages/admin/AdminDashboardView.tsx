import React from 'react';
import {
  Activity,
  ArrowUpRight,
  CalendarCheck,
  CheckCircle2,
  Crown,
  Scissors,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  Area,
  AreaChart,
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
import { StatusBadge } from '../../components/StatusBadge';
import type { AppointmentStatus } from '../../types/domain';
import { getTodayISO } from '../../utils/dateUtils';
import { formatCurrency } from '../../utils/financeUtils';
import type { AdminSectionId } from '../../layouts/AdminLayout';

interface AdminDashboardViewProps {
  onNavigateSection: (section: AdminSectionId) => void;
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  onNavigateSection,
}) => {
  const { state, metrics, updateAppointmentStatus } = useBarberStore();
  const { pushToast } = useToast();

  const today = getTodayISO();
  const todayAppointments = state.appointments
    .filter((a) => a.date === today)
    .sort((a, b) => a.time.localeCompare(b.time));

  // Merge current live month into chart series
  const chartData = state.historicalMetrics.map((m, idx) => {
    if (idx === state.historicalMetrics.length - 1) {
      return {
        ...m,
        mrr: metrics.mrr,
        subscribers: metrics.activeSubscribers,
        cuts: metrics.monthlyCuts,
      };
    }
    return m;
  });

  const kpis = [
    {
      label: 'Ingresos recurrentes (MRR)',
      value: formatCurrency(metrics.mrr, state.config.currencySymbol),
      sub: `${metrics.activeSubscribers} socios activos × 29 €`,
      icon: <TrendingUp className="h-4 w-4 text-[#4655A5]" />,
      pill: 'Recurrente',
      pillClass: 'bg-[#E8EBFA] text-[#303D83]',
    },
    {
      label: 'Suscriptores activos',
      value: String(metrics.activeSubscribers),
      sub: `Meta mensual: ${state.config.monthlyRevenueGoal > 0 ? Math.round((metrics.mrr / state.config.monthlyRevenueGoal) * 100) : 100}% MRR`,
      icon: <Crown className="h-4 w-4 text-[#303D83]" />,
      pill: 'Club',
      pillClass: 'bg-[#4655A5]/12 text-[#303D83]',
    },
    {
      label: `${state.config.unitLabelPlural} realizados (mes)`,
      value: String(metrics.monthlyCuts),
      sub: `Meta: ${state.config.monthlyCutsGoal} ${state.config.unitLabelPlural}`,
      icon: <Scissors className="h-4 w-4 text-[#22A66F]" />,
      pill: 'Producción',
      pillClass: 'bg-[#22A66F]/14 text-[#177A50]',
    },
    {
      label: 'Citas programadas hoy',
      value: String(metrics.todayAppointmentsCount),
      sub: `${todayAppointments.filter((a) => a.status === 'llegada_registrada').length} en espera (Terminal)`,
      icon: <CalendarCheck className="h-4 w-4 text-[#4655A5]" />,
      pill: 'Hoy',
      pillClass: 'bg-[#E8EBFA] text-[#303D83]',
    },
    {
      label: 'Clientes activos',
      value: `${metrics.activeClientsCount} / ${state.clients.length}`,
      sub: `${metrics.inactiveClientsCount} requieren recuperación`,
      icon: <Users className="h-4 w-4 text-[#4655A5]" />,
      pill: 'Cartera',
      pillClass: 'bg-[#F5F6FA] text-[#20232D]',
    },
    {
      label: 'Ocupación diaria',
      value: `${metrics.occupancyRate}%`,
      sub: `${state.professionals.filter((p) => p.available).length} profesionales activos`,
      icon: <Activity className="h-4 w-4 text-[#22A66F]" />,
      pill: 'Capacidad',
      pillClass: 'bg-[#22A66F]/14 text-[#177A50]',
    },
  ];

  const nextActionForStatus = (
    status: AppointmentStatus
  ): { label: string; next: AppointmentStatus } | null => {
    if (status === 'reservado') return { label: 'Confirmar', next: 'confirmado' };
    if (status === 'confirmado') return { label: 'Registrar llegada', next: 'llegada_registrada' };
    if (status === 'llegada_registrada') return { label: 'Iniciar servicio', next: 'en_servicio' };
    if (status === 'en_servicio') return { label: 'Completar', next: 'completado' };
    return null;
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#20232D]">
            Dashboard Operativo y Financiero
          </h1>
          <p className="text-xs text-[#20232D]/60">
            Indicadores calculados en tiempo real desde citas, suscripciones y movimientos locales.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigateSection('agenda')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#4655A5] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#303D83] transition-colors"
          >
            Ir a la Agenda
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* 6 Compact KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="saas-card p-5 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F5F6FA]">
                {kpi.icon}
              </span>
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${kpi.pillClass}`}>
                {kpi.pill}
              </span>
            </div>
            <div>
              <p className="text-xs sm:text-sm font-semibold text-[#20232D]/65">{kpi.label}</p>
              <p className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#20232D]">{kpi.value}</p>
              <p className="mt-1 text-xs text-[#20232D]/60">{kpi.sub}</p>
            </div>
          </div>
        ))}
      </section>

      {/* Charts Row */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="saas-card p-5 lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-extrabold text-[#20232D]">
                Evolución de Ingresos Recurrentes (MRR)
              </h2>
              <p className="text-xs sm:text-sm text-[#20232D]/55">
                Últimos 6 meses incluyendo el mes actual en vivo
              </p>
            </div>
            <span className="text-base font-extrabold text-[#303D83]">
              {formatCurrency(metrics.mrr, state.config.currencySymbol)}
            </span>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <defs>
                  <linearGradient id="mrrGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4655A5" stopOpacity={0.32} />
                    <stop offset="95%" stopColor="#4655A5" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8EBFA" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#20232D' }} />
                <YAxis tick={{ fontSize: 12, fill: '#20232D' }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="mrr"
                  name="MRR (€)"
                  stroke="#4655A5"
                  strokeWidth={2.5}
                  fill="url(#mrrGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="saas-card p-5 lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-extrabold text-[#20232D] capitalize">
                {state.config.unitLabelPlural} mensuales
              </h2>
              <p className="text-xs sm:text-sm text-[#20232D]/55">Volumen mensual acumulado</p>
            </div>
            <span className="text-base font-extrabold text-[#22A66F]">{metrics.monthlyCuts}</span>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8EBFA" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#20232D' }} />
                <YAxis tick={{ fontSize: 12, fill: '#20232D' }} />
                <Tooltip />
                <Bar
                  dataKey="cuts"
                  name={state.config.unitLabelPlural}
                  fill="#303D83"
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Today's Live Operational Queue */}
      <section className="saas-card p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-[#20232D]">
              Flujo de recepción en vivo (Hoy · {today})
            </h2>
            <p className="text-xs sm:text-sm text-[#20232D]/60">
              Las reservas del cliente y llegadas del terminal aparecen aquí al instante.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateSection('agenda')}
            className="text-xs sm:text-sm font-bold text-[#4655A5] hover:underline"
          >
            Gestionar agenda completa
          </button>
        </div>

        {todayAppointments.length === 0 ? (
          <p className="text-sm text-[#20232D]/60 py-4">No hay citas registradas para hoy.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#20232D]/8 text-[#20232D]/60">
                  <th className="py-3 pr-3 font-bold">Hora</th>
                  <th className="py-3 pr-3 font-bold">Cliente</th>
                  <th className="py-3 pr-3 font-bold">Servicio</th>
                  <th className="py-3 pr-3 font-bold">Profesional</th>
                  <th className="py-3 pr-3 font-bold">Estado</th>
                  <th className="py-3 text-right font-bold">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#20232D]/6">
                {todayAppointments.map((apt) => {
                  const action = nextActionForStatus(apt.status);
                  return (
                    <tr key={apt.id} className="hover:bg-[#F5F6FA]/60">
                      <td className="py-3.5 pr-3 font-extrabold text-[#303D83] whitespace-nowrap">
                        {apt.time}
                      </td>
                      <td className="py-3.5 pr-3 font-bold text-[#20232D]">
                        {apt.clientName}
                      </td>
                      <td className="py-3.5 pr-3 text-[#20232D]/75">{apt.serviceName}</td>
                      <td className="py-3.5 pr-3 text-[#20232D]/75">{apt.professionalName}</td>
                      <td className="py-3.5 pr-3">
                        <StatusBadge status={apt.status} />
                      </td>
                      <td className="py-3.5 text-right whitespace-nowrap">
                        {action ? (
                          <button
                            type="button"
                            onClick={() => {
                              updateAppointmentStatus(apt.id, action.next);
                              pushToast({
                                title: `Cita actualizada: ${action.label}`,
                                description:
                                  action.next === 'completado'
                                    ? `Se acreditaron +${state.config.pointsPerVisit} pts y se actualizaron los indicadores.`
                                    : `${apt.clientName} · ${apt.serviceName}`,
                                variant: 'success',
                              });
                            }}
                            className={`inline-flex items-center gap-1.5 rounded-xl px-4 min-h-[38px] text-xs sm:text-sm font-bold text-white transition-colors ${
                              action.next === 'completado'
                                ? 'bg-[#22A66F] hover:opacity-95'
                                : 'bg-[#4655A5] hover:bg-[#303D83]'
                            }`}
                          >
                            {action.next === 'completado' && (
                              <CheckCircle2 className="h-4 w-4" />
                            )}
                            {action.label}
                          </button>
                        ) : (
                          <span className="text-xs font-semibold text-[#20232D]/45">Finalizada</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
