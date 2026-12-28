import React, { useMemo, useState } from 'react';
import { AlertTriangle, BellRing, Send, Sparkles } from 'lucide-react';
import { useBarberStore } from '../../store/BarberStoreContext';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/Modal';
import type { Client } from '../../types/domain';
import { daysBetweenISO, getTodayISO } from '../../utils/dateUtils';

export const AdminRecoveryView: React.FC = () => {
  const { state, sendRecoveryNotification } = useBarberStore();
  const { pushToast } = useToast();

  const today = getTodayISO();
  const [targetClient, setTargetClient] = useState<Client | null>(null);
  const [title, setTitle] = useState('¡Te extrañamos en el estudio!');
  const [message, setMessage] = useState(
    'Hace varias semanas desde tu última visita. Reserva esta semana y recibe un detalle cortesía.'
  );
  const [offerCode, setOfferCode] = useState('VUELVE15');

  const inactiveClients = useMemo(() => {
    return state.clients
      .map((c) => ({
        client: c,
        daysInactive: daysBetweenISO(c.lastVisitDate, today),
      }))
      .filter((item) => item.daysInactive >= state.config.inactivityThresholdDays)
      .sort((a, b) => b.daysInactive - a.daysInactive);
  }, [state.clients, state.config.inactivityThresholdDays, today]);

  const handleOpenComposer = (client: Client, days: number) => {
    setTargetClient(client);
    setTitle(`¡Hola ${client.name.split(' ')[0]}, vuelve a ${state.config.name}!`);
    setMessage(
      `Han pasado ${days} días desde tu última visita. Tienes ${client.points} puntos acumulados esperándote.`
    );
    setOfferCode('RETORNO15');
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetClient) return;
    sendRecoveryNotification(targetClient.id, title, message, offerCode.trim() || undefined);
    pushToast({
      title: 'Notificación enviada a App Cliente',
      description: `${targetClient.name} la verá inmediatamente en /cliente → Inicio y Perfil.`,
      variant: 'success',
    });
    setTargetClient(null);
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <div>
        <h1 className="text-xl font-extrabold text-[#111318]">Recuperación de Clientes</h1>
        <p className="text-xs sm:text-sm text-[#111318]/60">
          Detección automática de inactividad (&ge; {state.config.inactivityThresholdDays} días) con
          envío directo a la aplicación del cliente.
        </p>
      </div>

      <div className="rounded-2xl bg-[#FEF9C3] border border-[#FACC15]/60 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#111318] text-[#FACC15]">
            <BellRing className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-extrabold text-[#111318]">
              {inactiveClients.length} clientes detectados con riesgo de abandono
            </p>
            <p className="text-xs sm:text-sm text-[#111318]/75">
              Las notificaciones enviadas aparecen al instante en el panel del cliente seleccionado.
            </p>
          </div>
        </div>
      </div>

      {inactiveClients.length === 0 ? (
        <div className="saas-card p-8 text-center">
          <Sparkles className="h-8 w-8 text-[#22A66F] mx-auto mb-2" />
          <p className="text-sm font-bold text-[#111318]">¡Cartera 100% activa!</p>
          <p className="text-xs text-[#111318]/60">
            Ningún cliente supera los {state.config.inactivityThresholdDays} días de ausencia.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {inactiveClients.map(({ client, daysInactive }) => {
            const isCritical = daysInactive >= 55;
            const sentCount = state.notifications.filter(
              (n) => n.clientId === client.id && n.type === 'recuperacion'
            ).length;

            return (
              <div key={client.id} className="saas-card p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={client.avatarUrl}
                      alt={client.name}
                      className="h-12 w-12 rounded-2xl object-cover"
                    />
                    <div>
                      <p className="text-sm sm:text-base font-extrabold text-[#111318]">
                        {client.name}
                      </p>
                      <p className="text-xs text-[#111318]/60">
                        Última visita: {client.lastVisitDate} · {client.points} pts
                      </p>
                    </div>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
                      isCritical
                        ? 'bg-[#DC5252]/12 text-[#DC5252]'
                        : 'bg-[#FEF9C3] text-[#111318]'
                    }`}
                  >
                    <AlertTriangle className="h-3.5 w-3.5" />
                    {daysInactive} días ausente
                  </span>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#111318]/8">
                  <span className="text-xs text-[#111318]/55">
                    {sentCount > 0
                      ? `${sentCount} alerta(s) enviada(s)`
                      : 'Sin campaña enviada aún'}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleOpenComposer(client, daysInactive)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#FACC15] px-4 min-h-[40px] text-xs sm:text-sm font-extrabold text-[#111318] hover:bg-[#EAB308]"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Enviar notificación
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(targetClient)}
        onClose={() => setTargetClient(null)}
        title={`Enviar campaña a ${targetClient?.name ?? ''}`}
        subtitle="Simulación sincronizada con /cliente"
      >
        <form onSubmit={handleSend} className="space-y-3">
          <div>
            <label className="text-xs font-bold text-[#111318]">Título del aviso</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#111318]/15 px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-[#111318]">Mensaje personalizado</label>
            <textarea
              rows={3}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#111318]/15 px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-[#111318]">Código promocional opcional</label>
            <input
              type="text"
              value={offerCode}
              onChange={(e) => setOfferCode(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#111318]/15 px-3 py-2.5 text-sm font-mono"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setTargetClient(null)}
              className="rounded-xl px-4 py-2 text-sm font-semibold text-[#111318]/70"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#FACC15] px-5 py-2.5 text-sm font-extrabold text-[#111318]"
            >
              <Send className="h-4 w-4" />
              Enviar ahora
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
