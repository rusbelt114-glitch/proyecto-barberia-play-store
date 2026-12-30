import React from 'react';
import type { AppointmentStatus } from '../types/domain';

const STATUS_STYLES: Record<
  AppointmentStatus,
  { label: string; bg: string; text: string; dot: string }
> = {
  reservado: {
    label: 'Reservado',
    bg: 'bg-[#DAD9D4]',
    text: 'text-[#131313]',
    dot: 'bg-[#cf3330]',
  },
  confirmado: {
    label: 'Confirmado',
    bg: 'bg-[#131313]',
    text: 'text-[#E63D3A]',
    dot: 'bg-[#E63D3A]',
  },
  llegada_registrada: {
    label: 'Llegada registrada',
    bg: 'bg-[#22A66F]/15',
    text: 'text-[#15803D]',
    dot: 'bg-[#22A66F]',
  },
  en_servicio: {
    label: 'En servicio',
    bg: 'bg-[#E63D3A]',
    text: 'text-[#131313]',
    dot: 'bg-[#131313]',
  },
  completado: {
    label: 'Completado',
    bg: 'bg-[#22A66F]/15',
    text: 'text-[#15803D]',
    dot: 'bg-[#22A66F]',
  },
  cancelado: {
    label: 'Cancelado',
    bg: 'bg-[#E63D3A]/12',
    text: 'text-[#E63D3A]',
    dot: 'bg-[#E63D3A]',
  },
};

export const StatusBadge: React.FC<{ status: AppointmentStatus; compact?: boolean }> = ({
  status,
  compact = false,
}) => {
  const cfg = STATUS_STYLES[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-bold ${cfg.bg} ${cfg.text} ${
        compact ? 'px-2.5 py-0.5 text-[11px]' : 'px-3 py-1 text-xs'
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
};
