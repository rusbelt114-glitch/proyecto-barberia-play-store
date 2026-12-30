import React, { useState } from 'react';
import {
  BarChart3,
  Briefcase,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Crown,
  LayoutDashboard,
  MapPin,
  Menu,
  Scissors,
  Settings,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useBarberStore } from '../store/BarberStoreContext';
import { daysBetweenISO, getTodayISO } from '../utils/dateUtils';

export type AdminSectionId =
  | 'barbero'
  | 'dashboard'
  | 'agenda'
  | 'clientes'
  | 'recuperacion'
  | 'suscripciones'
  | 'comercial'
  | 'marketing'
  | 'reportes'
  | 'configuracion';

interface AdminLayoutProps {
  activeSection: AdminSectionId;
  onSectionChange: (section: AdminSectionId) => void;
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  activeSection,
  onSectionChange,
  children,
}) => {
  const { state } = useBarberStore();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const today = getTodayISO();
  const inactiveCount = state.clients.filter(
    (c) => daysBetweenISO(c.lastVisitDate, today) >= state.config.inactivityThresholdDays
  ).length;
  const pendingPaymentsCount = state.pendingPayments.filter(
    (p) => p.status === 'pendiente'
  ).length;

  const navItems: Array<{
    id: AdminSectionId;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }> = [
    {
      id: 'barbero',
      label: 'Vista Barbero',
      icon: <Scissors className="h-4 w-4" />,
      badge: pendingPaymentsCount,
    },
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'agenda', label: 'Agenda', icon: <CalendarDays className="h-4 w-4" /> },
    { id: 'clientes', label: 'Clientes', icon: <Users className="h-4 w-4" /> },
    {
      id: 'recuperacion',
      label: 'Recuperación',
      icon: <UserCheck className="h-4 w-4" />,
      badge: inactiveCount,
    },
    { id: 'suscripciones', label: 'Suscripciones', icon: <Crown className="h-4 w-4" /> },
    { id: 'comercial', label: 'Gestión comercial', icon: <Briefcase className="h-4 w-4" /> },
    { id: 'marketing', label: 'Marketing', icon: <MapPin className="h-4 w-4" /> },
    { id: 'reportes', label: 'Reportes', icon: <BarChart3 className="h-4 w-4" /> },
    { id: 'configuracion', label: 'Configuración', icon: <Settings className="h-4 w-4" /> },
  ];

  const handleSelect = (id: AdminSectionId) => {
    onSectionChange(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F2F2F2] flex flex-col lg:flex-row">
      {/* Slim Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col border-r border-[#131313]/10 bg-white transition-all duration-200 shrink-0 ${
          collapsed ? 'w-[74px]' : 'w-60'
        }`}
      >
        <div className="flex items-center justify-between gap-2 px-3.5 py-3.5 border-b border-[#131313]/8">
          {!collapsed && (
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src={state.config.logoUrl}
                alt={state.config.name}
                className="h-12 w-12 object-contain shrink-0"
              />
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-[#131313] truncate">
                  {state.config.name}
                </p>
                <span className="inline-block rounded-md bg-[#DAD9D4] px-1.5 py-0.5 text-[10px] font-extrabold text-[#131313]">
                  Panel SaaS
                </span>
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            className="rounded-xl p-1.5 text-white/65 hover:bg-[#E63D3A] hover:text-white mx-auto lg:mx-0 transition-colors"
            aria-label={collapsed ? 'Expandir barra lateral' : 'Colapsar barra lateral'}
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        <nav className="flex-1 p-2.5 space-y-1">
          {navItems.map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                title={collapsed ? item.label : undefined}
                className={`w-full flex items-center justify-between gap-2.5 rounded-xl px-3.5 min-h-[44px] text-sm font-bold transition-all ${
                  active
                    ? 'bg-[#E63D3A] text-white shadow-xs'
                    : 'text-[#131313]/75 hover:bg-[#DAD9D4]/65 hover:text-[#131313]'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span className="shrink-0">{item.icon}</span>
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </span>
                {!collapsed && item.badge && item.badge > 0 ? (
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-extrabold ${
                      active ? 'bg-[#131313] text-[#E63D3A]' : 'bg-[#E63D3A]/12 text-[#E63D3A]'
                    }`}
                  >
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Mobile / Tablet Top Subheader */}
      <div className="lg:hidden bg-white border-b border-[#131313]/10 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="rounded-xl p-2.5 min-h-[42px] min-w-[42px] flex items-center justify-center bg-[#E63D3A] text-white"
            aria-label="Abrir menú administrativo"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <span className="text-base font-extrabold text-[#131313]">
            {navItems.find((n) => n.id === activeSection)?.label}
          </span>
        </div>
        <span className="rounded-full bg-[#131313] px-3 py-1 text-xs font-bold text-[#E63D3A]">
          Administración
        </span>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-[#131313]/10 px-3 py-3 grid grid-cols-2 sm:grid-cols-3 gap-2 animate-fade-in">
          {navItems.map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`flex items-center gap-2 rounded-xl px-3.5 min-h-[44px] text-xs sm:text-sm font-bold ${
                  active ? 'bg-[#E63D3A] text-white' : 'bg-[#F2F2F2] text-[#131313]/80'
                }`}
              >
                {item.icon}
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Main Workspace */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 max-w-7xl mx-auto w-full space-y-5">
        {children}
      </main>
    </div>
  );
};
