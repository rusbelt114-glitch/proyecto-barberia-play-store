import React from 'react';
import { Award, Bell, Calendar, Home, Lock, Scissors, User } from 'lucide-react';
import { useBarberStore } from '../store/BarberStoreContext';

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
  const { state, activeClient, setActiveClientId } = useBarberStore();

  const tabs: Array<{ id: ClientTabId; label: string; icon: React.ReactNode; badge?: number }> = [
    { id: 'inicio', label: 'Inicio', icon: <Home className="h-5 w-5" /> },
    { id: 'servicios', label: 'Servicios', icon: <Scissors className="h-5 w-5" /> },
    { id: 'citas', label: 'Citas', icon: <Calendar className="h-5 w-5" /> },
    { id: 'club', label: 'Bonos', icon: <Award className="h-5 w-5" /> },
    { id: 'perfil', label: 'Cuenta', icon: <User className="h-5 w-5" />, badge: unreadCount },
  ];

  return (
    <div className="min-h-screen bg-[#F2F2F2] pb-28">
      <div className="mx-auto max-w-md sm:max-w-xl md:max-w-2xl">
        {/* Clean Minimalist Header matching reference palette */}
        <header className="px-4 pt-3 pb-2.5 flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <img
              src={state.config.logoUrl}
              alt={state.config.name}
              className="h-12 w-12 sm:h-14 sm:w-14 object-contain drop-shadow-xs shrink-0"
            />
            <div className="min-w-0">
              <p className="text-sm sm:text-base font-extrabold tracking-tight text-[#131313] truncate">
                {state.config.name.split('·')[0].trim()}
              </p>
              <p className="text-xs font-medium text-[#9D9C98] inline-flex items-center gap-1 truncate">
                <Lock className="h-3 w-3 text-[#E63D3A] shrink-0" />
                <span>Sesión protegida</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onTabChange('perfil')}
              className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white border border-[#DAD9D4] text-[#131313] shadow-xs hover:border-[#E63D3A] transition-colors"
              aria-label="Ver notificaciones y cuenta"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#E63D3A] px-1 text-[11px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </button>

            <div className="relative">
              <label htmlFor="client-demo-select" className="sr-only">
                Cliente activo en demo
              </label>
              <select
                id="client-demo-select"
                value={activeClient.id}
                onChange={(e) => setActiveClientId(e.target.value)}
                className="h-10 max-w-[110px] sm:max-w-[160px] rounded-full border border-[#DAD9D4] bg-white pl-3 pr-6 text-xs sm:text-sm font-bold text-[#131313] shadow-xs focus:border-[#E63D3A] focus:outline-none truncate"
                title="Cambiar cliente de prueba"
              >
                {state.clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name.split(' ')[0]}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="px-4 py-1 space-y-5">{children}</main>
      </div>

      {/* Floating Bottom Navigation styled from reference image (#131313 / #E63D3A / #FFFFFF) */}
      <nav
        aria-label="Navegación principal del cliente"
        className="fixed bottom-3 inset-x-0 z-40 px-3 pointer-events-none"
      >
        <div className="pointer-events-auto mx-auto grid max-w-md sm:max-w-xl grid-cols-5 rounded-[28px] border border-[#DAD9D4] bg-white/95 backdrop-blur-md p-1.5 floating-bottom-nav">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`relative flex flex-col items-center justify-center gap-1 rounded-[22px] min-h-[56px] py-1.5 transition-all ${
                  active
                    ? 'bg-[#131313] text-white shadow-xs'
                    : 'text-[#9D9C98] hover:text-[#131313]'
                }`}
              >
                <div className="flex items-center justify-center">{tab.icon}</div>
                <span className={`text-xs ${active ? 'font-extrabold' : 'font-semibold'}`}>
                  {tab.label}
                </span>
                {tab.badge && tab.badge > 0 ? (
                  <span className="absolute top-1.5 right-3 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#E63D3A] px-1 text-[10px] font-bold text-white">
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
