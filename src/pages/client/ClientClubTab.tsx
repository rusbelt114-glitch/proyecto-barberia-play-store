import React from 'react';
import { Award, CheckCircle2, Crown, Gift, ShieldCheck, Sparkles } from 'lucide-react';
import { useBarberStore } from '../../store/BarberStoreContext';
import { useToast } from '../../hooks/useToast';
import { getLoyaltyTier } from '../../utils/financeUtils';

interface ClientClubTabProps {
  onGoToSubscriptions: () => void;
}

export const ClientClubTab: React.FC<ClientClubTabProps> = ({ onGoToSubscriptions }) => {
  const { state, activeClient, redeemLoyaltyReward } = useBarberStore();
  const { pushToast } = useToast();

  const tierInfo = getLoyaltyTier(activeClient.points);
  const completedWithPoints = state.appointments.filter(
    (a) => a.clientId === activeClient.id && a.status === 'completado' && a.pointsAwarded
  );
  const redeemedIds = state.redeemedRewardIdsByClient[activeClient.id] ?? [];

  const handleRedeem = (rewardId: string, title: string, cost: number) => {
    const res = redeemLoyaltyReward(activeClient.id, rewardId);
    if (!res.ok) {
      pushToast({ title: 'No se pudo canjear', description: res.error, variant: 'error' });
      return;
    }
    pushToast({
      title: `¡Canjeado: ${title}!`,
      description: `Se descontaron ${cost} puntos de tu tarjeta digital.`,
      variant: 'success',
    });
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Black & Gold/Yellow Digital Member Card */}
      <section className="rounded-[22px] bg-gradient-to-br from-[#111318] via-[#1B1E26] to-[#292D38] p-5 sm:p-6 text-white shadow-lg border border-[#FACC15]/35 relative overflow-hidden">
        <div className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-[#FACC15]/12" />
        <div className="absolute -left-8 -bottom-10 h-28 w-28 rounded-full bg-white/6" />

        <div className="relative space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FACC15] px-3 py-1 text-xs font-extrabold text-[#111318]">
                <Crown className="h-3.5 w-3.5" />
                Nivel {tierInfo.tier}
              </span>
              <h2 className="mt-2.5 text-xl font-extrabold">{activeClient.name}</h2>
              <p className="font-mono text-xs sm:text-sm text-[#FEF9C3]">{activeClient.qrCode}</p>
            </div>
            <div className="text-right">
              <p className="text-xs uppercase tracking-wider text-white/70">Saldo actual</p>
              <p className="text-4xl font-extrabold leading-tight text-[#FACC15]">
                {activeClient.points}
              </p>
              <p className="text-xs sm:text-sm text-white/80">puntos</p>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs sm:text-sm text-white/80">
              <span>
                {tierInfo.nextTier
                  ? `Progreso hacia nivel ${tierInfo.nextTier}`
                  : 'Nivel máximo Black alcanzado'}
              </span>
              <span className="font-bold text-[#FACC15]">
                {activeClient.points} / {tierInfo.nextThreshold} pts
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#FACC15] transition-all duration-300"
                style={{ width: `${Math.min(100, tierInfo.progressPercent)}%` }}
              />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-2xl bg-white/10 px-4 py-3 text-xs sm:text-sm">
            {activeClient.subscription && activeClient.subscription.status === 'activa' ? (
              <>
                <span className="inline-flex items-center gap-2 font-bold">
                  <Sparkles className="h-4 w-4 text-[#FACC15]" />
                  {activeClient.subscription.planName}
                </span>
                <span className="font-extrabold text-[#FACC15]">
                  {activeClient.subscription.cutsRemaining} / {activeClient.subscription.cutsIncluded}{' '}
                  {state.config.unitLabelPlural}
                </span>
              </>
            ) : (
              <>
                <span className="text-white/80">Sin membresía activa</span>
                <button
                  type="button"
                  onClick={onGoToSubscriptions}
                  className="rounded-xl bg-[#FACC15] px-3.5 py-1.5 text-xs font-extrabold text-[#111318]"
                >
                  Unirme al Club
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      <div className="flex items-center gap-3 rounded-2xl bg-[#FEF9C3] border border-[#FACC15]/50 px-4 py-3.5 text-xs sm:text-sm text-[#111318]">
        <ShieldCheck className="h-5 w-5 shrink-0 text-[#111318]" />
        <span>
          Acreditación automática de <strong>+{state.config.pointsPerVisit} puntos</strong> por cada visita
          completada, con bloqueo anti-duplicados por cita.
        </span>
      </div>

      <section className="space-y-3">
        <div className="flex items-center justify-between px-0.5">
          <h3 className="text-base font-extrabold text-[#111318]">Recompensas disponibles</h3>
          <span className="text-xs sm:text-sm font-semibold text-[#111318]/55">
            {state.rewards.filter((r) => r.active).length} activas
          </span>
        </div>

        <div className="space-y-3">
          {state.rewards
            .filter((r) => r.active)
            .map((reward) => {
              const canAfford = activeClient.points >= reward.pointsCost;
              const progressPct = Math.min(
                100,
                Math.round((activeClient.points / reward.pointsCost) * 100)
              );
              const timesRedeemed = redeemedIds.filter((id) => id === reward.id).length;

              return (
                <div key={reward.id} className="saas-card p-4 sm:p-5 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FEF9C3] text-[#111318]">
                        <Gift className="h-6 w-6" />
                      </span>
                      <div>
                        <p className="text-base font-extrabold text-[#111318]">{reward.title}</p>
                        <p className="text-sm text-[#111318]/70 mt-0.5">{reward.description}</p>
                        {timesRedeemed > 0 && (
                          <span className="mt-1 inline-block text-xs font-bold text-[#15803D]">
                            Canjeado {timesRedeemed} {timesRedeemed === 1 ? 'vez' : 'veces'}
                          </span>
                        )}
                      </div>
                    </div>
                    <span className="rounded-xl bg-[#111318] px-3 py-1.5 text-sm font-extrabold text-[#FACC15] shrink-0">
                      {reward.pointsCost} pts
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-2 rounded-full bg-[#111318]/8 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          canAfford ? 'bg-[#22A66F]' : 'bg-[#FACC15]'
                        }`}
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => handleRedeem(reward.id, reward.title, reward.pointsCost)}
                      className={`rounded-2xl px-4 min-h-[42px] text-xs sm:text-sm font-extrabold transition-colors shrink-0 ${
                        canAfford
                          ? 'bg-[#FACC15] text-[#111318] hover:bg-[#EAB308]'
                          : 'bg-[#F7F7F5] text-[#111318]/45 cursor-not-allowed'
                      }`}
                    >
                      {canAfford ? 'Canjear' : `Faltan ${reward.pointsCost - activeClient.points}`}
                    </button>
                  </div>
                </div>
              );
            })}
        </div>
      </section>

      <section className="saas-card p-4 sm:p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Award className="h-5 w-5 text-[#CA8A04]" />
          <h3 className="text-base font-extrabold text-[#111318]">Historial de puntos acreditados</h3>
        </div>

        {completedWithPoints.length === 0 ? (
          <p className="text-sm text-[#111318]/60">
            Completa tu próxima cita para recibir +{state.config.pointsPerVisit} puntos.
          </p>
        ) : (
          <div className="space-y-2.5">
            {completedWithPoints.map((apt) => (
              <div
                key={apt.id}
                className="flex items-center justify-between rounded-2xl bg-[#F7F7F5] px-4 py-3 text-sm"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#22A66F]" />
                  <div className="min-w-0">
                    <p className="font-bold text-[#111318] truncate">{apt.serviceName}</p>
                    <p className="text-xs text-[#111318]/60">
                      {apt.date} · {apt.professionalName}
                    </p>
                  </div>
                </div>
                <span className="font-extrabold text-[#15803D] shrink-0">
                  +{state.config.pointsPerVisit} pts
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
