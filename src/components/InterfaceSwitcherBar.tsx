import React from 'react';
import { LayoutGrid, Monitor, Smartphone, Tablet } from 'lucide-react';
import type { InterfaceRoute } from '../types/domain';
import { useBarberStore } from '../store/BarberStoreContext';

interface InterfaceSwitcherBarProps {
  currentRoute: InterfaceRoute;
  onNavigate: (route: InterfaceRoute) => void;
}

export const InterfaceSwitcherBar: React.FC<InterfaceSwitcherBarProps> = ({
  currentRoute,
  onNavigate,
}) => {
  const { state } = useBarberStore();

  const items: Array<{
    route: InterfaceRoute;
    label: string;
    shortLabel: string;
    icon: React.ReactNode;
  }> = [
    {
      route: '/',
      label: 'Selector',
      shortLabel: 'Inicio',
      icon: <LayoutGrid className="h-4 w-4 shrink-0" />,
    },
    {
      route: '/cliente',
      label: 'Cliente',
      shortLabel: 'Cliente',
      icon: <Smartphone className="h-4 w-4 shrink-0" />,
    },
    {
      route: '/administracion',
      label: 'Administración',
      shortLabel: 'Admin',
      icon: <Monitor className="h-4 w-4 shrink-0" />,
    },
    {
      route: '/terminal',
      label: 'Terminal',
      shortLabel: 'Terminal',
      icon: <Tablet className="h-4 w-4 shrink-0" />,
    },
  ];

  return (
    <div className="sticky top-0 z-40 border-b border-[#111318]/10 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2.5 px-3 py-2 sm:px-5">
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="hidden sm:flex items-center gap-2.5 text-left group shrink-0"
        >
          <img
            src={state.config.logoUrl}
            alt={state.config.name}
            className="h-11 w-11 object-contain drop-shadow-xs shrink-0"
          />
          <div>
            <p className="text-sm font-extrabold tracking-tight text-[#111318] group-hover:text-[#A16207] transition-colors">
              {state.config.name}
            </p>
            <p className="text-xs font-medium text-[#111318]/55">
              Demo SaaS Local · Datos compartidos
            </p>
          </div>
        </button>

        <nav
          aria-label="Cambiar interfaz"
          className="grid w-full sm:w-auto grid-cols-4 sm:inline-flex items-center gap-1 rounded-2xl bg-[#F3F3F1] p-1 border border-[#111318]/8"
        >
          {items.map((item) => {
            const active = currentRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => onNavigate(item.route)}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-2 sm:px-3.5 min-h-[40px] text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
                  active
                    ? 'bg-[#FACC15] text-[#111318] shadow-xs ring-1 ring-[#111318]/10'
                    : 'text-[#111318]/75 hover:bg-white hover:text-[#111318]'
                }`}
              >
                {item.icon}
                <span className="sm:hidden">{item.shortLabel}</span>
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
};
