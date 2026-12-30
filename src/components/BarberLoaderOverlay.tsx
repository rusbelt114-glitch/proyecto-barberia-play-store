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
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#131313]/50 backdrop-blur-[3px] p-4 animate-fade-in"
      role="status"
      aria-live="polite"
      aria-label={message}
    >
      <div className="w-full max-w-[300px] rounded-[24px] bg-white p-4 shadow-2xl border-2 border-[#E63D3A] text-center space-y-3">
        <div className="overflow-hidden rounded-[18px] bg-[#F2F2F2] border border-[#131313]/10">
          <img
            src={BARBER_SHAVING_GIF}
            alt="Barbero preparando la actualización"
            className="w-full h-auto block object-cover"
          />
        </div>

        <div className="space-y-1.5 px-1 pb-1">
          <p className="text-sm font-extrabold text-[#131313]">{message}</p>
          <div className="h-2 w-full rounded-full bg-[#131313]/10 overflow-hidden">
            <div className="h-full w-2/3 rounded-full bg-[#E63D3A] animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  );
};
