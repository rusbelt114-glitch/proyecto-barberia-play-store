import React, { useState } from 'react';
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
  const [preselectedServiceId, setPreselectedServiceId] = useState<string | undefined>(undefined);
  const [preselectedBarberId, setPreselectedBarberId] = useState<string | undefined>(
    activeClient.preferredBarberId
  );

  const unreadCount = state.notifications.filter(
    (n) => n.clientId === activeClient.id && !n.read
  ).length;

  const handleNavigateTab = (
    tab: ClientTabId,
    options?: { catalogSubTab?: CatalogSubTab; serviceId?: string; barberId?: string }
  ) => {
    if (options?.catalogSubTab) {
      setCatalogSubTab(options.catalogSubTab);
    }
    if (options?.serviceId) {
      setPreselectedServiceId(options.serviceId);
    } else if (tab !== 'citas') {
      setPreselectedServiceId(undefined);
    }
    if (options?.barberId) {
      setPreselectedBarberId(options.barberId);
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
      {activeTab === 'inicio' && (
        <ClientHomeTab onNavigateTab={handleNavigateTab} />
      )}

      {activeTab === 'servicios' && (
        <ClientCatalogTab
          subTab={catalogSubTab}
          onSubTabChange={setCatalogSubTab}
          onBookService={(srvId) => {
            setPreselectedServiceId(srvId);
            setPreselectedBarberId(activeClient.preferredBarberId);
            setActiveTab('citas');
          }}
        />
      )}

      {activeTab === 'citas' && (
        <ClientBookingsTab
          preselectedServiceId={preselectedServiceId}
          preselectedBarberId={preselectedBarberId ?? activeClient.preferredBarberId}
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

      {activeTab === 'perfil' && <ClientProfileTab />}
    </ClientLayout>
  );
};
