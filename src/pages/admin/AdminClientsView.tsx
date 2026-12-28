import React, { useMemo, useState } from 'react';
import { Award, Calendar, Crown, Plus, Search, UserPlus } from 'lucide-react';
import { useBarberStore } from '../../store/BarberStoreContext';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/Modal';
import { StatusBadge } from '../../components/StatusBadge';
import type { Client } from '../../types/domain';
import { daysBetweenISO, getTodayISO } from '../../utils/dateUtils';
import { formatCurrency, getLoyaltyTier } from '../../utils/financeUtils';

export const AdminClientsView: React.FC = () => {
  const { state, addClient } = useBarberStore();
  const { pushToast } = useToast();

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'todos' | 'membresia' | 'inactivos' | 'vip'>('todos');
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [newOpen, setNewOpen] = useState(false);

  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');

  const today = getTodayISO();

  const filteredClients = useMemo(() => {
    return state.clients.filter((c) => {
      const inactiveDays = daysBetweenISO(c.lastVisitDate, today);
      if (filter === 'membresia' && c.subscription?.status !== 'activa') return false;
      if (filter === 'inactivos' && inactiveDays < state.config.inactivityThresholdDays) return false;
      if (filter === 'vip' && c.points < 150) return false;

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
      description: `${res.data?.name} · QR ${res.data?.qrCode}`,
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
          <h1 className="text-xl font-extrabold text-[#111318]">Directorio de Clientes</h1>
          <p className="text-xs sm:text-sm text-[#111318]/60">
            Fichas individuales con historial de visitas, frecuencia y membresías.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setNewOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#FACC15] px-4 min-h-[42px] text-xs sm:text-sm font-extrabold text-[#111318] shadow-xs hover:bg-[#EAB308]"
        >
          <UserPlus className="h-4 w-4" />
          Nuevo cliente
        </button>
      </div>

      {/* Filters */}
      <div className="saas-card p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#111318]/40" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre, correo o QR..."
            className="w-full rounded-xl border border-[#111318]/12 bg-[#F7F7F5] py-2 pl-9 pr-3 text-xs sm:text-sm focus:border-[#FACC15] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'todos', label: 'Todos' },
              { id: 'membresia', label: 'Con membresía' },
              { id: 'inactivos', label: 'Inactivos' },
              { id: 'vip', label: 'Nivel Oro/Black' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`rounded-xl px-3.5 min-h-[36px] text-xs font-extrabold transition-colors ${
                filter === f.id
                  ? 'bg-[#FACC15] text-[#111318]'
                  : 'bg-[#F7F7F5] text-[#111318]/75 hover:text-[#111318]'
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
          const tier = getLoyaltyTier(client.points);

          return (
            <button
              key={client.id}
              type="button"
              onClick={() => setSelectedClient(client)}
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
                    <p className="text-sm sm:text-base font-extrabold text-[#111318] truncate">
                      {client.name}
                    </p>
                    <p className="text-xs font-mono font-semibold text-[#A16207]">{client.qrCode}</p>
                  </div>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold shrink-0 ${
                    isInactive
                      ? 'bg-[#DC5252]/12 text-[#DC5252]'
                      : 'bg-[#22A66F]/14 text-[#15803D]'
                  }`}
                >
                  {isInactive ? `Hace ${daysAgo}d` : 'Activo'}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 rounded-xl bg-[#F7F7F5] p-2.5 text-center text-xs">
                <div>
                  <span className="block text-[10px] text-[#111318]/55">Puntos</span>
                  <span className="font-extrabold text-[#111318]">{client.points}</span>
                </div>
                <div>
                  <span className="block text-[10px] text-[#111318]/55">Visitas</span>
                  <span className="font-extrabold text-[#111318]">{client.visitsCount}</span>
                </div>
                <div>
                  <span className="block text-[10px] text-[#111318]/55">Consumo</span>
                  <span className="font-extrabold text-[#111318]">
                    {formatCurrency(client.totalSpent, state.config.currencySymbol)}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-[#111318]/65">
                <span className="inline-flex items-center gap-1 font-semibold">
                  <Crown className="h-3.5 w-3.5 text-[#CA8A04]" />
                  {client.subscription?.status === 'activa'
                    ? client.subscription.planName
                    : `Nivel ${tier.tier}`}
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
        onClose={() => setSelectedClient(null)}
        title={selectedClient?.name ?? 'Ficha de cliente'}
        subtitle={selectedClient ? `${selectedClient.email} · ${selectedClient.phone}` : undefined}
        maxWidthClass="max-w-2xl"
      >
        {selectedClient && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#111318] text-white p-4">
              <div className="flex items-center gap-3">
                <img
                  src={selectedClient.avatarUrl}
                  alt={selectedClient.name}
                  className="h-14 w-14 rounded-2xl object-cover border border-[#FACC15]"
                />
                <div>
                  <p className="text-sm font-extrabold text-white">
                    {selectedClient.subscription?.status === 'activa'
                      ? selectedClient.subscription.planName
                      : 'Sin suscripción mensual'}
                  </p>
                  <p className="text-xs text-[#FACC15]">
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
                  <span className="text-[10px] uppercase text-white/60 block">Puntos</span>
                  <span className="text-lg font-extrabold text-[#FACC15] flex items-center gap-1">
                    <Award className="h-4 w-4" />
                    {selectedClient.points}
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

            {selectedClient.notes && (
              <p className="rounded-xl bg-[#FEF9C3]/70 px-3.5 py-2.5 text-xs sm:text-sm text-[#111318]">
                <strong>Notas de estilo:</strong> {selectedClient.notes}
              </p>
            )}

            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#111318]/60">
                Línea de tiempo de visitas ({selectedClientTimeline.length})
              </h4>
              {selectedClientTimeline.length === 0 ? (
                <p className="text-xs text-[#111318]/55 py-2">
                  Sin movimientos registrados todavía.
                </p>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {selectedClientTimeline.map((apt) => (
                    <div
                      key={apt.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-[#111318]/10 p-3 text-xs sm:text-sm"
                    >
                      <div className="flex items-center gap-2.5">
                        <Calendar className="h-4 w-4 text-[#CA8A04]" />
                        <div>
                          <p className="font-bold text-[#111318]">{apt.serviceName}</p>
                          <p className="text-xs text-[#111318]/60">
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
            <label className="text-xs font-bold text-[#111318]">Nombre completo</label>
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Ej. Luis Fernández"
              className="mt-1 w-full rounded-xl border border-[#111318]/15 px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-[#111318]">Correo electrónico</label>
            <input
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="luis@ejemplo.com"
              className="mt-1 w-full rounded-xl border border-[#111318]/15 px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-[#111318]">Teléfono</label>
            <input
              type="text"
              value={newPhone}
              onChange={(e) => setNewPhone(e.target.value)}
              placeholder="+58 412 000 0000"
              className="mt-1 w-full rounded-xl border border-[#111318]/15 px-3 py-2.5 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setNewOpen(false)}
              className="rounded-xl px-4 py-2 text-sm font-semibold text-[#111318]/70"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#FACC15] px-5 py-2.5 text-sm font-extrabold text-[#111318]"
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
