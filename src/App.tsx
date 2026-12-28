import React from 'react';
import { BarberStoreProvider } from './store/BarberStoreContext';
import { ToastContext, useToastProviderState } from './hooks/useToast';
import { useAppRouter } from './hooks/useAppRouter';
import { InterfaceSwitcherBar } from './components/InterfaceSwitcherBar';
import { ToastContainer } from './components/ToastContainer';
import { SelectorPage } from './pages/SelectorPage';
import { ClientAppPage } from './pages/client/ClientAppPage';
import { AdminPage } from './pages/admin/AdminPage';
import { TerminalPage } from './pages/terminal/TerminalPage';

const AppShell: React.FC = () => {
  const { route, navigate } = useAppRouter();

  return (
    <div className="min-h-screen flex flex-col">
      <InterfaceSwitcherBar currentRoute={route} onNavigate={navigate} />
      <div className="flex-1">
        {route === '/' && <SelectorPage onNavigate={navigate} />}
        {route === '/cliente' && <ClientAppPage />}
        {route === '/administracion' && <AdminPage />}
        {route === '/terminal' && <TerminalPage />}
      </div>
      <ToastContainer />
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
