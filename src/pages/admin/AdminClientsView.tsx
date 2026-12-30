import React, { useMemo, useState } from 'react';
import { Award, Calendar, CheckCircle2, Crown, Plus, Search, UserPlus } from 'lucide-react';
import { useBarberStore } from '../../store/BarberStoreContext';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/Modal';
import { StatusBadge } from '../../components/StatusBadge';
import { daysBetweenISO, getTodayISO } from '../../utils/dateUtils';
import { formatCurrency } from '../../utils/financeUtils';

export const AdminClientsView: React.FC = () => {
  const { state, addClient, confirmLoyaltyStamp, claimFree21stCut } = useBarberStore();
  const { pushToast } = useToast();

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'todos' | 'membresia' | 'inactivos' | 'vip'>('todos');
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [newOpen, setNewOpen] = useState(false);

  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');

  const today = getTodayISO();

  const selectedClient = useMemo(
    () => state.clients.find((c) => c.id === selectedClientId) ?? null,
    [selectedClientId, state.clients]
  );

  const filteredClients = useMemo(() => {
    return state.clients.filter((c) => {
      const inactiveDays = daysBetweenISO(c.lastVisitDate, today);
      if (filter === 'membresia' && c.subscription?.status !== 'activa') return false;
      if (filter === 'inactivos' && inactiveDays < state.config.inactivityThresholdDays) return false;
      if (filter === 'vip' && (c.loyaltyStamps ?? 0) < 15) return false;

      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          c.name.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          c.qrCode.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [filter, search, state.clients, state.config.inactivityThresholdDays, today]);

  const handleCreateClient = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addClient({ name: newName, email: newEmail, phone: newPhone });
    if (!res.ok) {
      pushToast({ title: 'Error', description: res.error, variant: 'error' });
      return;
    }
    pushToast({
      title: 'Cliente agregado al directorio',
      description: `${res.data?.name} · ${res.data?.qrCode}`,
      variant: 'success',
    });
    setNewName('');
    setNewEmail('');
    setNewPhone('');
    setNewOpen(false);
  };

  const selectedClientTimeline = useMemo(() => {
    if (!selectedClient) return [];
    return state.appointments
      .filter((a) => a.clientId === selectedClient.id)
      .sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`));
  }, [selectedClient, state.appointments]);

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-[#131313]">Directorio de Clientes</h1>
          <p className="text-xs sm:text-sm text-[#131313]/60">
            Fichas individuales con validación de sellos 20+1 por barbero, visitas y membresías.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setNewOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#E63D3A] px-4 min-h-[42px] text-xs sm:text-sm font-extrabold text-white shadow-xs hover:bg-[#cf3330]"
        >
          <UserPlus className="h-4 w-4" />
          Nuevo cliente
        </button>
      </div>

      {/* Filters */}
      <div className="saas-card p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#131313]/40" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre, correo o código..."
            className="w-full rounded-xl border border-[#131313]/12 bg-[#F2F2F2] py-2 pl-9 pr-3 text-xs sm:text-sm focus:border-[#E63D3A] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'todos', label: 'Todos' },
              { id: 'membresia', label: 'Con membresía' },
              { id: 'inactivos', label: 'Inactivos' },
              { id: 'vip', label: 'Cerca Corte #21' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`rounded-xl px-3.5 min-h-[36px] text-xs font-extrabold transition-colors ${
                filter === f.id
                  ? 'bg-[#E63D3A] text-white'
                  : 'bg-[#F2F2F2] text-[#131313]/75 hover:text-[#131313]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of Client Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
        {filteredClients.map((client) => {
          const daysAgo = daysBetweenISO(client.lastVisitDate, today);
          const isInactive = daysAgo >= state.config.inactivityThresholdDays;
          const stamps = Math.min(20, client.loyaltyStamps ?? 0);

          return (
            <button
              key={client.id}
              type="button"
              onClick={() => setSelectedClientId(client.id)}
              className="saas-card saas-card-interactive p-4 text-left space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={client.avatarUrl}
                    alt={client.name}
                    className="h-12 w-12 rounded-2xl object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-sm sm:text-base font-extrabold text-[#131313] truncate">
                      {client.name}
                    </p>
                    <p className="text-xs font-mono font-semibold text-[#E63D3A]">{client.qrCode}</p>
                  </div>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold shrink-0 ${
                    isInactive
                      ? 'bg-[#E63D3A]/12 text-[#E63D3A]'
                      : 'bg-[#22A66F]/14 text-[#15803D]'
                  }`}
                >
                  {isInactive ? `Hace ${daysAgo}d` : 'Activo'}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 rounded-xl bg-[#F2F2F2] p-2.5 text-center text-xs">
                <div>
                  <span className="block text-[10px] text-[#131313]/55">Sellos #21</span>
                  <span className="font-extrabold text-[#131313]">{stamps}/20</span>
                </div>
                <div>
                  <span className="block text-[10px] text-[#131313]/55">Visitas</span>
                  <span className="font-extrabold text-[#131313]">{client.visitsCount}</span>
                </div>
                <div>
                  <span className="block text-[10px] text-[#131313]/55">Consumo</span>
                  <span className="font-extrabold text-[#131313]">
                    {formatCurrency(client.totalSpent, state.config.currencySymbol)}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-[#131313]/65">
                <span className="inline-flex items-center gap-1 font-semibold">
                  <Crown className="h-3.5 w-3.5 text-[#E63D3A]" />
                  {client.subscription?.status === 'activa'
                    ? client.subscription.planName
                    : 'Pago por cita'}
                </span>
                <span>Última: {client.lastVisitDate}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Individual Client Detail Modal */}
      <Modal
        open={Boolean(selectedClient)}
        onClose={() => setSelectedClientId(null)}
        title={selectedClient?.name ?? 'Ficha de cliente'}
        subtitle={selectedClient ? `${selectedClient.email} · ${selectedClient.phone}` : undefined}
        maxWidthClass="max-w-2xl"
      >
        {selectedClient && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#131313] text-white p-4">
              <div className="flex items-center gap-3">
                <img
                  src={selectedClient.avatarUrl}
                  alt={selectedClient.name}
                  className="h-14 w-14 rounded-2xl object-cover border border-[#E63D3A]"
                />
                <div>
                  <p className="text-sm font-extrabold text-white">
                    {selectedClient.subscription?.status === 'activa'
                      ? `${selectedClient.subscription.planName} · ${
                          selectedClient.subscription.preferredBarberName ?? 'Barbero asignado'
                        }`
                      : 'Sin suscripción mensual'}
                  </p>
                  <p className="text-xs text-[#E63D3A]">
                    Frecuencia promedio: cada{' '}
                    {Math.max(
                      12,
                      Math.round(
                        Math.max(30, daysBetweenISO(selectedClient.createdAt, today)) /
                          Math.max(1, selectedClient.visitsCount)
                      )
                    )}{' '}
                    días
                  </p>
                </div>
              </div>

              <div className="flex gap-4 text-right">
                <div>
                  <span className="text-[10px] uppercase text-white/60 block">Sellos 20+1</span>
                  <span className="text-lg font-extrabold text-[#E63D3A] flex items-center gap-1">
                    <Award className="h-4 w-4" />
                    {Math.min(20, selectedClient.loyaltyStamps ?? 0)}/20
                  </span>
                </div>
                <div>
                  <span className="text-[10px] uppercase text-white/60 block">Total consumido</span>
                  <span className="text-lg font-extrabold text-[#22A66F]">
                    {formatCurrency(selectedClient.totalSpent, state.config.currencySymbol)}
                  </span>
                </div>
              </div>
            </div>

            {/* Barber confirmation box for 20+1 reward */}
            <div className="rounded-2xl bg-[#F2F2F2] border border-[#DAD9D4] p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-extrabold text-[#131313]">
                  Confirmación presencial del barbero (Fidelidad 20 + 1)
                </p>
                <p className="text-xs text-[#9D9C98]">
                  Solo el barbero valida un corte terminado para evitar sellos falsos.
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const barberName =
                      state.professionals.find((p) => p.id === selectedClient.preferredBarberId)
                        ?.name ?? 'Barbero';
                    const res = confirmLoyaltyStamp(selectedClient.id, barberName);
                    if (!res.ok) {
                      pushToast({ title: 'Aviso', description: res.error, variant: 'info' });
                      return;
                    }
                    pushToast({
                      title: 'Sello validado (+1)',
                      description: `Confirmado para ${selectedClient.name}.`,
                      variant: 'success',
                    });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#131313] px-3.5 py-2 text-xs font-extrabold text-white hover:bg-[#E63D3A] transition-colors"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Confirmar visita (+1)
                </button>
                {(selectedClient.loyaltyStamps ?? 0) >= 20 && (
                  <button
                    type="button"
                    onClick={() => {
                      const res = claimFree21stCut(selectedClient.id);
                      if (res.ok) {
                        pushToast({
                          title: '¡Corte #21 Gratis validado!',
                          description: `Canjeado con pedicure para ${selectedClient.name}.`,
                          variant: 'success',
                        });
                      }
                    }}
                    className="rounded-xl bg-[#22A66F] px-3.5 py-2 text-xs font-extrabold text-white"
                  >
                    Canjear #21 Gratis
                  </button>
                )}
              </div>
            </div>

            {selectedClient.notes && (
              <p className="rounded-xl bg-[#DAD9D4]/70 px-3.5 py-2.5 text-xs sm:text-sm text-[#131313]">
                <strong>Notas de estilo:</strong> {selectedClient.notes}
              </p>
            )}

            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#131313]/60">
                Línea de tiempo de visitas ({selectedClientTimeline.length})
              </h4>
              {selectedClientTimeline.length === 0 ? (
                <p className="text-xs text-[#131313]/55 py-2">
                  Sin movimientos registrados todavía.
                </p>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {selectedClientTimeline.map((apt) => (
                    <div
                      key={apt.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-[#131313]/10 p-3 text-xs sm:text-sm"
                    >
                      <div className="flex items-center gap-2.5">
                        <Calendar className="h-4 w-4 text-[#E63D3A]" />
                        <div>
                          <p className="font-bold text-[#131313]">{apt.serviceName}</p>
                          <p className="text-xs text-[#131313]/60">
                            {apt.date} · {apt.time} · {apt.professionalName}
                          </p>
                        </div>
                      </div>
                      <StatusBadge status={apt.status} compact />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Add Client Modal */}
      <Modal
        open={newOpen}
        onClose={() => setNewOpen(false)}
        title="Registrar nuevo cliente"
      >
        <form onSubmit={handleCreateClient} className="space-y-3">
          <div>
            <label className="text-xs font-bold text-[#131313]">Nombre completo</label>
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Ej. Luis Fernández"
              className="mt-1 w-full rounded-xl border border-[#131313]/15 px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-[#131313]">Correo electrónico</label>
            <input
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="luis@ejemplo.com"
              className="mt-1 w-full rounded-xl border border-[#131313]/15 px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-[#131313]">Teléfono</label>
            <input
              type="text"
              value={newPhone}
              onChange={(e) => setNewPhone(e.target.value)}
              placeholder="+58 412 000 0000"
              className="mt-1 w-full rounded-xl border border-[#131313]/15 px-3 py-2.5 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setNewOpen(false)}
              className="rounded-xl px-4 py-2 text-sm font-semibold text-[#131313]/70"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#E63D3A] px-5 py-2.5 text-sm font-extrabold text-white"
            >
              <Plus className="h-4 w-4" />
              Crear ficha
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
