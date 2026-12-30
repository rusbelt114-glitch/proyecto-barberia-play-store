import React, { useState } from 'react';
import { AdminLayout, type AdminSectionId } from '../../layouts/AdminLayout';
import { BarberMobileView } from './BarberMobileView';
import { AdminDashboardView } from './AdminDashboardView';
import { AdminAgendaView } from './AdminAgendaView';
import { AdminClientsView } from './AdminClientsView';
import { AdminRecoveryView } from './AdminRecoveryView';
import { AdminSubscriptionsView } from './AdminSubscriptionsView';
import { AdminCommercialView } from './AdminCommercialView';
import { AdminMarketingView } from './AdminMarketingView';
import { AdminReportsView } from './AdminReportsView';
import { AdminSettingsView } from './AdminSettingsView';

export const AdminPage: React.FC = () => {
  const [section, setSection] = useState<AdminSectionId>('barbero');

  return (
    <AdminLayout activeSection={section} onSectionChange={setSection}>
      {section === 'barbero' && <BarberMobileView />}
      {section === 'dashboard' && <AdminDashboardView onNavigateSection={setSection} />}
      {section === 'agenda' && <AdminAgendaView />}
      {section === 'clientes' && <AdminClientsView />}
      {section === 'recuperacion' && <AdminRecoveryView />}
      {section === 'suscripciones' && <AdminSubscriptionsView />}
      {section === 'comercial' && <AdminCommercialView />}
      {section === 'marketing' && <AdminMarketingView />}
      {section === 'reportes' && <AdminReportsView />}
      {section === 'configuracion' && <AdminSettingsView />}
    </AdminLayout>
  );
};
