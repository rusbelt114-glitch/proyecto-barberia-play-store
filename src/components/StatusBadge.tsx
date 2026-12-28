import React from 'react';
import type { AppointmentStatus } from '../types/domain';

const STATUS_STYLES: Record<
  AppointmentStatus,
  { label: string; bg: string; text: string; dot: string }
> = {
  reservado: {
    label: 'Reservado',
    bg: 'bg-[#E8EBFA]',
    text: 'text-[#303D83]',
    dot: 'bg-[#4655A5]',
  },
  confirmado: {
    label: 'Confirmado',
    bg: 'bg-[#4655A5]/12',
    text: 'text-[#303D83]',
    dot: 'bg-[#303D83]',
  },
  llegada_registrada: {
    label: 'Llegada registrada',
    bg: 'bg-[#22A66F]/15',
    text: 'text-[#177A50]',
    dot: 'bg-[#22A66F]',
  },
  en_servicio: {
    label: 'En servicio',
    bg: 'bg-amber-500/15',
    text: 'text-amber-800',
    dot: 'bg-amber-500',
  },
  completado: {
    label: 'Completado',
    bg: 'bg-[#22A66F]/15',
    text: 'text-[#177A50]',
    dot: 'bg-[#22A66F]',
  },
  cancelado: {
    label: 'Cancelado',
    bg: 'bg-[#DC5252]/12',
    text: 'text-[#DC5252]',
    dot: 'bg-[#DC5252]',
  },
};

export const StatusBadge: React.FC<{ status: AppointmentStatus; compact?: boolean }> = ({
  status,
  compact = false,
}) => {
  const cfg = STATUS_STYLES[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium ${cfg.bg} ${cfg.text} ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
};
