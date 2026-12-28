import React, { useMemo, useState } from 'react';
import {
  Award,
  CalendarCheck,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Crown,
  QrCode,
  ScanLine,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { TerminalLayout } from '../../layouts/TerminalLayout';
import { useBarberStore } from '../../store/BarberStoreContext';
import { useToast } from '../../hooks/useToast';
import { BookingWizard } from '../../components/BookingWizard';
import { StatusBadge } from '../../components/StatusBadge';
import type { Client } from '../../types/domain';
import { getTodayISO } from '../../utils/dateUtils';
import { getLoyaltyTier } from '../../utils/financeUtils';

type TerminalScreen =
  | 'menu'
  | 'identify'
  | 'cita_hoy'
  | 'checkin_ok'
  | 'reservar'
  | 'club';

type TerminalIntent = 'checkin' | 'reservar' | 'club';

export const TerminalPage: React.FC = () => {
  const { state, checkInAppointment } = useBarberStore();
  const { pushToast } = useToast();

  const [screen, setScreen] = useState<TerminalScreen>('menu');
  const [intent, setIntent] = useState<TerminalIntent>('checkin');
  const [qrInput, setQrInput] = useState('SSVE-CLI-001');
  const [scanning, setScanning] = useState(false);
  const [identifiedClientId, setIdentifiedClientId] = useState<string>(state.activeClientId);
  const [checkedInServiceName, setCheckedInServiceName] = useState<string>('');
  const [checkedInProName, setCheckedInProName] = useState<string>('');

  const identifiedClient: Client = useMemo(
    () => state.clients.find((c) => c.id === identifiedClientId) ?? state.clients[0],
    [identifiedClientId, state.clients]
  );

  const today = getTodayISO();

  const clientTodayAppointments = useMemo(
    () =>
      state.appointments.filter(
        (a) =>
          a.clientId === identifiedClient.id &&
          a.date === today &&
          a.status !== 'cancelado'
      ),
    [identifiedClient.id, state.appointments, today]
  );

  const openIntent = (nextIntent: TerminalIntent) => {
    setIntent(nextIntent);
    setScreen('identify');
  };

  const resolveClientByCode = (code: string) => {
    const clean = code.trim().toUpperCase();
    const found = state.clients.find(
      (c) => c.qrCode.toUpperCase() === clean || c.name.toUpperCase().includes(clean)
    );
    if (!found) {
      pushToast({
        title: 'QR no encontrado',
        description: 'Prueba con SSVE-CLI-001 o selecciona un perfil rápido.',
        variant: 'error',
      });
      return;
    }

    setIdentifiedClientId(found.id);
    if (intent === 'checkin') setScreen('cita_hoy');
    if (intent === 'reservar') setScreen('reservar');
    if (intent === 'club') setScreen('club');
  };

  const simulateQrScan = (client: Client) => {
    setScanning(true);
    setQrInput(client.qrCode);
    window.setTimeout(() => {
      setScanning(false);
      resolveClientByCode(client.qrCode);
    }, 450);
  };

  const handleConfirmArrival = (appointmentId: string, serviceName: string, proName: string) => {
    const res = checkInAppointment(appointmentId);
    if (!res.ok) {
      pushToast({ title: 'Error al registrar llegada', description: res.error, variant: 'error' });
      return;
    }
    setCheckedInServiceName(serviceName);
    setCheckedInProName(proName);
    setScreen('checkin_ok');
    pushToast({
      title: 'Llegada registrada en recepción',
      description: `${identifiedClient.name} · ${serviceName}`,
      variant: 'success',
    });
  };

  const resetToMenu = () => {
    setScreen('menu');
    setScanning(false);
  };

  return (
    <TerminalLayout showBack={screen !== 'menu'} onBackHome={resetToMenu}>
      {/* SCREEN 1: MAIN VERTICAL TOUCH MENU */}
      {screen === 'menu' && (
        <div className="space-y-5 animate-fade-in my-auto">
          <div className="text-center space-y-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8EBFA] px-3 py-1 text-xs font-bold text-[#303D83]">
              <Sparkles className="h-3.5 w-3.5" />
              Bienvenido · Toca una opción
            </span>
            <h2 className="text-2xl font-extrabold text-[#20232D]">
              ¿Qué deseas hacer hoy?
            </h2>
            <p className="text-xs text-[#20232D]/65">
              Identifícate con tu QR en segundos sin hacer fila.
            </p>
          </div>

          <div className="space-y-3.5">
            <button
              type="button"
              onClick={() => openIntent('checkin')}
              className="w-full rounded-[20px] bg-gradient-to-r from-[#303D83] to-[#4655A5] p-6 text-left text-white shadow-lg transition-transform active:scale-[0.99] hover:brightness-105 flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/18">
                  <CalendarCheck className="h-7 w-7" />
                </span>
                <div>
                  <p className="text-xl font-extrabold">Tengo una cita</p>
                  <p className="text-xs text-[#E8EBFA] mt-0.5">
                    Escanea tu QR y confirma tu llegada
                  </p>
                </div>
              </div>
              <QrCode className="h-6 w-6 opacity-80 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => openIntent('reservar')}
              className="w-full rounded-[20px] bg-white border-2 border-[#4655A5]/20 p-6 text-left text-[#20232D] shadow-sm transition-all active:scale-[0.99] hover:border-[#4655A5] flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#E8EBFA] text-[#303D83]">
                  <CalendarPlus className="h-7 w-7" />
                </span>
                <div>
                  <p className="text-xl font-extrabold">Quiero reservar</p>
                  <p className="text-xs text-[#20232D]/65 mt-0.5">
                    Elige servicio, profesional y hora disponible
                  </p>
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => openIntent('club')}
              className="w-full rounded-[20px] bg-white border-2 border-[#22A66F]/25 p-6 text-left text-[#20232D] shadow-sm transition-all active:scale-[0.99] hover:border-[#22A66F] flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#22A66F]/15 text-[#177A50]">
                  <Crown className="h-7 w-7" />
                </span>
                <div>
                  <p className="text-xl font-extrabold">Acceder a mi club</p>
                  <p className="text-xs text-[#20232D]/65 mt-0.5">
                    Consulta tus puntos, membresía y vuelve a reservar
                  </p>
                </div>
              </div>
            </button>
          </div>
        </div>
      )}

      {/* SCREEN 2: QR IDENTIFICATION SIMULATOR */}
      {screen === 'identify' && (
        <div className="space-y-5 animate-fade-in">
          <div className="text-center space-y-1">
            <h2 className="text-xl font-extrabold text-[#20232D]">Identificación por QR</h2>
            <p className="text-xs text-[#20232D]/65">
              Acerca el QR de tu App Cliente o selecciona un socio de prueba.
            </p>
          </div>

          {/* Simulated Scanner Frame */}
          <div className="rounded-3xl bg-[#20232D] p-6 text-center text-white relative overflow-hidden">
            <div className="mx-auto flex h-36 w-36 items-center justify-center rounded-2xl border-2 border-dashed border-[#E8EBFA]/60 relative">
              <ScanLine
                className={`h-16 w-16 text-[#22A66F] ${scanning ? 'animate-bounce' : ''}`}
              />
            </div>
            <p className="mt-3 text-xs font-medium text-[#E8EBFA]">
              {scanning ? 'Leyendo código QR...' : 'Lector óptico listo'}
            </p>

            <div className="mt-4 flex gap-2">
              <input
                type="text"
                value={qrInput}
                onChange={(e) => setQrInput(e.target.value)}
                placeholder="Ej. SSVE-CLI-001"
                className="flex-1 rounded-xl bg-white/12 border border-white/20 px-3.5 py-2.5 text-sm font-mono text-white placeholder:text-white/45 focus:outline-none focus:border-[#22A66F]"
              />
              <button
                type="button"
                onClick={() => resolveClientByCode(qrInput)}
                className="rounded-xl bg-[#22A66F] px-5 py-2.5 text-sm font-bold text-white hover:opacity-95"
              >
                Validar
              </button>
            </div>
          </div>

          {/* Quick Tap Clients */}
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#20232D]/55">
              Simular escaneo rápido de socio:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {state.clients.slice(0, 4).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => simulateQrScan(c)}
                  className="flex items-center gap-3 rounded-2xl bg-white p-3 border border-[#20232D]/8 hover:border-[#4655A5] text-left transition-all"
                >
                  <img
                    src={c.avatarUrl}
                    alt={c.name}
                    className="h-10 w-10 rounded-xl object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#20232D] truncate">{c.name}</p>
                    <p className="font-mono text-[10px] text-[#4655A5]">{c.qrCode}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SCREEN 3: TODAY'S APPOINTMENTS & CHECK-IN */}
      {screen === 'cita_hoy' && (
        <div className="space-y-4 animate-fade-in">
          <div className="flex items-center gap-3 rounded-2xl bg-white p-3.5 border border-[#20232D]/8">
            <img
              src={identifiedClient.avatarUrl}
              alt={identifiedClient.name}
              className="h-12 w-12 rounded-xl object-cover"
            />
            <div>
              <p className="text-xs text-[#20232D]/55">Cliente identificado</p>
              <p className="text-base font-extrabold text-[#20232D]">{identifiedClient.name}</p>
            </div>
          </div>

          <h3 className="text-sm font-extrabold text-[#20232D]">Tus citas de hoy ({today})</h3>

          {clientTodayAppointments.length === 0 ? (
            <div className="rounded-2xl bg-white p-6 text-center space-y-3 border border-[#20232D]/8">
              <p className="text-sm font-bold text-[#20232D]">No tienes citas pendientes hoy</p>
              <p className="text-xs text-[#20232D]/60">
                Puedes reservar un turno disponible en este momento.
              </p>
              <button
                type="button"
                onClick={() => setScreen('reservar')}
                className="w-full rounded-2xl bg-[#4655A5] py-3.5 text-sm font-bold text-white"
              >
                Reservar ahora
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {clientTodayAppointments.map((apt) => {
                const canCheckIn =
                  apt.status === 'reservado' || apt.status === 'confirmado';
                return (
                  <div
                    key={apt.id}
                    className="rounded-2xl bg-white p-4 border border-[#20232D]/8 space-y-3 shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-base font-extrabold text-[#20232D]">
                          {apt.serviceName}
                        </p>
                        <p className="text-xs text-[#20232D]/65">
                          Con {apt.professionalName}
                        </p>
                      </div>
                      <StatusBadge status={apt.status} />
                    </div>

                    <div className="flex items-center gap-4 text-xs font-semibold text-[#303D83]">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-4 w-4" />
                        {apt.time} ({apt.durationMinutes} min)
                      </span>
                    </div>

                    {canCheckIn ? (
                      <button
                        type="button"
                        onClick={() =>
                          handleConfirmArrival(apt.id, apt.serviceName, apt.professionalName)
                        }
                        className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#22A66F] py-4 text-base font-extrabold text-white shadow-md hover:opacity-95 transition-all"
                      >
                        <UserCheck className="h-5 w-5" />
                        Confirmar mi llegada
                      </button>
                    ) : (
                      <div className="rounded-xl bg-[#E8EBFA]/60 px-3 py-2 text-xs font-semibold text-[#303D83] text-center">
                        Esta cita ya se encuentra en estado: {apt.status.replace('_', ' ')}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SCREEN 4: GREEN CONFIRMATION */}
      {screen === 'checkin_ok' && (
        <div className="my-auto text-center space-y-5 animate-fade-in py-4">
          <div className="relative mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-[#22A66F]/15 text-[#22A66F]">
            <span className="absolute inset-0 rounded-full bg-[#22A66F]/25 animate-pulse-ring" />
            <CheckCircle2 className="h-14 w-14 relative" />
          </div>

          <div className="space-y-2">
            <span className="inline-block rounded-full bg-[#22A66F] px-4 py-1 text-xs font-extrabold uppercase tracking-wider text-white">
              Llegada confirmada
            </span>
            <h2 className="text-2xl font-extrabold text-[#20232D]">
              ¡Hola, {identifiedClient.name.split(' ')[0]}!
            </h2>
            <p className="text-sm text-[#20232D]/75 max-w-sm mx-auto">
              Hemos notificado a recepción y a <strong>{checkedInProName}</strong> para tu{' '}
              <strong>{checkedInServiceName}</strong>. Toma asiento, te llamaremos en unos momentos.
            </p>
          </div>

          <div className="rounded-2xl bg-[#22A66F]/10 border border-[#22A66F]/25 p-4 text-xs text-[#177A50] font-medium">
            Estado actualizado en tiempo real en el Panel Administrativo (<strong>Llegada registrada</strong>).
          </div>

          <button
            type="button"
            onClick={resetToMenu}
            className="w-full rounded-2xl bg-[#303D83] py-4 text-base font-bold text-white shadow-md"
          >
            Finalizar y volver al inicio
          </button>
        </div>
      )}

      {/* SCREEN 5: QUICK TOUCH RESERVATION */}
      {screen === 'reservar' && (
        <div className="space-y-3 animate-fade-in">
          <div className="flex items-center justify-between rounded-2xl bg-white px-4 py-2.5 border border-[#20232D]/8">
            <div className="flex items-center gap-2.5">
              <img
                src={identifiedClient.avatarUrl}
                alt={identifiedClient.name}
                className="h-9 w-9 rounded-xl object-cover"
              />
              <div>
                <p className="text-xs font-bold text-[#20232D]">{identifiedClient.name}</p>
                <p className="text-[11px] text-[#4655A5] font-mono">{identifiedClient.qrCode}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setScreen('identify')}
              className="text-xs font-semibold text-[#4655A5] hover:underline"
            >
              Cambiar socio
            </button>
          </div>

          <div className="rounded-2xl bg-white p-4 border border-[#20232D]/8">
            <BookingWizard
              client={identifiedClient}
              source="terminal"
              touchLarge
              onSuccess={() => setScreen('cita_hoy')}
            />
          </div>
        </div>
      )}

      {/* SCREEN 6: CLUB ACCESS */}
      {screen === 'club' && (
        <div className="space-y-4 animate-fade-in">
          {(() => {
            const tier = getLoyaltyTier(identifiedClient.points);
            return (
              <>
                <div className="rounded-[20px] bg-gradient-to-br from-[#303D83] to-[#4655A5] p-5 text-white shadow-lg space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img
                        src={identifiedClient.avatarUrl}
                        alt={identifiedClient.name}
                        className="h-12 w-12 rounded-2xl object-cover border-2 border-white/30"
                      />
                      <div>
                        <p className="text-xs text-[#E8EBFA]">Nivel {tier.tier}</p>
                        <p className="text-lg font-extrabold">{identifiedClient.name}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-3xl font-extrabold">{identifiedClient.points}</p>
                      <p className="text-[11px] text-[#E8EBFA]">puntos</p>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white/15 p-3 flex items-center justify-between text-xs">
                    {identifiedClient.subscription?.status === 'activa' ? (
                      <>
                        <span className="inline-flex items-center gap-1.5 font-bold">
                          <Crown className="h-4 w-4 text-[#A7F3D0]" />
                          {identifiedClient.subscription.planName}
                        </span>
                        <span className="font-extrabold">
                          {identifiedClient.subscription.cutsRemaining} /{' '}
                          {identifiedClient.subscription.cutsIncluded} disponibles
                        </span>
                      </>
                    ) : (
                      <span>Sin membresía mensual activa</span>
                    )}
                  </div>
                </div>

                <div className="rounded-2xl bg-white p-4 border border-[#20232D]/8 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Award className="h-5 w-5 text-[#22A66F]" />
                    <div>
                      <p className="text-xs font-bold text-[#20232D]">Visitas completadas</p>
                      <p className="text-[11px] text-[#20232D]/60">
                        +{state.config.pointsPerVisit} pts por cada servicio finalizado
                      </p>
                    </div>
                  </div>
                  <span className="text-lg font-extrabold text-[#303D83]">
                    {identifiedClient.visitsCount}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setScreen('reservar')}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#4655A5] py-4 text-base font-extrabold text-white shadow-md hover:bg-[#303D83]"
                >
                  <CalendarPlus className="h-5 w-5" />
                  Reservar nuevamente
                </button>
              </>
            );
          })()}
        </div>
      )}

      {/* Persistent Terminal Footer */}
      <div className="pt-4 mt-4 border-t border-[#20232D]/8 flex items-center justify-between text-[11px] text-[#20232D]/50">
        <span>Terminal Táctil · Sistemas Simples VE</span>
        {screen !== 'menu' && (
          <button
            type="button"
            onClick={resetToMenu}
            className="font-bold text-[#4655A5] hover:underline"
          >
            Volver al menú principal
          </button>
        )}
      </div>
    </TerminalLayout>
  );
};
