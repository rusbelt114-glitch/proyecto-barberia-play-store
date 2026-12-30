import React from 'react';
import {
  Award,
  Briefcase,
  Check,
  CheckCircle2,
  Clock,
  MapPin,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { useBarberStore } from '../../store/BarberStoreContext';
import { useToast } from '../../hooks/useToast';

export const ClientHomeTab: React.FC = () => {
  const { state, activeClient, selectPreferredBarber, confirmChosenBarber } = useBarberStore();
  const { pushToast } = useToast();

  const availableBarbers = state.professionals.filter((p) => p.available);
  const selectedBarber =
    availableBarbers.find((p) => p.id === activeClient.preferredBarberId) ?? availableBarbers[0];

  const barberConfirmed = Boolean(activeClient.barberConfirmed && selectedBarber);

  const handleConfirmBarber = () => {
    if (!selectedBarber) return;
    confirmChosenBarber(activeClient.id, selectedBarber.id);
    pushToast({
      title: `Barbero confirmado: ${selectedBarber.name}`,
      description: 'Ya puedes agendar en Servicios, ver tus Citas y acumular Bonos con tu barbero.',
      variant: 'success',
    });
  };

  // STATE 2: ONCE BARBER IS CONFIRMED -> PURELY YOUR BARBER'S INFORMATION
  if (barberConfirmed && selectedBarber) {
    return (
      <div className="space-y-4 animate-fade-in">
        {/* Main Barber Identity Card */}
        <section className="rounded-[22px] bg-[#131313] p-5 sm:p-6 text-white shadow-md space-y-4">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#22A66F]/20 border border-[#22A66F]/40 px-3 py-1 text-xs font-extrabold text-[#4ADE80]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Tu barbero confirmado
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-xs font-extrabold text-white">
              <Star className="h-3.5 w-3.5 fill-[#E63D3A] text-[#E63D3A]" />
              {selectedBarber.rating.toFixed(1)} ({selectedBarber.reviewsCount} reseñas)
            </span>
          </div>

          <div className="flex items-center gap-4">
            <img
              src={selectedBarber.avatarUrl}
              alt={selectedBarber.name}
              className="h-20 w-20 rounded-2xl object-cover border-2 border-[#E63D3A] shrink-0"
            />
            <div className="space-y-1">
              <h2 className="text-xl sm:text-2xl font-extrabold text-white leading-snug">
                {selectedBarber.name}
              </h2>
              <p className="text-sm font-bold text-[#E63D3A] leading-snug">
                {selectedBarber.role}
              </p>
              <p className="text-xs sm:text-sm text-[#DAD9D4] leading-snug">
                {selectedBarber.specialty}
              </p>
            </div>
          </div>

          {selectedBarber.bio && (
            <p className="text-xs sm:text-sm text-[#DAD9D4] leading-relaxed rounded-2xl bg-white/8 p-3.5">
              {selectedBarber.bio}
            </p>
          )}
        </section>

        {/* Barber Details Card */}
        <section className="saas-card p-4 sm:p-5 space-y-3">
          <h3 className="text-sm sm:text-base font-extrabold text-[#131313]">
            Información de atención
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
            <div className="rounded-2xl bg-[#F2F2F2] border border-[#DAD9D4]/75 p-3.5 flex items-start gap-2.5">
              <Clock className="h-4 w-4 text-[#E63D3A] shrink-0 mt-0.5" />
              <div>
                <p className="font-extrabold text-[#131313]">Horario de trabajo</p>
                <p className="text-[#9D9C98] mt-0.5">
                  Lunes a Sábado · {selectedBarber.workStart} – {selectedBarber.workEnd}
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-[#F2F2F2] border border-[#DAD9D4]/75 p-3.5 flex items-start gap-2.5">
              <Briefcase className="h-4 w-4 text-[#E63D3A] shrink-0 mt-0.5" />
              <div>
                <p className="font-extrabold text-[#131313]">Experiencia</p>
                <p className="text-[#9D9C98] mt-0.5">
                  {selectedBarber.experienceYears ?? 5} años atendiendo clientes fijos
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-[#F2F2F2] border border-[#DAD9D4]/75 p-3.5 flex items-start gap-2.5 text-xs sm:text-sm">
            <MapPin className="h-4 w-4 text-[#E63D3A] shrink-0 mt-0.5" />
            <div>
              <p className="font-extrabold text-[#131313]">Ubicación del barbero</p>
              <p className="text-[#9D9C98] mt-0.5">{state.config.address}</p>
            </div>
          </div>
        </section>

        {/* Barber's Work Gallery Card */}
        {selectedBarber.workGallery && selectedBarber.workGallery.length > 0 && (
          <section className="saas-card p-4 sm:p-5 space-y-3.5">
            <div className="flex items-center gap-2">
              <Award className="h-4 w-4 text-[#E63D3A]" />
              <h3 className="text-sm sm:text-base font-extrabold text-[#131313]">
                Trabajos y especialidades de {selectedBarber.name.split(' ')[0]}
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {selectedBarber.workGallery.map((work) => (
                <div
                  key={work.title}
                  className="rounded-2xl bg-[#F2F2F2] border border-[#DAD9D4]/75 overflow-hidden"
                >
                  <img
                    src={work.imageUrl}
                    alt={work.title}
                    className="h-40 w-full object-cover bg-white"
                  />
                  <div className="p-3">
                    <p className="text-xs sm:text-sm font-extrabold text-[#131313] whitespace-nowrap">
                      {work.title}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Fidelity Note Card */}
        <section className="saas-card p-4 sm:p-5 flex items-start gap-3 text-xs sm:text-sm text-[#131313]">
          <ShieldCheck className="h-5 w-5 text-[#E63D3A] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-extrabold leading-snug">Atención ordenada con tu barbero fijo</p>
            <p className="text-[#9D9C98] leading-relaxed">
              Tus citas en <strong>Servicios</strong>, tu historial en <strong>Citas</strong> y tu
              tarjeta de fidelidad en <strong>Bonos</strong> operan directamente con{' '}
              <strong>{selectedBarber.name}</strong>.
            </p>
          </div>
        </section>
      </div>
    );
  }

  // STATE 1: FIRST TIME CHOOSING & CONFIRMING YOUR BARBER
  return (
    <div className="space-y-4 animate-fade-in">
      <section className="saas-card p-4 sm:p-5 space-y-2">
        <span className="inline-block rounded-full bg-[#E63D3A]/12 px-3 py-1 text-xs font-extrabold text-[#E63D3A]">
          Paso inicial obligatorio
        </span>
        <h2 className="text-lg sm:text-xl font-extrabold text-[#131313] leading-snug">
          Elige a tu barbero de confianza
        </h2>
        <p className="text-xs sm:text-sm text-[#9D9C98] leading-relaxed">
          Revisa el perfil y el trabajo de cada barbero. Una vez lo confirmes, se habilitarán{' '}
          <strong>Servicios</strong>, <strong>Citas</strong> y <strong>Bonos</strong> con él.
        </p>
      </section>

      {/* Barber Selection Cards */}
      <section className="saas-card p-4 sm:p-5 space-y-3.5">
        <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#9D9C98]">
          Barberos disponibles
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {availableBarbers.map((barber) => {
            const isSelected = selectedBarber?.id === barber.id;
            return (
              <button
                key={barber.id}
                type="button"
                onClick={() => selectPreferredBarber(activeClient.id, barber.id)}
                className={`flex flex-col items-center justify-center gap-1.5 rounded-2xl border p-3 text-center transition-all ${
                  isSelected
                    ? 'border-[#E63D3A] bg-[#E63D3A]/8 shadow-xs'
                    : 'border-[#DAD9D4] bg-[#F2F2F2]/60 hover:border-[#131313]'
                }`}
              >
                <div
                  className={`relative rounded-full p-0.5 transition-all ${
                    isSelected ? 'ring-2 ring-[#E63D3A] bg-[#E63D3A]' : 'ring-1 ring-[#DAD9D4] bg-white'
                  }`}
                >
                  <img
                    src={barber.avatarUrl}
                    alt={barber.name}
                    className="h-14 w-14 rounded-full object-cover"
                  />
                  {isSelected && (
                    <span className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#131313] text-white border-2 border-white">
                      <Check className="h-3 w-3" />
                    </span>
                  )}
                </div>
                <span
                  className={`text-xs sm:text-sm leading-snug ${
                    isSelected ? 'font-extrabold text-[#131313]' : 'font-bold text-[#131313]/80'
                  }`}
                >
                  {barber.name.split(' ')[0]}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#9D9C98]">
                  <Star className="h-3 w-3 fill-[#E63D3A] text-[#E63D3A]" />
                  {barber.rating.toFixed(1)}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Selected Barber Work Preview + Confirm Button */}
      {selectedBarber && (
        <section className="saas-card p-4 sm:p-5 space-y-4">
          <div className="flex items-center gap-3.5">
            <img
              src={selectedBarber.avatarUrl}
              alt={selectedBarber.name}
              className="h-16 w-16 rounded-2xl object-cover border-2 border-[#E63D3A] shrink-0"
            />
            <div className="space-y-0.5">
              <h3 className="text-base sm:text-lg font-extrabold text-[#131313] leading-snug">
                {selectedBarber.name}
              </h3>
              <p className="text-xs sm:text-sm font-bold text-[#E63D3A] leading-snug">
                {selectedBarber.role} · {selectedBarber.experienceYears ?? 5} años de exp.
              </p>
              <p className="text-xs text-[#9D9C98] leading-snug">
                {selectedBarber.specialty} · Horario {selectedBarber.workStart}–{selectedBarber.workEnd}
              </p>
            </div>
          </div>

          {selectedBarber.bio && (
            <p className="rounded-2xl bg-[#F2F2F2] p-3.5 text-xs sm:text-sm text-[#131313]/85 leading-relaxed">
              {selectedBarber.bio}
            </p>
          )}

          {selectedBarber.workGallery && selectedBarber.workGallery.length > 0 && (
            <div className="space-y-2.5">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#9D9C98]">
                Muestra de su trabajo
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {selectedBarber.workGallery.map((work) => (
                  <div
                    key={work.title}
                    className="rounded-2xl bg-[#F2F2F2] border border-[#DAD9D4] overflow-hidden"
                  >
                    <img
                      src={work.imageUrl}
                      alt={work.title}
                      className="h-36 w-full object-cover bg-white"
                    />
                    <p className="p-2.5 text-xs sm:text-sm font-extrabold text-[#131313] whitespace-nowrap">
                      {work.title}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={handleConfirmBarber}
            className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#E63D3A] hover:bg-[#cf3330] px-5 min-h-[50px] text-sm sm:text-base font-extrabold text-white shadow-md transition-colors"
          >
            <CheckCircle2 className="h-5 w-5" />
            <span>Confirmar barbero</span>
          </button>
        </section>
      )}
    </div>
  );
};
