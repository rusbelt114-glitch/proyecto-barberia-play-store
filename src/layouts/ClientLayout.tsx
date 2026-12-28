import React from 'react';
import { Bell, Calendar, Home, Scissors, Sparkles, User } from 'lucide-react';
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
    { id: 'club', label: 'Club', icon: <Sparkles className="h-5 w-5" /> },
    { id: 'perfil', label: 'Perfil', icon: <User className="h-5 w-5" />, badge: unreadCount },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#E8EBFA]/65 via-[#F5F6FA] to-[#F5F6FA] pb-28">
      <div className="mx-auto max-w-md sm:max-w-xl md:max-w-2xl">
        {/* Clean App Header inspired by modern fintech/retail mobile apps */}
        <header className="px-4 pt-4 pb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <img
              src={state.config.logoUrl}
              alt={state.config.name}
              className="h-10 w-10 sm:h-11 sm:w-11 rounded-2xl object-cover shadow-sm shrink-0 bg-white"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="text-sm sm:text-base font-extrabold tracking-tight text-[#20232D] truncate">
                  {state.config.name.split('·')[0].trim()}
                </p>
                <span className="hidden xs:inline-block sm:inline-block rounded-full border border-[#4655A5]/30 bg-white px-2 py-0.5 text-[10px] font-extrabold text-[#303D83] shrink-0">
                  CLUB
                </span>
              </div>
              <p className="text-xs font-medium text-[#20232D]/60 truncate">
                {state.config.address}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onTabChange('perfil')}
              className="relative flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-white border border-[#20232D]/8 text-[#20232D] shadow-xs hover:border-[#4655A5] transition-colors"
              aria-label="Ver notificaciones"
            >
              <Bell className="h-4 w-4 sm:h-5 sm:w-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#DC5252] px-1 text-[11px] font-bold text-white">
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
                className="h-10 sm:h-11 max-w-[106px] sm:max-w-[165px] rounded-full border border-[#20232D]/10 bg-white pl-3 pr-6 text-xs sm:text-sm font-bold text-[#303D83] shadow-xs focus:border-[#4655A5] focus:outline-none truncate"
                title="Cambiar cliente simulado"
              >
                {state.clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name.split(' ')[0]} · {c.qrCode.slice(-3)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="px-4 py-1 space-y-5">{children}</main>
      </div>

      {/* Floating Pill Bottom Navigation (Guuao / Cashea inspired, keeping 5 required tabs) */}
      <nav
        aria-label="Navegación principal del cliente"
        className="fixed bottom-3 inset-x-0 z-40 px-3 pointer-events-none"
      >
        <div className="pointer-events-auto mx-auto grid max-w-md sm:max-w-xl grid-cols-5 rounded-[28px] border border-[#20232D]/10 bg-white/95 backdrop-blur-md p-1.5 floating-bottom-nav">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`relative flex flex-col items-center justify-center gap-1 rounded-[22px] min-h-[58px] py-1.5 transition-all ${
                  active
                    ? 'bg-[#E8EBFA] text-[#303D83] shadow-xs'
                    : 'text-[#20232D]/55 hover:text-[#20232D]'
                }`}
              >
                <div className="flex items-center justify-center">{tab.icon}</div>
                <span className={`text-xs ${active ? 'font-extrabold' : 'font-semibold'}`}>
                  {tab.label}
                </span>
                {tab.badge && tab.badge > 0 ? (
                  <span className="absolute top-1.5 right-3 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#DC5252] px-1 text-[10px] font-bold text-white">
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
