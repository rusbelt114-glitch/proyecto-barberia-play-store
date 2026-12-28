import React, { useMemo } from 'react';
import { Download } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useBarberStore } from '../../store/BarberStoreContext';
import { useToast } from '../../hooks/useToast';
import { formatCurrency } from '../../utils/financeUtils';

export const AdminReportsView: React.FC = () => {
  const { state, metrics } = useBarberStore();
  const { pushToast } = useToast();

  const monthlySeries = useMemo(
    () =>
      state.historicalMetrics.map((m, idx) =>
        idx === state.historicalMetrics.length - 1
          ? {
              ...m,
              mrr: metrics.mrr,
              serviceRevenue: m.serviceRevenue + Math.round(metrics.serviceAndVoucherRevenue * 0.2),
              subscribers: metrics.activeSubscribers,
              cuts: metrics.monthlyCuts,
            }
          : m
      ),
    [metrics, state.historicalMetrics]
  );

  const proPerformance = useMemo(() => {
    return state.professionals.map((pro, idx) => {
      const proAppointments = state.appointments.filter(
        (a) => a.professionalId === pro.id && a.status !== 'cancelado'
      );
      const completed = proAppointments.filter((a) => a.status === 'completado').length;
      return {
        name: pro.name.split(' ')[0],
        citas: 62 + idx * 11 + proAppointments.length,
        completadas: 54 + idx * 9 + completed,
        ocupacion: Math.min(96, 74 + idx * 4 + proAppointments.length * 2),
      };
    });
  }, [state.appointments, state.professionals]);

  const handleExportCsv = () => {
    const rows = [
      ['Mes', 'MRR', 'IngresosServicios', 'Suscriptores', 'Cortes', 'Retencion%'],
      ...monthlySeries.map((r) => [
        r.month,
        r.mrr,
        r.serviceRevenue,
        r.subscribers,
        r.cuts,
        r.retentionRate,
      ]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'reporte-sistemas-simples.csv';
    link.click();
    URL.revokeObjectURL(url);
    pushToast({ title: 'Reporte CSV descargado', variant: 'success' });
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-[#20232D]">Reportes y Analítica</h1>
          <p className="text-xs text-[#20232D]/60">
            Ingresos, {state.config.unitLabelPlural}, rendimiento por profesional, ocupación y
            retención.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#E8EBFA] px-4 py-2 text-xs font-bold text-[#303D83] hover:bg-[#4655A5] hover:text-white transition-colors"
        >
          <Download className="h-4 w-4" />
          Exportar CSV
        </button>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="saas-card p-4">
          <p className="text-xs text-[#20232D]/60">Ingresos totales mes</p>
          <p className="mt-1 text-xl font-extrabold text-[#303D83]">
            {formatCurrency(metrics.totalRevenueMonth, state.config.currencySymbol)}
          </p>
        </div>
        <div className="saas-card p-4">
          <p className="text-xs text-[#20232D]/60">Retención actual</p>
          <p className="mt-1 text-xl font-extrabold text-[#22A66F]">91%</p>
        </div>
        <div className="saas-card p-4">
          <p className="text-xs text-[#20232D]/60">Ocupación promedio</p>
          <p className="mt-1 text-xl font-extrabold text-[#20232D]">{metrics.occupancyRate}%</p>
        </div>
        <div className="saas-card p-4">
          <p className="text-xs text-[#20232D]/60">Ticket medio</p>
          <p className="mt-1 text-xl font-extrabold text-[#20232D]">
            {formatCurrency(24, state.config.currencySymbol)}
          </p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="saas-card p-4 sm:p-5 space-y-3">
          <h2 className="text-sm font-extrabold text-[#20232D]">
            Ingresos: Recurrente (MRR) vs Servicios sueltos
          </h2>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlySeries} margin={{ top: 10, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8EBFA" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="mrr" name="Membresías MRR" stackId="a" fill="#4655A5" />
                <Bar
                  dataKey="serviceRevenue"
                  name="Servicios"
                  stackId="a"
                  fill="#22A66F"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="saas-card p-4 sm:p-5 space-y-3">
          <h2 className="text-sm font-extrabold text-[#20232D]">
            Rendimiento y ocupación por profesional
          </h2>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={proPerformance} margin={{ top: 10, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8EBFA" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="citas" name="Servicios mes" fill="#303D83" radius={[6, 6, 0, 0]} />
                <Bar
                  dataKey="ocupacion"
                  name="Ocupación %"
                  fill="#E8EBFA"
                  stroke="#4655A5"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="saas-card p-4 sm:p-5 lg:col-span-2 space-y-3">
          <h2 className="text-sm font-extrabold text-[#20232D]">
            Evolución de Membresías y Tasa de Retención (%)
          </h2>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlySeries} margin={{ top: 10, right: 14, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8EBFA" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Line
                  type="monotone"
                  dataKey="subscribers"
                  name="Suscriptores activos"
                  stroke="#4655A5"
                  strokeWidth={2.5}
                />
                <Line
                  type="monotone"
                  dataKey="retentionRate"
                  name="Retención %"
                  stroke="#22A66F"
                  strokeWidth={2.5}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
