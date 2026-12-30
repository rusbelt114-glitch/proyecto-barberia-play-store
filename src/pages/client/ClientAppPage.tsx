import React, { useEffect, useState } from 'react';
import { ClientLayout, type ClientTabId } from '../../layouts/ClientLayout';
import { useBarberStore } from '../../store/BarberStoreContext';
import { ClientHomeTab } from './ClientHomeTab';
import { ClientCatalogTab, type CatalogSubTab } from './ClientCatalogTab';
import { ClientBookingsTab } from './ClientBookingsTab';
import { ClientClubTab } from './ClientClubTab';
import { ClientProfileTab } from './ClientProfileTab';

export const ClientAppPage: React.FC = () => {
  const { state, activeClient } = useBarberStore();
  const [activeTab, setActiveTab] = useState<ClientTabId>('inicio');
  const [catalogSubTab, setCatalogSubTab] = useState<CatalogSubTab>('servicios');

  // If the user switches to an unconfirmed client from Cuenta, return to Inicio
  useEffect(() => {
    if (
      !activeClient.barberConfirmed &&
      (activeTab === 'servicios' || activeTab === 'citas' || activeTab === 'club')
    ) {
      setActiveTab('inicio');
    }
  }, [activeClient.barberConfirmed, activeTab]);

  const unreadCount = state.notifications.filter(
    (n) => n.clientId === activeClient.id && !n.read
  ).length;

  const handleNavigateTab = (
    tab: ClientTabId,
    options?: { catalogSubTab?: CatalogSubTab }
  ) => {
    if (options?.catalogSubTab) {
      setCatalogSubTab(options.catalogSubTab);
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <ClientLayout
      activeTab={activeTab}
      onTabChange={(t) => handleNavigateTab(t)}
      unreadCount={unreadCount}
    >
      {activeTab === 'inicio' && <ClientHomeTab />}

      {activeTab === 'servicios' && (
        <ClientCatalogTab
          subTab={catalogSubTab}
          onSubTabChange={setCatalogSubTab}
          onBookingCompleted={() => {
            setActiveTab('citas');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {activeTab === 'citas' && (
        <ClientBookingsTab
          onGoToServices={() => {
            setCatalogSubTab('servicios');
            setActiveTab('servicios');
          }}
        />
      )}

      {activeTab === 'club' && (
        <ClientClubTab
          onGoToSubscriptions={() => {
            setCatalogSubTab('suscripciones');
            setActiveTab('servicios');
          }}
        />
      )}

      {activeTab === 'perfil' && (
        <ClientProfileTab
          onBarberReset={() => {
            setActiveTab('inicio');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}
    </ClientLayout>
  );
};
