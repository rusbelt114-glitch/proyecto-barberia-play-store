import React from 'react';
import {
  ArrowRight,
  BarChart3,
  CalendarCheck,
  CheckCircle2,
  RotateCcw,
  Scissors,
  Smartphone,
  Sparkles,
  Tablet,
  Users,
} from 'lucide-react';
import { useBarberStore } from '../store/BarberStoreContext';
import { useToast } from '../hooks/useToast';
import type { InterfaceRoute } from '../types/domain';
import { formatCurrency } from '../utils/financeUtils';

interface SelectorPageProps {
  onNavigate: (route: InterfaceRoute) => void;
}

export const SelectorPage: React.FC<SelectorPageProps> = ({ onNavigate }) => {
  const { state, metrics, switchBusinessPreset, resetDemoData } = useBarberStore();
  const { pushToast } = useToast();

  const cards: Array<{
    route: InterfaceRoute;
    badge: string;
    title: string;
    subtitle: string;
    highlights: string[];
    icon: React.ReactNode;
    accentClass: string;
    cta: string;
  }> = [
    {
      route: '/cliente',
      badge: '/cliente · App Móvil',
      title: 'Aplicación del Cliente',
      subtitle:
        'Reserva paso a paso, contrata la membresía Club 29 €, gestiona tus bonos, acumula puntos y muestra tu QR personal.',
      highlights: [
        'Inicio, Servicios, Citas, Club y Perfil',
        'Calendario inteligente y control anti-solapamientos',
        'Notificaciones en vivo desde Administración',
      ],
      icon: <Smartphone className="h-7 w-7 text-[#111318]" />,
      accentClass: 'bg-[#FEF9C3] text-[#111318]',
      cta: 'Abrir App Cliente',
    },
    {
      route: '/administracion',
      badge: '/administracion · Panel SaaS',
      title: 'Panel Administrativo',
      subtitle:
        'Dashboard financiero en tiempo real, agenda diaria/semanal/mensual, recuperación de clientes inactivos, marketing y configuración.',
      highlights: [
        `${metrics.activeSubscribers} suscriptores · ${formatCurrency(metrics.mrr, state.config.currencySymbol)} MRR`,
        `${metrics.monthlyCuts} ${state.config.unitLabelPlural} mensuales calculados en vivo`,
        'Adaptable a Barbería o Estudio de Uñas',
      ],
      icon: <BarChart3 className="h-7 w-7 text-[#111318]" />,
      accentClass: 'bg-[#111318] text-[#FACC15]',
      cta: 'Abrir Administración',
    },
    {
      route: '/terminal',
      badge: '/terminal · Autoservicio',
      title: 'Terminal Presencial',
      subtitle:
        'Interfaz táctil vertical de recepción: identifica clientes por QR, registra llegadas con confirmación verde o crea reservas rápidas.',
      highlights: [
        'Botones táctiles grandes optimizados para tótem/tablet',
        'Check-in QR conectado con la Agenda Admin',
        'Consulta de puntos y nueva reserva al instante',
      ],
      icon: <Tablet className="h-7 w-7 text-[#111318]" />,
      accentClass: 'bg-[#22A66F]/15 text-[#15803D]',
      cta: 'Abrir Terminal Táctil',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F7F7F5] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6 sm:space-y-8 animate-fade-in">
        {/* Top Hero Header */}
        <header className="saas-card overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="p-5 sm:p-8 lg:col-span-7 flex flex-col justify-between space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  <img
                    src={state.config.logoUrl}
                    alt={state.config.name}
                    className="h-20 w-20 sm:h-24 sm:w-24 object-contain drop-shadow-sm shrink-0"
                  />
                  <div className="min-w-0">
                    <span className="inline-block rounded-md bg-[#FEF9C3] px-2 py-0.5 text-xs font-extrabold uppercase tracking-widest text-[#111318]">
                      SISTEMAS SIMPLES VE
                    </span>
                    <h1 className="mt-1 text-xl sm:text-2xl font-extrabold tracking-tight text-[#111318] leading-tight">
                      {state.config.name}
                    </h1>
                  </div>
                </div>

                <div className="inline-flex items-center gap-1 rounded-2xl bg-[#F3F3F1] p-1.5 border border-[#111318]/10">
                  <button
                    type="button"
                    onClick={() => {
                      switchBusinessPreset('barberia');
                      pushToast({ title: 'Modo Barbería activado', variant: 'info' });
                    }}
                    className={`inline-flex items-center gap-2 rounded-xl px-3.5 min-h-[40px] text-xs sm:text-sm font-extrabold transition-all ${
                      state.config.vertical === 'barberia'
                        ? 'bg-[#FACC15] text-[#111318] shadow-xs'
                        : 'text-[#111318]/70 hover:text-[#111318]'
                    }`}
                  >
                    <Scissors className="h-4 w-4" />
                    Barbería
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      switchBusinessPreset('manicura');
                      pushToast({ title: 'Modo Manicura / Uñas activado', variant: 'info' });
                    }}
                    className={`inline-flex items-center gap-2 rounded-xl px-3.5 min-h-[40px] text-xs sm:text-sm font-extrabold transition-all ${
                      state.config.vertical === 'manicura'
                        ? 'bg-[#FACC15] text-[#111318] shadow-xs'
                        : 'text-[#111318]/70 hover:text-[#111318]'
                    }`}
                  >
                    <Sparkles className="h-4 w-4" />
                    Uñas / Manicura
                  </button>
                </div>
              </div>

              <p className="text-sm sm:text-base text-[#111318]/75 leading-relaxed max-w-2xl">
                Plataforma SaaS integral de demostración comercial con datos compartidos en{' '}
                <code className="rounded-lg bg-[#FEF9C3] px-2 py-0.5 text-xs sm:text-sm font-bold text-[#111318]">
                  localStorage
                </code>
                . Selecciona cualquiera de los tres entornos para recorrer el ciclo completo del cliente,
                la gestión operativa y el autoservicio presencial.
              </p>

              {/* Live shared KPIs strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-2xl bg-[#F7F7F5] p-4 border border-[#111318]/8 flex sm:block items-center justify-between">
                  <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#111318]/70">
                    <Users className="h-4 w-4 text-[#CA8A04]" />
                    <span>Suscriptores</span>
                  </div>
                  <p className="sm:mt-1.5 text-xl sm:text-2xl font-extrabold text-[#111318]">
                    {metrics.activeSubscribers}
                  </p>
                </div>
                <div className="rounded-2xl bg-[#111318] p-4 text-white flex sm:block items-center justify-between">
                  <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#FACC15]">
                    <Sparkles className="h-4 w-4" />
                    <span>MRR Club</span>
                  </div>
                  <p className="sm:mt-1.5 text-xl sm:text-2xl font-extrabold text-white">
                    {formatCurrency(metrics.mrr, state.config.currencySymbol)}
                  </p>
                </div>
                <div className="rounded-2xl bg-[#F7F7F5] p-4 border border-[#111318]/8 flex sm:block items-center justify-between">
                  <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#111318]/70">
                    <CalendarCheck className="h-4 w-4 text-[#111318]" />
                    <span className="capitalize">{state.config.unitLabelPlural} mes</span>
                  </div>
                  <p className="sm:mt-1.5 text-xl sm:text-2xl font-extrabold text-[#111318]">
                    {metrics.monthlyCuts}
                  </p>
                </div>
              </div>
            </div>

            <div className="relative min-h-[230px] lg:col-span-5 bg-[#111318]">
              <img
                src={state.config.heroImageUrl}
                alt={state.config.name}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#111318]/90 via-[#111318]/30 to-transparent p-5 sm:p-6 flex flex-col justify-end text-white">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#FACC15]">
                  Flujo E2E sugerido
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-white/95">
                  1. Contrata la membresía de 29 € en <strong>/cliente</strong> → 2. Reserva cita → 3. Visualiza en{' '}
                  <strong>/administracion</strong> → 4. Registra llegada en <strong>/terminal</strong> → 5. Completa el servicio.
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Three Interface Cards */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {cards.map((card) => (
            <div
              key={card.route}
              className="saas-card saas-card-interactive p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FEF9C3] border border-[#FACC15]/45">
                    {card.icon}
                  </div>
                  <span className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${card.accentClass}`}>
                    {card.badge}
                  </span>
                </div>

                <h2 className="mt-5 text-xl font-extrabold text-[#111318]">{card.title}</h2>
                <p className="mt-2 text-sm sm:text-[15px] text-[#111318]/75 leading-relaxed">
                  {card.subtitle}
                </p>

                <ul className="mt-5 space-y-2.5 border-t border-[#111318]/8 pt-4">
                  {card.highlights.map((hl) => (
                    <li key={hl} className="flex items-start gap-2.5 text-sm text-[#111318]/80">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#22A66F] mt-0.5" />
                      <span>{hl}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onNavigate(card.route)}
                className="mt-6 w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#FACC15] px-5 min-h-[48px] text-base font-extrabold text-[#111318] shadow-sm transition-all hover:bg-[#EAB308]"
              >
                <span>{card.cta}</span>
                <ArrowRight className="h-5 w-5" />
              </button>
            </div>
          ))}
        </section>

        {/* Footer Demo Utilities */}
        <footer className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white px-5 py-4 border border-[#111318]/8 text-sm text-[#111318]/70">
          <span>
            Persistencia automática en navegador · Sin servidores externos ni pagos reales.
          </span>
          <button
            type="button"
            onClick={() => {
              resetDemoData();
              pushToast({
                title: 'Datos de demostración restablecidos',
                description: '100 suscriptores (2.900 € MRR) y 354 cortes mensuales listos.',
                variant: 'info',
              });
            }}
            className="inline-flex items-center gap-2 rounded-xl px-4 min-h-[42px] text-sm font-bold text-[#111318] bg-[#FEF9C3] hover:bg-[#FACC15] transition-colors"
          >
            <RotateCcw className="h-4 w-4" />
            Restablecer datos demo
          </button>
        </footer>
      </div>
    </div>
  );
};
