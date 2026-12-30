import React, { useState } from 'react';
import { Award, Bell, Calendar, HelpCircle, Home, Lock, Scissors, User } from 'lucide-react';
import { useBarberStore } from '../store/BarberStoreContext';
import { useToast } from '../hooks/useToast';
import { QuickGuideModal } from '../components/QuickGuideModal';

export type ClientTabId = 'inicio' | 'servicios' | 'citas' | 'club' | 'perfil';

interface ClientLayoutProps {
  activeTab: ClientTabId;
  onTabChange: (tab: ClientTabId) => void;
  unreadCount: number;
  children: React.ReactNode;
}

export const ClientLayout: React.FC<ClientLayoutProps> = ({
  activeTab,
  onTabChange,
  unreadCount,
  children,
}) => {
  const { state, activeClient } = useBarberStore();
  const { pushToast } = useToast();
  const [guideOpen, setGuideOpen] = useState(false);

  const barberConfirmed = Boolean(activeClient.barberConfirmed);

  const tabs: Array<{
    id: ClientTabId;
    label: string;
    icon: React.ReactNode;
    badge?: number;
    requiresBarber?: boolean;
  }> = [
    { id: 'inicio', label: 'Inicio', icon: <Home className="h-5 w-5" /> },
    { id: 'servicios', label: 'Servicios', icon: <Scissors className="h-5 w-5" />, requiresBarber: true },
    { id: 'citas', label: 'Citas', icon: <Calendar className="h-5 w-5" />, requiresBarber: true },
    { id: 'club', label: 'Bonos', icon: <Award className="h-5 w-5" />, requiresBarber: true },
    { id: 'perfil', label: 'Cuenta', icon: <User className="h-5 w-5" />, badge: unreadCount },
  ];

  const handleTabClick = (tab: (typeof tabs)[number]) => {
    if (tab.requiresBarber && !barberConfirmed) {
      pushToast({
        title: 'Confirma tu barbero primero',
        description: 'Elige a tu barbero de confianza en Inicio para habilitar esta sección.',
        variant: 'info',
      });
      onTabChange('inicio');
      return;
    }
    onTabChange(tab.id);
  };

  return (
    <div className="min-h-screen bg-[#F2F2F2] pb-28">
      <div className="mx-auto max-w-md sm:max-w-xl md:max-w-2xl px-4 pt-3.5 space-y-4">
        {/* Single Top Card: Logo + Hola, [Nombre] + Notifications (NO user dropdown) */}
        <header className="saas-card px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <img
              src={state.config.logoUrl}
              alt={state.config.name}
              className="h-14 w-14 sm:h-16 sm:w-16 object-contain drop-shadow-xs shrink-0"
            />
            <div className="space-y-0.5">
              <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-[#131313] leading-snug">
                Hola, {activeClient.name.split(' ')[0]}
              </h1>
              <p className="text-xs font-medium text-[#9D9C98] leading-snug">
                {barberConfirmed
                  ? 'Tu barbero está listo para atenderte'
                  : 'Elige tu barbero para comenzar'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setGuideOpen(true)}
              className="inline-flex items-center gap-1 rounded-full bg-[#F2F2F2] border border-[#DAD9D4] px-3 h-11 text-xs font-extrabold text-[#131313] hover:border-[#E63D3A] transition-colors"
              aria-label="¿Cómo funciona la aplicación?"
            >
              <HelpCircle className="h-4 w-4 text-[#E63D3A]" />
              <span>Ayuda</span>
            </button>

            <button
              type="button"
              onClick={() => onTabChange('perfil')}
              className="relative flex h-11 w-11 items-center justify-center rounded-full bg-[#F2F2F2] border border-[#DAD9D4] text-[#131313] hover:border-[#E63D3A] transition-colors shrink-0"
              aria-label="Ver notificaciones y cuenta"
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#E63D3A] px-1 text-[11px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* Main Content */}
        <main className="space-y-4">{children}</main>
      </div>

      <QuickGuideModal
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        initialRole="cliente"
      />

      {/* Floating Bottom Navigation */}
      <nav
        aria-label="Navegación principal del cliente"
        className="fixed bottom-3 inset-x-0 z-40 px-4 pointer-events-none"
      >
        <div className="pointer-events-auto mx-auto grid max-w-md sm:max-w-xl grid-cols-5 rounded-[28px] border border-[#DAD9D4] bg-white/95 backdrop-blur-md p-1.5 floating-bottom-nav">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            const locked = Boolean(tab.requiresBarber && !barberConfirmed);
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTabClick(tab)}
                className={`relative flex flex-col items-center justify-center gap-1 rounded-[22px] min-h-[56px] py-1.5 px-1 transition-all ${
                  active
                    ? 'bg-[#131313] text-white shadow-xs'
                    : locked
                      ? 'text-[#9D9C98]/55'
                      : 'text-[#9D9C98] hover:text-[#131313]'
                }`}
              >
                <div className="flex items-center justify-center">
                  {locked ? <Lock className="h-4 w-4" /> : tab.icon}
                </div>
                <span className={`text-[11px] sm:text-xs leading-none ${active ? 'font-extrabold' : 'font-semibold'}`}>
                  {tab.label}
                </span>
                {tab.badge && tab.badge > 0 ? (
                  <span className="absolute top-1.5 right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#E63D3A] px-1 text-[10px] font-bold text-white">
                    {tab.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
