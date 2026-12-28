import React, { useState } from 'react';
import { Bell, Check, Crown, Edit3, History, Mail, Phone, Ticket } from 'lucide-react';
import { useBarberStore } from '../../store/BarberStoreContext';
import { useToast } from '../../hooks/useToast';
import { QrCodeSvg } from '../../components/QrCodeSvg';
import { StatusBadge } from '../../components/StatusBadge';
import { formatCurrency } from '../../utils/financeUtils';

export const ClientProfileTab: React.FC = () => {
  const {
    state,
    activeClient,
    updateClientProfile,
    cancelClientSubscription,
    markAllClientNotificationsRead,
  } = useBarberStore();
  const { pushToast } = useToast();

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(activeClient.name);
  const [email, setEmail] = useState(activeClient.email);
  const [phone, setPhone] = useState(activeClient.phone);

  const clientNotifications = state.notifications.filter(
    (n) => n.clientId === activeClient.id
  );
  const clientAppointments = state.appointments
    .filter((a) => a.clientId === activeClient.id)
    .sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`));

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateClientProfile(activeClient.id, { name, email, phone });
    setEditing(false);
    pushToast({ title: 'Perfil actualizado', variant: 'success' });
  };

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Personal Header + QR */}
      <section className="saas-card p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <img
              src={activeClient.avatarUrl}
              alt={activeClient.name}
              className="h-16 w-16 rounded-2xl object-cover border-2 border-[#E8EBFA] shadow-xs"
            />
            <div>
              <h2 className="text-xl font-extrabold text-[#20232D]">{activeClient.name}</h2>
              <p className="text-xs sm:text-sm text-[#20232D]/65 flex items-center gap-1.5 mt-0.5">
                <Mail className="h-3.5 w-3.5" /> {activeClient.email}
              </p>
              <p className="text-xs sm:text-sm text-[#20232D]/65 flex items-center gap-1.5 mt-0.5">
                <Phone className="h-3.5 w-3.5" /> {activeClient.phone}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setName(activeClient.name);
              setEmail(activeClient.email);
              setPhone(activeClient.phone);
              setEditing((v) => !v);
            }}
            className="rounded-xl bg-[#F5F6FA] p-2.5 min-h-[42px] min-w-[42px] flex items-center justify-center text-[#303D83] hover:bg-[#E8EBFA] transition-colors"
            aria-label="Editar perfil"
          >
            <Edit3 className="h-4 w-4" />
          </button>
        </div>

        {editing && (
          <form onSubmit={handleSave} className="space-y-3 pt-3 border-t border-[#20232D]/8">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nombre completo"
              className="w-full rounded-xl border border-[#20232D]/12 px-3.5 py-2.5 text-sm"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Correo electrónico"
                className="w-full rounded-xl border border-[#20232D]/12 px-3.5 py-2.5 text-sm"
              />
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Teléfono"
                className="w-full rounded-xl border border-[#20232D]/12 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded-xl px-4 min-h-[40px] text-sm font-semibold text-[#20232D]/60"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#4655A5] px-5 min-h-[40px] text-sm font-bold text-white"
              >
                <Check className="h-4 w-4" />
                Guardar
              </button>
            </div>
          </form>
        )}

        <div className="flex flex-col items-center rounded-2xl bg-[#F5F6FA] p-5 border border-[#20232D]/6">
          <QrCodeSvg code={activeClient.qrCode} size={148} />
          <p className="mt-3 text-xs sm:text-sm text-[#20232D]/65 text-center leading-relaxed">
            Presenta este QR en el Terminal presencial para registrar tu llegada o consultar tus puntos.
          </p>
        </div>
      </section>

      {/* Subscriptions & Vouchers */}
      <section className="saas-card p-5 space-y-3">
        <h3 className="text-base font-extrabold text-[#20232D]">Suscripciones y bonos</h3>
        {activeClient.subscription && activeClient.subscription.status === 'activa' ? (
          <div className="rounded-2xl bg-[#E8EBFA]/65 p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Crown className="h-5 w-5 text-[#303D83]" />
              <div>
                <p className="text-sm font-extrabold text-[#20232D]">
                  {activeClient.subscription.planName}
                </p>
                <p className="text-xs sm:text-sm text-[#20232D]/70">
                  {activeClient.subscription.cutsRemaining} de {activeClient.subscription.cutsIncluded}{' '}
                  disponibles · Renueva {activeClient.subscription.nextRenewalAt}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                cancelClientSubscription(activeClient.id);
                pushToast({
                  title: 'Suscripción cancelada',
                  description: 'Se actualizó el estado en Administración.',
                  variant: 'info',
                });
              }}
              className="rounded-xl bg-white px-3.5 min-h-[40px] text-xs sm:text-sm font-bold text-[#DC5252] border border-[#DC5252]/20"
            >
              Cancelar
            </button>
          </div>
        ) : (
          <p className="text-sm text-[#20232D]/60">No tienes una suscripción mensual activa.</p>
        )}

        {activeClient.vouchers.length > 0 && (
          <div className="space-y-2 pt-1">
            {activeClient.vouchers.map((v) => (
              <div
                key={v.id}
                className="flex items-center justify-between rounded-2xl bg-[#F5F6FA] px-4 py-3 text-xs sm:text-sm"
              >
                <span className="inline-flex items-center gap-2 font-bold text-[#20232D]">
                  <Ticket className="h-4 w-4 text-[#4655A5]" />
                  {v.name}
                </span>
                <span className="font-bold text-[#303D83]">
                  {v.remainingUses}/{v.totalUses} usos · Vence {v.expiresAt}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Notifications Inbox */}
      <section className="saas-card p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-[#4655A5]" />
            <h3 className="text-base font-extrabold text-[#20232D]">Notificaciones</h3>
          </div>
          {clientNotifications.some((n) => !n.read) && (
            <button
              type="button"
              onClick={() => markAllClientNotificationsRead(activeClient.id)}
              className="text-xs sm:text-sm font-bold text-[#4655A5] hover:underline"
            >
              Marcar leídas
            </button>
          )}
        </div>

        {clientNotifications.length === 0 ? (
          <p className="text-sm text-[#20232D]/60">No hay notificaciones nuevas.</p>
        ) : (
          <div className="space-y-2.5">
            {clientNotifications.slice(0, 6).map((n) => (
              <div
                key={n.id}
                className={`rounded-2xl p-3.5 border text-sm ${
                  n.read
                    ? 'bg-[#F5F6FA] border-transparent text-[#20232D]/70'
                    : 'bg-[#E8EBFA]/65 border-[#4655A5]/20 text-[#20232D]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-extrabold text-[#303D83]">{n.title}</span>
                  {!n.read && <span className="h-2.5 w-2.5 rounded-full bg-[#4655A5]" />}
                </div>
                <p className="mt-1 leading-relaxed">{n.message}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Visit History */}
      <section className="saas-card p-5 space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <History className="h-5 w-5 text-[#4655A5]" />
            <h3 className="text-base font-extrabold text-[#20232D]">Historial de citas</h3>
          </div>
          <span className="text-xs sm:text-sm font-bold text-[#303D83]">
            Total consumido: {formatCurrency(activeClient.totalSpent, state.config.currencySymbol)}
          </span>
        </div>

        <div className="space-y-2.5">
          {clientAppointments.slice(0, 6).map((apt) => (
            <div
              key={apt.id}
              className="flex items-center justify-between gap-2 rounded-2xl bg-[#F5F6FA] px-4 py-3 text-sm"
            >
              <div className="min-w-0">
                <p className="font-bold text-[#20232D] truncate">{apt.serviceName}</p>
                <p className="text-xs text-[#20232D]/60">
                  {apt.date} · {apt.time} · {apt.professionalName}
                </p>
              </div>
              <StatusBadge status={apt.status} compact />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
