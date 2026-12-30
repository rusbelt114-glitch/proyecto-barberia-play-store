import React, { useState } from 'react';
import {
  Bell,
  Check,
  Crown,
  Edit3,
  Eye,
  EyeOff,
  History,
  Lock,
  LogIn,
  Mail,
  Phone,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { useBarberStore } from '../../store/BarberStoreContext';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/Modal';
import { StatusBadge } from '../../components/StatusBadge';
import { formatCurrency } from '../../utils/financeUtils';

function maskEmail(email: string): string {
  const [user, domain] = email.split('@');
  if (!user || !domain) return '***@***';
  return `${user.slice(0, 2)}***@${domain}`;
}

function maskPhone(phone: string): string {
  const clean = phone.trim();
  if (clean.length <= 4) return '••••';
  return `•••• •••• ${clean.slice(-4)}`;
}

interface ClientProfileTabProps {
  onBarberReset: () => void;
}

export const ClientProfileTab: React.FC<ClientProfileTabProps> = ({ onBarberReset }) => {
  const {
    state,
    activeClient,
    updateClientProfile,
    cancelClientSubscription,
    markAllClientNotificationsRead,
    setClientAuthenticated,
    resetBarberConfirmation,
    addClient,
    setActiveClientId,
  } = useBarberStore();
  const { pushToast } = useToast();

  const [editing, setEditing] = useState(false);
  const [privacyMasked, setPrivacyMasked] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const [name, setName] = useState(activeClient.name);
  const [email, setEmail] = useState(activeClient.email);
  const [phone, setPhone] = useState(activeClient.phone);

  // Registration form inside Auth gateway
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');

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
    pushToast({ title: 'Datos actualizados de forma privada', variant: 'success' });
  };

  const handleQuickAuth = (provider: 'google' | 'email' | 'phone') => {
    setClientAuthenticated(activeClient.id, true, provider);
    setAuthModalOpen(false);
    pushToast({
      title: `Sesión iniciada (${provider === 'google' ? 'Google' : provider === 'email' ? 'Correo' : 'Teléfono OTP'})`,
      description: 'Tus datos personales permanecen ocultos y cifrados en servidor.',
      variant: 'success',
    });
  };

  const handleCreateAccount = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addClient({
      name: regName,
      email: regEmail,
      phone: regPhone,
    });
    if (!res.ok || !res.data) {
      pushToast({ title: 'Completa tu nombre', description: res.error, variant: 'error' });
      return;
    }
    setActiveClientId(res.data.id);
    setAuthModalOpen(false);
    setRegName('');
    setRegEmail('');
    setRegPhone('');
    pushToast({
      title: 'Usuario creado con privacidad',
      description: 'Ya puedes elegir tu barbero y reservar citas.',
      variant: 'success',
    });
  };

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Secure Account & Masked Data Card */}
      <section className="saas-card p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3.5">
            <img
              src={activeClient.avatarUrl}
              alt={activeClient.name}
              className="h-16 w-16 rounded-2xl object-cover border-2 border-[#E63D3A] shadow-xs shrink-0"
            />
            <div className="space-y-0.5">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl font-extrabold text-[#131313] leading-snug">
                  {activeClient.name}
                </h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#22A66F]/15 px-2.5 py-0.5 text-[11px] font-extrabold text-[#15803D]">
                  <Lock className="h-3 w-3" />
                  {activeClient.authProvider === 'google'
                    ? 'Google'
                    : activeClient.authProvider === 'phone'
                      ? 'OTP'
                      : 'Correo'}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#9D9C98] flex items-center gap-1.5 break-all">
                <Mail className="h-3.5 w-3.5 shrink-0" />
                {privacyMasked ? maskEmail(activeClient.email) : activeClient.email}
              </p>
              <p className="text-xs sm:text-sm text-[#9D9C98] flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 shrink-0" />
                {privacyMasked ? maskPhone(activeClient.phone) : activeClient.phone}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setPrivacyMasked((v) => !v)}
              className="rounded-xl bg-[#F2F2F2] border border-[#DAD9D4] p-2.5 min-h-[42px] min-w-[42px] flex items-center justify-center text-[#131313] hover:border-[#131313]"
              title={privacyMasked ? 'Mostrar mis datos' : 'Ocultar mis datos'}
              aria-label={privacyMasked ? 'Mostrar mis datos' : 'Ocultar mis datos'}
            >
              {privacyMasked ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setName(activeClient.name);
                setEmail(activeClient.email);
                setPhone(activeClient.phone);
                setEditing((v) => !v);
              }}
              className="rounded-xl bg-[#131313] p-2.5 min-h-[42px] min-w-[42px] flex items-center justify-center text-white hover:bg-[#E63D3A] transition-colors"
              aria-label="Editar perfil"
            >
              <Edit3 className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="rounded-2xl bg-[#F2F2F2] border border-[#DAD9D4] p-3 flex items-center justify-between gap-2 text-xs">
          <span className="text-[#131313]/80 font-medium">
            Tus datos personales nunca son visibles para otros clientes ni en listas públicas.
          </span>
          <button
            type="button"
            onClick={() => setAuthModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-[#DAD9D4] px-3 py-1.5 font-extrabold text-[#131313] hover:border-[#E63D3A] shrink-0"
          >
            <LogIn className="h-3.5 w-3.5 text-[#E63D3A]" />
            Pasarela usuario
          </button>
        </div>

        {editing && (
          <form onSubmit={handleSave} className="space-y-3 pt-3 border-t border-[#DAD9D4]">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nombre completo"
              className="w-full rounded-xl border border-[#DAD9D4] px-3.5 py-2.5 text-sm focus:border-[#E63D3A] focus:outline-none"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Correo electrónico"
                className="w-full rounded-xl border border-[#DAD9D4] px-3.5 py-2.5 text-sm focus:border-[#E63D3A] focus:outline-none"
              />
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Teléfono"
                className="w-full rounded-xl border border-[#DAD9D4] px-3.5 py-2.5 text-sm focus:border-[#E63D3A] focus:outline-none"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded-xl px-4 min-h-[40px] text-sm font-semibold text-[#9D9C98]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#E63D3A] px-5 min-h-[40px] text-sm font-extrabold text-white"
              >
                <Check className="h-4 w-4" />
                Guardar
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Confirmed Barber Card */}
      <section className="saas-card p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-extrabold text-[#131313]">Tu barbero asignado</h3>
          {activeClient.barberConfirmed && (
            <button
              type="button"
              onClick={() => {
                resetBarberConfirmation(activeClient.id);
                onBarberReset();
                pushToast({
                  title: 'Selecciona tu barbero en Inicio',
                  description: 'Recuerda que beneficios de suscripción no se transfieren entre barberos.',
                  variant: 'info',
                });
              }}
              className="rounded-xl bg-[#F2F2F2] border border-[#DAD9D4] px-3 py-1.5 text-xs font-extrabold text-[#131313] hover:border-[#E63D3A] transition-colors"
            >
              Cambiar de barbero
            </button>
          )}
        </div>
        {(() => {
          const pro = state.professionals.find((p) => p.id === activeClient.preferredBarberId);
          return pro && activeClient.barberConfirmed ? (
            <div className="rounded-2xl bg-[#F2F2F2] border border-[#DAD9D4] p-3.5 flex items-center gap-3">
              <img
                src={pro.avatarUrl}
                alt={pro.name}
                className="h-12 w-12 rounded-2xl object-cover shrink-0"
              />
              <div>
                <p className="text-sm font-extrabold text-[#131313]">{pro.name}</p>
                <p className="text-xs text-[#9D9C98]">{pro.specialty}</p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-[#9D9C98]">
              Aún no has confirmado un barbero en la pestaña Inicio.
            </p>
          );
        })()}
      </section>

      {/* Active Subscription */}
      <section className="saas-card p-5 space-y-3">
        <h3 className="text-base font-extrabold text-[#131313]">Tu suscripción con barbero</h3>
        {activeClient.subscription && activeClient.subscription.status === 'activa' ? (
          <div className="rounded-2xl bg-[#DAD9D4]/55 p-4 flex items-center justify-between gap-3 border border-[#DAD9D4]">
            <div className="flex items-center gap-3">
              <Crown className="h-5 w-5 text-[#E63D3A]" />
              <div>
                <p className="text-sm font-extrabold text-[#131313]">
                  {activeClient.subscription.planName} ({formatCurrency(activeClient.subscription.monthlyPrice, '$')}/mes)
                </p>
                <p className="text-xs sm:text-sm text-[#131313]/75">
                  Barbero: {activeClient.subscription.preferredBarberName ?? 'Asignado'} ·{' '}
                  {activeClient.subscription.cutsRemaining} de{' '}
                  {activeClient.subscription.cutsIncluded} cortes · Renueva{' '}
                  {activeClient.subscription.nextRenewalAt}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                cancelClientSubscription(activeClient.id);
                pushToast({
                  title: 'Suscripción cancelada',
                  description: 'No se cobrarán renovaciones automáticas.',
                  variant: 'info',
                });
              }}
              className="rounded-xl bg-white px-3.5 min-h-[40px] text-xs sm:text-sm font-bold text-[#E63D3A] border border-[#E63D3A]/35"
            >
              Cancelar
            </button>
          </div>
        ) : (
          <p className="text-sm text-[#9D9C98]">
            Actualmente pagas por cita (sin suscripción mensual activa).
          </p>
        )}
      </section>

      {/* Notifications Inbox */}
      <section className="saas-card p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-[#E63D3A]" />
            <h3 className="text-base font-extrabold text-[#131313]">Notificaciones</h3>
          </div>
          {clientNotifications.some((n) => !n.read) && (
            <button
              type="button"
              onClick={() => markAllClientNotificationsRead(activeClient.id)}
              className="text-xs sm:text-sm font-extrabold text-[#131313] underline decoration-[#E63D3A] decoration-2 underline-offset-4"
            >
              Marcar leídas
            </button>
          )}
        </div>

        {clientNotifications.length === 0 ? (
          <p className="text-sm text-[#9D9C98]">No hay notificaciones nuevas.</p>
        ) : (
          <div className="space-y-2.5">
            {clientNotifications.slice(0, 6).map((n) => (
              <div
                key={n.id}
                className={`rounded-2xl p-3.5 border text-sm ${
                  n.read
                    ? 'bg-[#F2F2F2] border-transparent text-[#9D9C98]'
                    : 'bg-[#DAD9D4]/45 border-[#E63D3A]/45 text-[#131313]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-extrabold text-[#131313]">{n.title}</span>
                  {!n.read && <span className="h-2.5 w-2.5 rounded-full bg-[#E63D3A]" />}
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
            <History className="h-5 w-5 text-[#E63D3A]" />
            <h3 className="text-base font-extrabold text-[#131313]">Resumen de actividad</h3>
          </div>
          <span className="text-xs sm:text-sm font-extrabold text-[#131313]">
            Total: {formatCurrency(activeClient.totalSpent, state.config.currencySymbol)}
          </span>
        </div>

        <div className="space-y-2.5">
          {clientAppointments.slice(0, 6).map((apt) => (
            <div
              key={apt.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#F2F2F2] px-4 py-3 text-sm"
            >
              <div className="space-y-0.5">
                <p className="font-bold text-[#131313] whitespace-nowrap leading-snug">{apt.serviceName}</p>
                <p className="text-xs text-[#9D9C98] leading-snug">
                  {apt.date} · {apt.time} · {apt.professionalName}
                </p>
              </div>
              <StatusBadge status={apt.status} compact />
            </div>
          ))}
        </div>
      </section>

      {/* Play Store Account Deletion Compliance */}
      <section className="saas-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 border border-[#DAD9D4]">
        <div className="flex items-start gap-2.5 flex-1 min-w-[200px]">
          <ShieldAlert className="h-5 w-5 text-[#E63D3A] shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="text-xs sm:text-sm font-extrabold text-[#131313] leading-snug">
              Privacidad y eliminación (Play Store)
            </p>
            <p className="text-xs text-[#9D9C98] leading-relaxed">
              Puedes solicitar el borrado definitivo de tu cuenta en cualquier momento.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setDeleteModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E63D3A]/40 px-3.5 min-h-[40px] text-xs font-extrabold text-[#E63D3A] hover:bg-[#E63D3A] hover:text-white transition-colors shrink-0"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Eliminar cuenta
        </button>
      </section>

      {/* Auth / Registration Gateway Modal */}
      <Modal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        title="Pasarela de acceso y registro"
        subtitle="Acceso seguro sin exponer tus datos"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-2.5">
            <button
              type="button"
              onClick={() => handleQuickAuth('google')}
              className="w-full rounded-2xl bg-[#131313] text-white min-h-[46px] text-sm font-extrabold hover:bg-[#E63D3A] transition-colors"
            >
              Continuar con Google (OAuth 2.0)
            </button>
            <button
              type="button"
              onClick={() => handleQuickAuth('phone')}
              className="w-full rounded-2xl bg-[#F2F2F2] border border-[#DAD9D4] text-[#131313] min-h-[44px] text-sm font-bold hover:border-[#131313]"
            >
              Entrar con código SMS / WhatsApp OTP
            </button>
          </div>

          <div className="space-y-2 pt-3 border-t border-[#DAD9D4]">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#9D9C98]">
              Cambiar cuenta de prueba (Demo)
            </p>
            <div className="flex flex-wrap gap-2">
              {state.clients.slice(0, 4).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setActiveClientId(c.id);
                    setAuthModalOpen(false);
                    pushToast({ title: `Sesión iniciada como ${c.name}`, variant: 'info' });
                  }}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold border transition-colors ${
                    c.id === activeClient.id
                      ? 'bg-[#E63D3A] text-white border-[#E63D3A]'
                      : 'bg-[#F2F2F2] text-[#131313] border-[#DAD9D4]'
                  }`}
                >
                  {c.name.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleCreateAccount} className="space-y-2.5 pt-3 border-t border-[#DAD9D4]">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#9D9C98]">
              O crear usuario nuevo con correo
            </p>
            <input
              type="text"
              required
              value={regName}
              onChange={(e) => setRegName(e.target.value)}
              placeholder="Tu nombre"
              className="w-full rounded-xl border border-[#DAD9D4] px-3.5 py-2.5 text-sm focus:border-[#E63D3A] focus:outline-none"
            />
            <input
              type="email"
              required
              value={regEmail}
              onChange={(e) => setRegEmail(e.target.value)}
              placeholder="Correo electrónico"
              className="w-full rounded-xl border border-[#DAD9D4] px-3.5 py-2.5 text-sm focus:border-[#E63D3A] focus:outline-none"
            />
            <input
              type="tel"
              value={regPhone}
              onChange={(e) => setRegPhone(e.target.value)}
              placeholder="Teléfono (+58 ...)"
              className="w-full rounded-xl border border-[#DAD9D4] px-3.5 py-2.5 text-sm focus:border-[#E63D3A] focus:outline-none"
            />
            <button
              type="submit"
              className="w-full rounded-2xl bg-[#E63D3A] min-h-[44px] text-sm font-extrabold text-white hover:bg-[#cf3330]"
            >
              Crear cuenta protegida
            </button>
          </form>
        </div>
      </Modal>

      {/* Account Deletion Modal */}
      <Modal
        open={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Eliminar cuenta y datos"
        subtitle="Requisito obligatorio de privacidad Google Play"
      >
        <div className="space-y-4">
          <p className="text-sm text-[#131313]/80 leading-relaxed">
            En producción (Firebase / Supabase), confirmar esta acción eliminará permanentemente tu
            perfil, correo, teléfono y tokens de sesión, conservando únicamente registros contables
            anonimizados si la ley fiscal local lo exige.
          </p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setDeleteModalOpen(false)}
              className="rounded-xl px-4 min-h-[42px] text-sm font-semibold text-[#9D9C98]"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => {
                setDeleteModalOpen(false);
                pushToast({
                  title: 'Solicitud de borrado simulada',
                  description: 'Flujo de eliminación de cuenta listo para verificación en Play Store.',
                  variant: 'info',
                });
              }}
              className="rounded-xl bg-[#E63D3A] px-4 min-h-[42px] text-sm font-extrabold text-white"
            >
              Confirmar eliminación
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
