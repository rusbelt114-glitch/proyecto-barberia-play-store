import React, { useState } from 'react';
import { Clock, Edit2, Plus, Star, Ticket, Upload } from 'lucide-react';
import { useBarberStore } from '../../store/BarberStoreContext';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/Modal';
import type { Professional, ServiceItem, VoucherTemplate } from '../../types/domain';
import { formatCurrency } from '../../utils/financeUtils';
import { PRESET_AVATARS, SERVICE_MEDIA } from '../../utils/mediaAssets';

export const AdminCommercialView: React.FC = () => {
  const {
    state,
    upsertService,
    toggleServiceActive,
    upsertProfessional,
    toggleProfessionalAvailable,
    upsertVoucherTemplate,
  } = useBarberStore();
  const { pushToast } = useToast();

  const [tab, setTab] = useState<'servicios' | 'bonos' | 'profesionales'>('servicios');

  const [srvModalOpen, setSrvModalOpen] = useState(false);
  const [editingSrv, setEditingSrv] = useState<ServiceItem | null>(null);
  const [srvName, setSrvName] = useState('');
  const [srvDesc, setSrvDesc] = useState('');
  const [srvCat, setSrvCat] = useState('Cabello');
  const [srvPrice, setSrvPrice] = useState('20');
  const [srvDur, setSrvDur] = useState('30');
  const [srvImg, setSrvImg] = useState<string>(SERVICE_MEDIA.fade);

  const [proModalOpen, setProModalOpen] = useState(false);
  const [editingPro, setEditingPro] = useState<Professional | null>(null);
  const [proName, setProName] = useState('');
  const [proRole, setProRole] = useState('');
  const [proSpec, setProSpec] = useState('');
  const [proStart, setProStart] = useState('09:00');
  const [proEnd, setProEnd] = useState('19:30');
  const [proImg, setProImg] = useState<string>(PRESET_AVATARS.pro1);

  const [vocModalOpen, setVocModalOpen] = useState(false);
  const [editingVoc, setEditingVoc] = useState<VoucherTemplate | null>(null);
  const [vocName, setVocName] = useState('');
  const [vocDesc, setVocDesc] = useState('');
  const [vocUses, setVocUses] = useState('5');
  const [vocPrice, setVocPrice] = useState('75');
  const [vocDays, setVocDays] = useState('120');

  const handleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (val: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setter(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const openSrvModal = (srv?: ServiceItem) => {
    setEditingSrv(srv ?? null);
    setSrvName(srv?.name ?? '');
    setSrvDesc(srv?.description ?? '');
    setSrvCat(srv?.category ?? 'Cabello');
    setSrvPrice(String(srv?.price ?? 20));
    setSrvDur(String(srv?.durationMinutes ?? 30));
    setSrvImg(srv?.imageUrl ?? SERVICE_MEDIA.fade);
    setSrvModalOpen(true);
  };

  const saveSrv = (e: React.FormEvent) => {
    e.preventDefault();
    upsertService({
      id: editingSrv?.id,
      name: srvName.trim(),
      description: srvDesc.trim(),
      category: srvCat.trim(),
      price: Math.max(1, Number(srvPrice) || 15),
      durationMinutes: Math.max(15, Number(srvDur) || 30),
      imageUrl: srvImg,
      active: editingSrv?.active ?? true,
      countsAsCoreUnit: editingSrv?.countsAsCoreUnit ?? true,
    });
    pushToast({ title: 'Servicio guardado', variant: 'success' });
    setSrvModalOpen(false);
  };

  const openProModal = (pro?: Professional) => {
    setEditingPro(pro ?? null);
    setProName(pro?.name ?? '');
    setProRole(pro?.role ?? 'Especialista');
    setProSpec(pro?.specialty ?? 'Fade & Styling');
    setProStart(pro?.workStart ?? '09:00');
    setProEnd(pro?.workEnd ?? '19:30');
    setProImg(pro?.avatarUrl ?? PRESET_AVATARS.pro1);
    setProModalOpen(true);
  };

  const savePro = (e: React.FormEvent) => {
    e.preventDefault();
    upsertProfessional({
      id: editingPro?.id,
      name: proName.trim(),
      role: proRole.trim(),
      specialty: proSpec.trim(),
      rating: editingPro?.rating ?? 4.9,
      reviewsCount: editingPro?.reviewsCount ?? 24,
      avatarUrl: proImg,
      available: editingPro?.available ?? true,
      workStart: proStart,
      workEnd: proEnd,
      commissionRate: editingPro?.commissionRate ?? 0.45,
    });
    pushToast({ title: 'Profesional guardado', variant: 'success' });
    setProModalOpen(false);
  };

  const openVocModal = (voc?: VoucherTemplate) => {
    setEditingVoc(voc ?? null);
    setVocName(voc?.name ?? '');
    setVocDesc(voc?.description ?? '');
    setVocUses(String(voc?.totalUses ?? 5));
    setVocPrice(String(voc?.price ?? 75));
    setVocDays(String(voc?.validityDays ?? 90));
    setVocModalOpen(true);
  };

  const saveVoc = (e: React.FormEvent) => {
    e.preventDefault();
    upsertVoucherTemplate({
      id: editingVoc?.id,
      name: vocName.trim(),
      description: vocDesc.trim(),
      totalUses: Math.max(2, Number(vocUses) || 3),
      price: Math.max(1, Number(vocPrice) || 50),
      validityDays: Math.max(15, Number(vocDays) || 90),
      applicableServiceIds: editingVoc?.applicableServiceIds ?? [state.services[0]?.id ?? ''],
      active: editingVoc?.active ?? true,
    });
    pushToast({ title: 'Bono prepagado guardado', variant: 'success' });
    setVocModalOpen(false);
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-[#111318]">Gestión Comercial</h1>
          <p className="text-xs sm:text-sm text-[#111318]/60">
            Administra servicios, bonos prepagados, profesionales, horarios y fotografías.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (tab === 'servicios') openSrvModal();
            else if (tab === 'bonos') openVocModal();
            else openProModal();
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#FACC15] px-4 min-h-[42px] text-xs sm:text-sm font-extrabold text-[#111318] shadow-xs hover:bg-[#EAB308]"
        >
          <Plus className="h-4 w-4" />
          {tab === 'servicios'
            ? 'Nuevo servicio'
            : tab === 'bonos'
              ? 'Nuevo bono'
              : 'Nuevo profesional'}
        </button>
      </div>

      {/* Sub-tabs */}
      <div className="inline-flex rounded-2xl bg-white p-1 border border-[#111318]/10">
        {(
          [
            { id: 'servicios', label: `Servicios (${state.services.length})` },
            { id: 'bonos', label: `Bonos (${state.voucherTemplates.length})` },
            { id: 'profesionales', label: `Profesionales (${state.professionals.length})` },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-extrabold transition-all ${
              tab === t.id ? 'bg-[#FACC15] text-[#111318]' : 'text-[#111318]/65'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* SERVICES LIST */}
      {tab === 'servicios' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {state.services.map((srv) => (
            <div key={srv.id} className="saas-card overflow-hidden flex">
              <img src={srv.imageUrl} alt={srv.name} className="w-28 sm:w-32 object-cover shrink-0" />
              <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm sm:text-base font-extrabold text-[#111318]">{srv.name}</h3>
                    <span className="rounded-lg bg-[#111318] px-2 py-0.5 text-sm font-extrabold text-[#FACC15]">
                      {formatCurrency(srv.price, state.config.currencySymbol)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#111318]/65 line-clamp-2">{srv.description}</p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#111318]/8 text-xs">
                  <span className="inline-flex items-center gap-1 text-[#111318]/60">
                    <Clock className="h-3.5 w-3.5" />
                    {srv.durationMinutes} min
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleServiceActive(srv.id)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                        srv.active
                          ? 'bg-[#22A66F]/14 text-[#15803D]'
                          : 'bg-[#DC5252]/12 text-[#DC5252]'
                      }`}
                    >
                      {srv.active ? 'Activo' : 'Pausado'}
                    </button>
                    <button
                      type="button"
                      onClick={() => openSrvModal(srv)}
                      className="rounded-lg bg-[#FACC15] p-1.5 text-[#111318] hover:bg-[#EAB308]"
                      aria-label={`Editar ${srv.name}`}
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* VOUCHERS LIST */}
      {tab === 'bonos' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {state.voucherTemplates.map((voc) => (
            <div key={voc.id} className="saas-card p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FEF9C3] text-[#111318]">
                    <Ticket className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="text-sm sm:text-base font-extrabold text-[#111318]">{voc.name}</h3>
                    <p className="text-xs text-[#111318]/60">
                      {voc.totalUses} usos · Vigencia {voc.validityDays} días
                    </p>
                  </div>
                </div>
                <span className="text-base font-extrabold text-[#111318]">
                  {formatCurrency(voc.price, state.config.currencySymbol)}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#111318]/70">{voc.description}</p>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => openVocModal(voc)}
                  className="inline-flex items-center gap-1 rounded-xl bg-[#FACC15] px-3.5 py-1.5 text-xs font-extrabold text-[#111318]"
                >
                  <Edit2 className="h-3.5 w-3.5" /> Editar bono
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* PROFESSIONALS LIST */}
      {tab === 'profesionales' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {state.professionals.map((pro) => (
            <div key={pro.id} className="saas-card p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={pro.avatarUrl}
                  alt={pro.name}
                  className="h-14 w-14 rounded-2xl object-cover shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-sm sm:text-base font-extrabold text-[#111318] truncate">
                    {pro.name}
                  </p>
                  <p className="text-xs font-bold text-[#A16207] truncate">{pro.role}</p>
                  <p className="text-xs text-[#111318]/60 truncate">
                    {pro.specialty} · {pro.workStart}–{pro.workEnd}
                  </p>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#111318] mt-0.5">
                    <Star className="h-3.5 w-3.5 fill-[#FACC15] text-[#FACC15]" />
                    {pro.rating.toFixed(1)}
                  </span>
                </div>
              </div>

              <div className="flex flex-col items-end gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => toggleProfessionalAvailable(pro.id)}
                  className={`rounded-xl px-3 py-1 text-xs font-bold ${
                    pro.available
                      ? 'bg-[#22A66F]/14 text-[#15803D]'
                      : 'bg-[#DC5252]/12 text-[#DC5252]'
                  }`}
                >
                  {pro.available ? 'Disponible' : 'Inactivo'}
                </button>
                <button
                  type="button"
                  onClick={() => openProModal(pro)}
                  className="rounded-xl bg-[#FACC15] px-3.5 py-1.5 text-xs font-extrabold text-[#111318]"
                >
                  Editar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Service Modal */}
      <Modal
        open={srvModalOpen}
        onClose={() => setSrvModalOpen(false)}
        title={editingSrv ? 'Editar servicio' : 'Nuevo servicio'}
      >
        <form onSubmit={saveSrv} className="space-y-3">
          <input
            type="text"
            required
            value={srvName}
            onChange={(e) => setSrvName(e.target.value)}
            placeholder="Nombre del servicio"
            className="w-full rounded-xl border border-[#111318]/15 px-3 py-2 text-sm"
          />
          <textarea
            rows={2}
            required
            value={srvDesc}
            onChange={(e) => setSrvDesc(e.target.value)}
            placeholder="Descripción"
            className="w-full rounded-xl border border-[#111318]/15 px-3 py-2 text-sm"
          />
          <div className="grid grid-cols-3 gap-2">
            <input
              type="text"
              value={srvCat}
              onChange={(e) => setSrvCat(e.target.value)}
              placeholder="Categoría"
              className="rounded-xl border border-[#111318]/15 px-3 py-2 text-sm"
            />
            <input
              type="number"
              value={srvPrice}
              onChange={(e) => setSrvPrice(e.target.value)}
              placeholder="Precio"
              className="rounded-xl border border-[#111318]/15 px-3 py-2 text-sm"
            />
            <input
              type="number"
              step={15}
              value={srvDur}
              onChange={(e) => setSrvDur(e.target.value)}
              placeholder="Minutos"
              className="rounded-xl border border-[#111318]/15 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex items-center gap-3">
            <img src={srvImg} alt="Vista previa" className="h-12 w-16 rounded-xl object-cover" />
            <label className="inline-flex items-center gap-1.5 rounded-xl bg-[#FEF9C3] px-3 py-2 text-xs font-extrabold text-[#111318] cursor-pointer">
              <Upload className="h-3.5 w-3.5" />
              Subir fotografía
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFileUpload(e, setSrvImg)}
              />
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setSrvModalOpen(false)}
              className="rounded-xl px-4 py-2 text-sm font-semibold text-[#111318]/70"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#FACC15] px-5 py-2 text-sm font-extrabold text-[#111318]"
            >
              Guardar
            </button>
          </div>
        </form>
      </Modal>

      {/* Professional Modal */}
      <Modal
        open={proModalOpen}
        onClose={() => setProModalOpen(false)}
        title={editingPro ? 'Editar profesional' : 'Nuevo profesional'}
      >
        <form onSubmit={savePro} className="space-y-3">
          <input
            type="text"
            required
            value={proName}
            onChange={(e) => setProName(e.target.value)}
            placeholder="Nombre completo"
            className="w-full rounded-xl border border-[#111318]/15 px-3 py-2 text-sm"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              required
              value={proRole}
              onChange={(e) => setProRole(e.target.value)}
              placeholder="Cargo"
              className="rounded-xl border border-[#111318]/15 px-3 py-2 text-sm"
            />
            <input
              type="text"
              required
              value={proSpec}
              onChange={(e) => setProSpec(e.target.value)}
              placeholder="Especialidad"
              className="rounded-xl border border-[#111318]/15 px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="time"
              value={proStart}
              onChange={(e) => setProStart(e.target.value)}
              className="rounded-xl border border-[#111318]/15 px-3 py-2 text-sm"
            />
            <input
              type="time"
              value={proEnd}
              onChange={(e) => setProEnd(e.target.value)}
              className="rounded-xl border border-[#111318]/15 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex items-center gap-3">
            <img src={proImg} alt="Avatar" className="h-12 w-12 rounded-xl object-cover" />
            <label className="inline-flex items-center gap-1.5 rounded-xl bg-[#FEF9C3] px-3 py-2 text-xs font-extrabold text-[#111318] cursor-pointer">
              <Upload className="h-3.5 w-3.5" />
              Subir foto
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFileUpload(e, setProImg)}
              />
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setProModalOpen(false)}
              className="rounded-xl px-4 py-2 text-sm font-semibold text-[#111318]/70"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#FACC15] px-5 py-2 text-sm font-extrabold text-[#111318]"
            >
              Guardar
            </button>
          </div>
        </form>
      </Modal>

      {/* Voucher Modal */}
      <Modal
        open={vocModalOpen}
        onClose={() => setVocModalOpen(false)}
        title={editingVoc ? 'Editar bono prepagado' : 'Nuevo bono prepagado'}
      >
        <form onSubmit={saveVoc} className="space-y-3">
          <input
            type="text"
            required
            value={vocName}
            onChange={(e) => setVocName(e.target.value)}
            placeholder="Nombre del bono"
            className="w-full rounded-xl border border-[#111318]/15 px-3 py-2 text-sm"
          />
          <textarea
            rows={2}
            required
            value={vocDesc}
            onChange={(e) => setVocDesc(e.target.value)}
            placeholder="Descripción"
            className="w-full rounded-xl border border-[#111318]/15 px-3 py-2 text-sm"
          />
          <div className="grid grid-cols-3 gap-2">
            <input
              type="number"
              value={vocUses}
              onChange={(e) => setVocUses(e.target.value)}
              placeholder="Usos"
              className="rounded-xl border border-[#111318]/15 px-3 py-2 text-sm"
            />
            <input
              type="number"
              value={vocPrice}
              onChange={(e) => setVocPrice(e.target.value)}
              placeholder="Precio"
              className="rounded-xl border border-[#111318]/15 px-3 py-2 text-sm"
            />
            <input
              type="number"
              value={vocDays}
              onChange={(e) => setVocDays(e.target.value)}
              placeholder="Vigencia (días)"
              className="rounded-xl border border-[#111318]/15 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setVocModalOpen(false)}
              className="rounded-xl px-4 py-2 text-sm font-semibold text-[#111318]/70"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#FACC15] px-5 py-2 text-sm font-extrabold text-[#111318]"
            >
              Guardar
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
