import React from 'react';
import { Award, CheckCircle2, Crown, Lock, ShieldCheck, Sparkles } from 'lucide-react';
import { useBarberStore } from '../../store/BarberStoreContext';
import { useToast } from '../../hooks/useToast';

interface ClientClubTabProps {
  onGoToSubscriptions: () => void;
}

export const ClientClubTab: React.FC<ClientClubTabProps> = ({ onGoToSubscriptions }) => {
  const { state, activeClient, claimFree21stCut } = useBarberStore();
  const { pushToast } = useToast();

  const stampsCount = Math.min(20, activeClient.loyaltyStamps ?? 0);
  const progressPct = Math.round((stampsCount / 20) * 100);
  const isReadyFor21st = stampsCount >= 20 || activeClient.free21stReady;

  const preferredBarber = state.professionals.find(
    (p) => p.id === (activeClient.subscription?.preferredBarberId ?? activeClient.preferredBarberId)
  );

  const verifiedAppointments = state.appointments.filter(
    (a) => a.clientId === activeClient.id && a.status === 'completado' && a.pointsAwarded
  );

  const handleRequest21stReward = () => {
    const res = claimFree21stCut(activeClient.id);
    if (!res.ok) {
      pushToast({ title: 'Aún faltan visitas', description: res.error, variant: 'error' });
      return;
    }
    pushToast({
      title: '¡Corte #21 Gratis + Pedicure canjeado!',
      description: 'Validado en sistema. Tu tarjeta inició una nueva meta de 20 visitas.',
      variant: 'success',
    });
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Dark Loyalty Punch Card 20 + 1 */}
      <section className="rounded-[22px] bg-[#131313] p-5 sm:p-6 text-white shadow-lg space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E63D3A] px-3 py-1 text-xs font-extrabold text-white">
              <Award className="h-3.5 w-3.5" />
              Recompensa por fidelidad
            </span>
            <h2 className="mt-2.5 text-xl font-extrabold text-white">
              20 cortes → El #21 es GRATIS
            </h2>
            <p className="text-xs sm:text-sm text-[#DAD9D4] mt-0.5">
              Incluye corte completo + pedicure VIP con tu barbero
            </p>
          </div>

          <div className="text-right shrink-0">
            <p className="text-3xl font-extrabold leading-none text-[#E63D3A]">
              {stampsCount}
            </p>
            <p className="text-xs font-bold text-[#9D9C98] mt-1">de 20 sellos</p>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-[#DAD9D4]">
            <span>Progreso verificado</span>
            <span className="font-extrabold text-white">{progressPct}%</span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-white/12 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#E63D3A] transition-all duration-300"
              style={{ width: `${Math.max(4, progressPct)}%` }}
            />
          </div>
        </div>

        {/* 20 Stamps Grid + #21 Free Slot */}
        <div className="grid grid-cols-7 gap-2 pt-1">
          {Array.from({ length: 20 }, (_, idx) => {
            const num = idx + 1;
            const stamped = num <= stampsCount;
            return (
              <div
                key={num}
                className={`flex h-9 items-center justify-center rounded-xl text-xs font-extrabold transition-all ${
                  stamped
                    ? 'bg-[#E63D3A] text-white shadow-xs'
                    : 'bg-white/8 text-[#9D9C98] border border-white/10'
                }`}
                title={stamped ? `Visita #${num} confirmada` : `Visita #${num} pendiente`}
              >
                {stamped ? <CheckCircle2 className="h-4 w-4" /> : num}
              </div>
            );
          })}
          <div
            className={`col-span-1 flex h-9 items-center justify-center rounded-xl text-[11px] font-extrabold border ${
              isReadyFor21st
                ? 'bg-[#22A66F] text-white border-[#22A66F] animate-pulse'
                : 'bg-[#DAD9D4]/15 text-white border-[#E63D3A]'
            }`}
            title="Corte #21 Gratis + Pedicure"
          >
            #21
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl bg-white/8 px-4 py-3 text-xs sm:text-sm">
          {activeClient.subscription && activeClient.subscription.status === 'activa' ? (
            <>
              <span className="inline-flex items-center gap-2 font-bold text-white">
                <Crown className="h-4 w-4 text-[#E63D3A]" />
                {activeClient.subscription.planName} ({activeClient.subscription.preferredBarberName ?? 'Barbero'})
              </span>
              <span className="font-extrabold text-[#E63D3A]">
                {activeClient.subscription.cutsRemaining}/{activeClient.subscription.cutsIncluded}
              </span>
            </>
          ) : (
            <>
              <span className="text-[#DAD9D4]">
                Sin membresía · Acumulas igual pagando por cita
              </span>
              <button
                type="button"
                onClick={onGoToSubscriptions}
                className="rounded-xl bg-[#E63D3A] px-3 py-1.5 text-xs font-extrabold text-white shrink-0"
              >
                Ver planes
              </button>
            </>
          )}
        </div>
      </section>

      {/* Security / Verification Explanation */}
      <div className="rounded-[20px] bg-[#DAD9D4]/65 border border-[#DAD9D4] px-4 py-3.5 flex items-start gap-3 text-xs sm:text-sm text-[#131313]">
        <Lock className="h-5 w-5 shrink-0 text-[#E63D3A] mt-0.5" />
        <div className="space-y-1">
          <p className="font-extrabold">Validación exclusiva del barbero</p>
          <p className="text-[#131313]/80 leading-relaxed">
            Para evitar sellos falsos, cada corte lo confirma directamente{' '}
            <strong>{preferredBarber?.name ?? 'tu barbero'}</strong> al terminar tu servicio en su
            panel o escaneando en recepción.
          </p>
        </div>
      </div>

      {/* Reward Claim Box */}
      <section className="saas-card p-5 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#F2F2F2] text-[#E63D3A]">
              <Sparkles className="h-6 w-6" />
            </span>
            <div>
              <h3 className="text-base font-extrabold text-[#131313]">
                Premio Corte #21 Gratis + Pedicure
              </h3>
              <p className="text-sm text-[#9D9C98] mt-0.5">
                {isReadyFor21st
                  ? '¡Completaste las 20 visitas! Pídele a tu barbero que valide tu corte #21 gratis.'
                  : `Te faltan ${Math.max(0, 20 - stampsCount)} visitas confirmadas para desbloquearlo.`}
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          disabled={!isReadyFor21st}
          onClick={handleRequest21stReward}
          className={`w-full rounded-2xl min-h-[46px] text-sm font-extrabold transition-colors ${
            isReadyFor21st
              ? 'bg-[#22A66F] text-white hover:opacity-95'
              : 'bg-[#F2F2F2] text-[#9D9C98] cursor-not-allowed'
          }`}
        >
          {isReadyFor21st
            ? 'Confirmar y canjear Corte #21 Gratis'
            : `Faltan ${Math.max(0, 20 - stampsCount)} sellos para desbloquear`}
        </button>
      </section>

      {/* Verified History */}
      <section className="saas-card p-5 space-y-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-[#E63D3A]" />
          <h3 className="text-base font-extrabold text-[#131313]">
            Visitas confirmadas por tu barbero
          </h3>
        </div>

        {verifiedAppointments.length === 0 ? (
          <p className="text-sm text-[#9D9C98]">
            Cuando tu barbero marque una cita como completada aparecerá aquí tu historial validado.
          </p>
        ) : (
          <div className="space-y-2.5">
            {verifiedAppointments.slice(0, 6).map((apt) => (
              <div
                key={apt.id}
                className="flex items-center justify-between rounded-2xl bg-[#F2F2F2] px-4 py-3 text-sm"
              >
                <div>
                  <p className="font-bold text-[#131313]">{apt.serviceName}</p>
                  <p className="text-xs text-[#9D9C98]">
                    {apt.date} · Barbero: {apt.professionalName}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-xl bg-[#22A66F]/15 px-3 py-1 text-xs font-extrabold text-[#15803D]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  +1 sello
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
