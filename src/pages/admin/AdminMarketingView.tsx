import React, { useState } from 'react';
import { MapPin, Megaphone, Plus, Radar, Users } from 'lucide-react';
import { useBarberStore } from '../../store/BarberStoreContext';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/Modal';
import type { MarketingCampaign } from '../../types/domain';
import { formatCurrency } from '../../utils/financeUtils';

export const AdminMarketingView: React.FC = () => {
  const { state, upsertCampaign, toggleCampaignActive } = useBarberStore();
  const { pushToast } = useToast();

  const [radiusKm, setRadiusKm] = useState<number>(3);
  const [modalOpen, setModalOpen] = useState(false);
  const [campName, setCampName] = useState('');
  const [campChannel, setCampChannel] = useState<MarketingCampaign['channel']>('Local Maps');
  const [campBudget, setCampBudget] = useState('120');

  const potentialClients = Math.round(radiusKm * radiusKm * 420 + 680);
  const circleRadiusPx = 38 + radiusKm * 22;

  const handleCreateCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    const budget = Math.max(20, Number(campBudget) || 100);
    upsertCampaign({
      name: campName.trim(),
      channel: campChannel,
      radiusKm,
      budget,
      reach: budget * 22,
      conversions: Math.round(budget * 0.18),
      active: true,
    });
    pushToast({
      title: 'Campaña simulada activada',
      description: `Cobertura local en radio de ${radiusKm} km.`,
      variant: 'success',
    });
    setCampName('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-[#111318]">Marketing y Captación Local</h1>
          <p className="text-xs sm:text-sm text-[#111318]/60">
            Mapa esquemático zonal, radio de captación, clientes potenciales y campañas simuladas.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#FACC15] px-4 min-h-[42px] text-xs sm:text-sm font-extrabold text-[#111318] shadow-xs hover:bg-[#EAB308]"
        >
          <Plus className="h-4 w-4" />
          Nueva campaña
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="saas-card p-4 lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Radar className="h-4 w-4 text-[#CA8A04]" />
              <h2 className="text-sm font-extrabold text-[#111318]">
                Mapa esquemático local · {state.config.address}
              </h2>
            </div>
            <span className="rounded-full bg-[#FEF9C3] px-3 py-1 text-xs font-extrabold text-[#111318]">
              Radio: {radiusKm} km
            </span>
          </div>

          <div className="rounded-2xl overflow-hidden border border-[#111318]/10 bg-[#F7F7F5]">
            <svg viewBox="0 0 600 320" className="w-full h-64 sm:h-72 block">
              <rect width="600" height="320" fill="#F2F2EE" />
              <path
                d="M0 90H600M0 175H600M0 255H600M110 0V320M260 0V320M430 0V320"
                stroke="#FFFFFF"
                strokeWidth="12"
              />
              <path
                d="M40 310L560 30"
                stroke="#FFFFFF"
                strokeWidth="9"
                strokeOpacity="0.9"
              />
              <rect x="130" y="105" width="110" height="54" rx="10" fill="#E6E6E0" />
              <rect x="280" y="105" width="130" height="54" rx="10" fill="#E6E6E0" />
              <rect x="280" y="190" width="130" height="50" rx="10" fill="#E6E6E0" />
              <rect x="448" y="105" width="120" height="54" rx="10" fill="#DFDFD8" />

              <circle
                cx="300"
                cy="160"
                r={circleRadiusPx}
                fill="#FACC15"
                fillOpacity="0.22"
                stroke="#111318"
                strokeWidth="2"
                strokeDasharray="6 5"
              />

              <circle cx="220" cy="128" r="6" fill="#22A66F" />
              <circle cx="375" cy="125" r="6" fill="#22A66F" />
              <circle cx="355" cy="215" r="6" fill="#22A66F" />
              <circle cx="242" cy="205" r="6" fill="#22A66F" />
              <circle cx="430" cy="155" r="5" fill="#111318" fillOpacity="0.7" />

              <circle cx="300" cy="160" r="18" fill="#111318" />
              <circle cx="300" cy="160" r="7" fill="#FACC15" />
              <rect x="225" y="184" width="150" height="24" rx="12" fill="#111318" />
              <text
                x="300"
                y="200"
                textAnchor="middle"
                fill="#FACC15"
                fontSize="10"
                fontWeight="800"
                fontFamily="Inter, sans-serif"
              >
                {state.config.name.slice(0, 22)}
              </text>
            </svg>
          </div>

          <div className="flex items-center gap-4 pt-1">
            <label htmlFor="radius-slider" className="text-xs sm:text-sm font-bold text-[#111318] shrink-0">
              Radio de captación:
            </label>
            <input
              id="radius-slider"
              type="range"
              min={1}
              max={5}
              step={1}
              value={radiusKm}
              onChange={(e) => setRadiusKm(Number(e.target.value))}
              className="flex-1 accent-[#FACC15]"
            />
            <span className="text-sm font-extrabold text-[#111318] w-12 text-right">
              {radiusKm} km
            </span>
          </div>
        </div>

        <div className="saas-card p-5 lg:col-span-5 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-[#22A66F]" />
              <h2 className="text-base font-extrabold text-[#111318]">
                Potencial estimado en zona
              </h2>
            </div>
            <p className="text-3xl font-extrabold text-[#111318]">
              {potentialClients.toLocaleString('es-ES')}
            </p>
            <p className="text-xs sm:text-sm text-[#111318]/65 leading-relaxed">
              Residentes y trabajadores activos dentro de un radio de <strong>{radiusKm} km</strong>{' '}
              compatibles con membresías recurrentes.
            </p>
          </div>

          <div className="space-y-2 rounded-2xl bg-[#FEF9C3]/65 p-3.5 text-xs sm:text-sm border border-[#FACC15]/40">
            <div className="flex justify-between">
              <span className="text-[#111318]/75">Conversión estimada a Club 29 €</span>
              <span className="font-bold text-[#15803D]">2.4%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#111318]/75">Nuevos socios potenciales</span>
              <span className="font-extrabold text-[#111318]">
                +{Math.round(potentialClients * 0.024)} socios
              </span>
            </div>
          </div>
        </div>
      </div>

      <section className="space-y-2.5">
        <h2 className="text-base font-extrabold text-[#111318]">Campañas publicitarias simuladas</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {state.campaigns.map((camp) => (
            <div key={camp.id} className="saas-card p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF9C3] px-2.5 py-0.5 text-[11px] font-extrabold text-[#111318]">
                    <Megaphone className="h-3 w-3" />
                    {camp.channel}
                  </span>
                  <h3 className="mt-1.5 text-sm sm:text-base font-extrabold text-[#111318]">
                    {camp.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => toggleCampaignActive(camp.id)}
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    camp.active
                      ? 'bg-[#22A66F]/14 text-[#15803D]'
                      : 'bg-[#111318]/10 text-[#111318]/60'
                  }`}
                >
                  {camp.active ? 'Activa' : 'Pausada'}
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2 rounded-xl bg-[#F7F7F5] p-2.5 text-center text-xs">
                <div>
                  <span className="block text-[10px] text-[#111318]/55">Presup.</span>
                  <span className="font-bold">
                    {formatCurrency(camp.budget, state.config.currencySymbol)}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] text-[#111318]/55">Alcance</span>
                  <span className="font-bold">{camp.reach}</span>
                </div>
                <div>
                  <span className="block text-[10px] text-[#111318]/55">Altas</span>
                  <span className="font-extrabold text-[#15803D]">{camp.conversions}</span>
                </div>
              </div>

              <p className="text-xs text-[#111318]/55 flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-[#CA8A04]" /> Radio focalizado: {camp.radiusKm} km
              </p>
            </div>
          ))}
        </div>
      </section>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Crear campaña local simulada"
      >
        <form onSubmit={handleCreateCampaign} className="space-y-3">
          <input
            type="text"
            required
            value={campName}
            onChange={(e) => setCampName(e.target.value)}
            placeholder="Nombre de la campaña"
            className="w-full rounded-xl border border-[#111318]/15 px-3 py-2 text-sm"
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              value={campChannel}
              onChange={(e) => setCampChannel(e.target.value as MarketingCampaign['channel'])}
              className="rounded-xl border border-[#111318]/15 px-3 py-2 text-sm"
            >
              <option value="Local Maps">Local Maps</option>
              <option value="Instagram Ads">Instagram Ads</option>
              <option value="WhatsApp Club">WhatsApp Club</option>
              <option value="QR Barrio">QR Barrio</option>
            </select>
            <input
              type="number"
              value={campBudget}
              onChange={(e) => setCampBudget(e.target.value)}
              placeholder="Presupuesto"
              className="rounded-xl border border-[#111318]/15 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl px-4 py-2 text-sm font-semibold text-[#111318]/70"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#FACC15] px-5 py-2 text-sm font-extrabold text-[#111318]"
            >
              Lanzar campaña
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
