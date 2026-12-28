import React, { useState } from 'react';
import { Palette, RotateCcw, Save, Scissors, Sparkles, Upload } from 'lucide-react';
import { useBarberStore } from '../../store/BarberStoreContext';
import { useToast } from '../../hooks/useToast';
import { BRAND_LOGO_BARBER, BRAND_LOGO_NAILS } from '../../utils/mediaAssets';

export const AdminSettingsView: React.FC = () => {
  const { state, updateConfig, switchBusinessPreset, upsertReward, resetDemoData } =
    useBarberStore();
  const { pushToast } = useToast();

  const [name, setName] = useState(state.config.name);
  const [tagline, setTagline] = useState(state.config.tagline);
  const [address, setAddress] = useState(state.config.address);
  const [currency, setCurrency] = useState<'€' | '$' | 'Bs.'>(state.config.currencySymbol);
  const [primaryColor, setPrimaryColor] = useState(state.config.primaryColor);
  const [deepColor, setDeepColor] = useState(state.config.deepColor);
  const [openHour, setOpenHour] = useState(state.config.openHour);
  const [closeHour, setCloseHour] = useState(state.config.closeHour);
  const [pointsPerVisit, setPointsPerVisit] = useState(String(state.config.pointsPerVisit));
  const [inactivityDays, setInactivityDays] = useState(
    String(state.config.inactivityThresholdDays)
  );
  const [logoUrl, setLogoUrl] = useState(state.config.logoUrl);
  const [unitSingular, setUnitSingular] = useState(state.config.unitLabelSingular);
  const [unitPlural, setUnitPlural] = useState(state.config.unitLabelPlural);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateConfig({
      name: name.trim(),
      tagline: tagline.trim(),
      address: address.trim(),
      currencySymbol: currency,
      primaryColor,
      deepColor,
      openHour,
      closeHour,
      pointsPerVisit: Math.max(1, Number(pointsPerVisit) || 10),
      inactivityThresholdDays: Math.max(7, Number(inactivityDays) || 30),
      logoUrl,
      unitLabelSingular: unitSingular.trim() || 'corte',
      unitLabelPlural: unitPlural.trim() || 'cortes',
    });
    pushToast({
      title: 'Configuración aplicada en toda la plataforma',
      description: 'Cliente, Administración y Terminal reflejan la nueva identidad.',
      variant: 'success',
    });
  };

  const applyPreset = (vertical: 'barberia' | 'manicura') => {
    switchBusinessPreset(vertical);
    if (vertical === 'barberia') {
      setName('Sistemas Simples Barber Studio');
      setTagline('Barbería contemporánea, club de socios y reservas digitales');
      setUnitSingular('corte');
      setUnitPlural('cortes');
      setLogoUrl(BRAND_LOGO_BARBER);
    } else {
      setName('Atelier Nails · Sistemas Simples VE');
      setTagline('Estudio de manicura, cuidado de manos y club VIP');
      setUnitSingular('servicio');
      setUnitPlural('servicios');
      setLogoUrl(BRAND_LOGO_NAILS);
    }
    pushToast({
      title:
        vertical === 'barberia'
          ? 'Adaptado a Barbería'
          : 'Adaptado a Estudio de Uñas / Manicura',
      variant: 'success',
    });
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setLogoUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-[#111318]">Configuración Multi-Negocio</h1>
          <p className="text-xs sm:text-sm text-[#111318]/60">
            Adapta logotipo, nombre comercial, colores, moneda, horarios y reglas sin tocar código.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            resetDemoData();
            pushToast({ title: 'Datos demo restablecidos', variant: 'info' });
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#FEF9C3] border border-[#FACC15]/50 px-3.5 min-h-[40px] text-xs sm:text-sm font-extrabold text-[#111318] hover:bg-[#FACC15]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Restablecer demo
        </button>
      </div>

      {/* Quick Vertical Preset Switcher */}
      <div className="saas-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-extrabold text-[#111318]">Plantilla de giro comercial</p>
          <p className="text-xs text-[#111318]/60">
            Cambia instantáneamente entre Barbería o Manicura / Salón de Uñas.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => applyPreset('barberia')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 min-h-[40px] text-xs sm:text-sm font-extrabold transition-all ${
              state.config.vertical === 'barberia'
                ? 'bg-[#FACC15] text-[#111318]'
                : 'bg-[#F7F7F5] text-[#111318]/75'
            }`}
          >
            <Scissors className="h-3.5 w-3.5" />
            Modo Barbería
          </button>
          <button
            type="button"
            onClick={() => applyPreset('manicura')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 min-h-[40px] text-xs sm:text-sm font-extrabold transition-all ${
              state.config.vertical === 'manicura'
                ? 'bg-[#FACC15] text-[#111318]'
                : 'bg-[#F7F7F5] text-[#111318]/75'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Modo Uñas / Manicura
          </button>
        </div>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="saas-card p-5 lg:col-span-7 space-y-4">
          <h2 className="text-base font-extrabold text-[#111318] flex items-center gap-2">
            <Palette className="h-4 w-4 text-[#CA8A04]" />
            Identidad comercial y apariencia
          </h2>

          <div className="flex items-center gap-4">
            <img
              src={logoUrl}
              alt="Logo"
              className="h-20 w-20 object-contain shrink-0 rounded-2xl bg-[#F7F7F5] p-1"
            />
            <div className="flex flex-wrap gap-2">
              <label className="inline-flex items-center gap-1.5 rounded-xl bg-[#FACC15] px-3 py-2 text-xs font-extrabold text-[#111318] cursor-pointer">
                <Upload className="h-3.5 w-3.5" />
                Subir logotipo
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleLogoUpload}
                />
              </label>
              <button
                type="button"
                onClick={() => setLogoUrl(BRAND_LOGO_BARBER)}
                className="rounded-xl bg-[#F7F7F5] px-3 py-2 text-xs font-bold text-[#111318]"
              >
                Logo Barbería
              </button>
              <button
                type="button"
                onClick={() => setLogoUrl(BRAND_LOGO_NAILS)}
                className="rounded-xl bg-[#F7F7F5] px-3 py-2 text-xs font-bold text-[#111318]"
              >
                Logo Uñas
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold">Nombre comercial</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#111318]/15 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold">Dirección local</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#111318]/15 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold">Eslogan</label>
            <input
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#111318]/15 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="text-xs font-bold">Moneda</label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as '€' | '$' | 'Bs.')}
                className="mt-1 w-full rounded-xl border border-[#111318]/15 px-3 py-2 text-sm"
              >
                <option value="€">Euro (€)</option>
                <option value="$">Dólar ($)</option>
                <option value="Bs.">Bolívares (Bs.)</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold">Acento Amarillo</label>
              <input
                type="color"
                value={primaryColor}
                onChange={(e) => setPrimaryColor(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-[#111318]/15 px-1 py-1"
              />
            </div>
            <div>
              <label className="text-xs font-bold">Negro Base</label>
              <input
                type="color"
                value={deepColor}
                onChange={(e) => setDeepColor(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-[#111318]/15 px-1 py-1"
              />
            </div>
            <div>
              <label className="text-xs font-bold">Unidad plural</label>
              <input
                type="text"
                value={unitPlural}
                onChange={(e) => setUnitPlural(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#111318]/15 px-3 py-2 text-sm"
              />
            </div>
          </div>
        </div>

        <div className="saas-card p-5 lg:col-span-5 flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <h2 className="text-base font-extrabold text-[#111318]">
              Horarios y reglas de fidelización
            </h2>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold">Hora apertura</label>
                <input
                  type="time"
                  value={openHour}
                  onChange={(e) => setOpenHour(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#111318]/15 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold">Hora cierre</label>
                <input
                  type="time"
                  value={closeHour}
                  onChange={(e) => setCloseHour(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#111318]/15 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold">Puntos por visita</label>
                <input
                  type="number"
                  value={pointsPerVisit}
                  onChange={(e) => setPointsPerVisit(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#111318]/15 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold">Días para inactividad</label>
                <input
                  type="number"
                  value={inactivityDays}
                  onChange={(e) => setInactivityDays(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#111318]/15 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-[#111318]/8">
              <p className="text-xs font-bold text-[#111318]">Recompensas del Club</p>
              {state.rewards.map((rew) => (
                <div
                  key={rew.id}
                  className="flex items-center justify-between rounded-xl bg-[#F7F7F5] px-3 py-2 text-xs sm:text-sm"
                >
                  <span className="font-semibold truncate">{rew.title}</span>
                  <button
                    type="button"
                    onClick={() => upsertReward({ ...rew, active: !rew.active })}
                    className={`rounded-lg px-2.5 py-0.5 text-xs font-bold ${
                      rew.active
                        ? 'bg-[#22A66F]/14 text-[#15803D]'
                        : 'bg-[#111318]/10 text-[#111318]/50'
                    }`}
                  >
                    {rew.pointsCost} pts · {rew.active ? 'Activa' : 'Oculta'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#FACC15] min-h-[48px] text-sm sm:text-base font-extrabold text-[#111318] shadow-sm hover:bg-[#EAB308]"
          >
            <Save className="h-4 w-4" />
            Guardar configuración
          </button>
        </div>
      </form>
    </div>
  );
};
