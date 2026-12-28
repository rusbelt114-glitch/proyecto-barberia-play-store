import React, { useEffect } from 'react';
import { BarberStoreProvider, useBarberStore } from './store/BarberStoreContext';
import { ToastContext, useToastProviderState } from './hooks/useToast';
import { useAppRouter } from './hooks/useAppRouter';
import { InterfaceSwitcherBar } from './components/InterfaceSwitcherBar';
import { ToastContainer } from './components/ToastContainer';
import { BarberLoaderOverlay } from './components/BarberLoaderOverlay';
import { SelectorPage } from './pages/SelectorPage';
import { ClientAppPage } from './pages/client/ClientAppPage';
import { AdminPage } from './pages/admin/AdminPage';
import { TerminalPage } from './pages/terminal/TerminalPage';
import type { InterfaceRoute } from './types/domain';

const AppShell: React.FC = () => {
  const { route, navigate } = useAppRouter();
  const { state, loaderState, triggerLoader } = useBarberStore();

  // Initial load greeting with shaving mascot GIF
  useEffect(() => {
    triggerLoader('Preparando tu barbería...', 650);
  }, [triggerLoader]);

  // Keep browser favicon synced with app logo
  useEffect(() => {
    const iconLink = document.querySelector<HTMLLinkElement>("link[rel~='icon']");
    if (iconLink && state.config.logoUrl) {
      iconLink.href = state.config.logoUrl;
    }
  }, [state.config.logoUrl]);

  const handleNavigate = (nextRoute: InterfaceRoute) => {
    if (nextRoute !== route) {
      const labelMap: Record<InterfaceRoute, string> = {
        '/': 'Cargando inicio...',
        '/cliente': 'Abriendo App del Cliente...',
        '/administracion': 'Cargando Panel Administrativo...',
        '/terminal': 'Preparando Terminal Presencial...',
      };
      triggerLoader(labelMap[nextRoute], 450);
    }
    navigate(nextRoute);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <InterfaceSwitcherBar currentRoute={route} onNavigate={handleNavigate} />
      <div className="flex-1">
        {route === '/' && <SelectorPage onNavigate={handleNavigate} />}
        {route === '/cliente' && <ClientAppPage />}
        {route === '/administracion' && <AdminPage />}
        {route === '/terminal' && <TerminalPage />}
      </div>
      <ToastContainer />
      <BarberLoaderOverlay visible={loaderState.visible} message={loaderState.message} />
    </div>
  );
};

export function App() {
  const toastState = useToastProviderState();

  return (
    <ToastContext.Provider value={toastState}>
      <BarberStoreProvider>
        <AppShell />
      </BarberStoreProvider>
    </ToastContext.Provider>
  );
}

export default App;
