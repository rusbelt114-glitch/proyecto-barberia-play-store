import React, { useState } from 'react';
import { ClientLayout, type ClientTabId } from '../../layouts/ClientLayout';
import { useBarberStore } from '../../store/BarberStoreContext';
import { ClientHomeTab } from './ClientHomeTab';
import { ClientCatalogTab, type CatalogSubTab } from './ClientCatalogTab';
import { ClientBookingsTab } from './ClientBookingsTab';
import { ClientClubTab } from './ClientClubTab';
import { ClientProfileTab } from './ClientProfileTab';
import { Modal } from '../../components/Modal';
import { QrCodeSvg } from '../../components/QrCodeSvg';

export const ClientAppPage: React.FC = () => {
  const { state, activeClient } = useBarberStore();
  const [activeTab, setActiveTab] = useState<ClientTabId>('inicio');
  const [catalogSubTab, setCatalogSubTab] = useState<CatalogSubTab>('servicios');
  const [preselectedServiceId, setPreselectedServiceId] = useState<string | undefined>(undefined);
  const [qrModalOpen, setQrModalOpen] = useState(false);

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
    if (tab !== 'citas') {
      setPreselectedServiceId(undefined);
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
        <ClientHomeTab
          onNavigateTab={handleNavigateTab}
          onOpenQrModal={() => setQrModalOpen(true)}
        />
      )}

      {activeTab === 'servicios' && (
        <ClientCatalogTab
          subTab={catalogSubTab}
          onSubTabChange={setCatalogSubTab}
          onBookService={(srvId) => {
            setPreselectedServiceId(srvId);
            setActiveTab('citas');
          }}
        />
      )}

      {activeTab === 'citas' && (
        <ClientBookingsTab preselectedServiceId={preselectedServiceId} />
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

      <Modal
        open={qrModalOpen}
        onClose={() => setQrModalOpen(false)}
        title="Tu QR de acceso rápido"
        subtitle={activeClient.name}
        maxWidthClass="max-w-sm"
      >
        <div className="flex flex-col items-center space-y-3 py-2">
          <QrCodeSvg code={activeClient.qrCode} size={172} />
          <p className="text-xs text-center text-[#20232D]/70 leading-relaxed">
            Escanea este código en el <strong>Terminal presencial</strong> para confirmar tu llegada o
            consultar tus <strong>{activeClient.points} puntos</strong>.
          </p>
        </div>
      </Modal>
    </ClientLayout>
  );
};
