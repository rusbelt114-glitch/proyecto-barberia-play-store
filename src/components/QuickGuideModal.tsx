import React, { useState } from 'react';
import { Award, Calendar, CheckCircle2, CreditCard, Scissors, Smartphone, UserCheck } from 'lucide-react';
import { Modal } from './Modal';

export type GuideRole = 'cliente' | 'barbero';

interface QuickGuideModalProps {
  open: boolean;
  onClose: () => void;
  initialRole?: GuideRole;
  onSelectRoleAction?: (role: GuideRole) => void;
}

const CLIENT_STEPS = [
  {
    step: 'Paso 1',
    title: 'Elige a tu barbero o manicurista fijo',
    description:
      'Al entrar verás los perfiles con fotos de trabajos reales y dirección. Elige con quién te atiendes siempre y presiona confirmar.',
    icon: <UserCheck className="h-5 w-5 text-[#E63D3A]" />,
  },
  {
    step: 'Paso 2',
    title: 'Reserva tu hora o activa tu plan mensual',
    description:
      'En Servicios escoges el día y la hora que más te convenga. Si vienes seguido, puedes pagar un plan mensual ($15 o $25) con Pago Móvil o Zelle para ahorrar.',
    icon: <Calendar className="h-5 w-5 text-[#E63D3A]" />,
  },
  {
    step: 'Paso 3',
    title: 'Suma 20 visitas y el corte #21 es gratis',
    description:
      'Cada vez que te atiendas, tu barbero confirma tu visita en la app. Al llegar a 20 visitas confirmadas, tu corte #21 te sale gratis.',
    icon: <Award className="h-5 w-5 text-[#22A66F]" />,
  },
];

const BARBER_STEPS = [
  {
    step: 'Paso 1',
    title: 'Comparte tu enlace único por WhatsApp',
    description:
      'En "Mi Perfil" tienes tu código y enlace directo. Quien lo abra entra a la app vinculado contigo, ve tus fotos, tu dirección y tu horario (con tu hora de almuerzo y días libres).',
    icon: <Smartphone className="h-5 w-5 text-[#E63D3A]" />,
  },
  {
    step: 'Paso 2',
    title: 'Atiende tus citas del día en "Hoy"',
    description:
      'En la pestaña "Hoy" ves quién tiene cita contigo. Con un toque pasas al cliente a la silla, marcas el servicio como listo y sumas su visita hacia el corte #21 gratis.',
    icon: <Scissors className="h-5 w-5 text-[#E63D3A]" />,
  },
  {
    step: 'Paso 3',
    title: 'Aprueba pagos y mira cuánto llevas ganado',
    description:
      'En "Pagos" revisas las referencias de Pago Móvil, Zelle o Binance antes de activar los planes de tus clientes. Arriba siempre ves cuántos clientes mensuales tienes y lo que llevas ganado en el mes.',
    icon: <CreditCard className="h-5 w-5 text-[#22A66F]" />,
  },
];

export const QuickGuideModal: React.FC<QuickGuideModalProps> = ({
  open,
  onClose,
  initialRole = 'cliente',
  onSelectRoleAction,
}) => {
  const [role, setRole] = useState<GuideRole>(initialRole);
  const steps = role === 'cliente' ? CLIENT_STEPS : BARBER_STEPS;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="¿Cómo funciona la aplicación?"
      subtitle="Guía rápida en 3 pasos claros"
    >
      <div className="space-y-4">
        {/* Role Switcher */}
        <div className="grid grid-cols-2 gap-2 rounded-2xl bg-[#F2F2F2] p-1.5 border border-[#DAD9D4]">
          <button
            type="button"
            onClick={() => setRole('cliente')}
            className={`rounded-xl min-h-[44px] px-3 text-xs sm:text-sm font-extrabold transition-all ${
              role === 'cliente'
                ? 'bg-[#131313] text-white shadow-sm'
                : 'text-[#131313] hover:bg-white'
            }`}
          >
            Soy Cliente
          </button>
          <button
            type="button"
            onClick={() => setRole('barbero')}
            className={`rounded-xl min-h-[44px] px-3 text-xs sm:text-sm font-extrabold transition-all ${
              role === 'barbero'
                ? 'bg-[#E63D3A] text-white shadow-sm'
                : 'text-[#131313] hover:bg-white'
            }`}
          >
            Soy Barbero / Manicurista
          </button>
        </div>

        {/* 3 Clear Cards */}
        <div className="space-y-3">
          {steps.map((item) => (
            <div
              key={item.step}
              className="rounded-2xl border border-[#DAD9D4] bg-[#F2F2F2] p-4 space-y-1.5"
            >
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-xl bg-white border border-[#DAD9D4] flex items-center justify-center shrink-0">
                  {item.icon}
                </div>
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#E63D3A] block">
                    {item.step}
                  </span>
                  <h4 className="text-sm font-extrabold text-[#131313] leading-snug">
                    {item.title}
                  </h4>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-[#131313]/85 leading-relaxed pt-1">
                {item.description}
              </p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-4 min-h-[44px] text-xs font-bold text-[#9D9C98] hover:text-[#131313]"
          >
            Saltar guía
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onSelectRoleAction?.(role);
            }}
            className="rounded-xl bg-[#131313] text-white px-5 min-h-[44px] text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 hover:bg-[#E63D3A] transition-colors"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>
              {onSelectRoleAction
                ? role === 'cliente'
                  ? 'Entendido, ir como Cliente'
                  : 'Entendido, ir como Barbero'
                : 'Entendido'}
            </span>
          </button>
        </div>
      </div>
    </Modal>
  );
};
