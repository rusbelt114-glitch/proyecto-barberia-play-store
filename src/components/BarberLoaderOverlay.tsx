import React from 'react';
import { BARBER_SHAVING_GIF } from '../utils/mediaAssets';

interface BarberLoaderOverlayProps {
  visible: boolean;
  message?: string;
}

export const BarberLoaderOverlay: React.FC<BarberLoaderOverlayProps> = ({
  visible,
  message = 'Actualizando...',
}) => {
  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#20232D]/40 backdrop-blur-[3px] p-4 animate-fade-in"
      role="status"
      aria-live="polite"
      aria-label={message}
    >
      <div className="w-full max-w-[300px] rounded-[24px] bg-white p-4 shadow-2xl border border-[#4655A5]/20 text-center space-y-3">
        <div className="overflow-hidden rounded-[18px] bg-[#FAF5EB] border border-[#20232D]/8">
          <img
            src={BARBER_SHAVING_GIF}
            alt="Barbero preparando la actualización"
            className="w-full h-auto block object-cover"
          />
        </div>

        <div className="space-y-1.5 px-1 pb-1">
          <p className="text-sm font-extrabold text-[#303D83]">{message}</p>
          <div className="h-1.5 w-full rounded-full bg-[#E8EBFA] overflow-hidden">
            <div className="h-full w-2/3 rounded-full bg-[#4655A5] animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  );
};
