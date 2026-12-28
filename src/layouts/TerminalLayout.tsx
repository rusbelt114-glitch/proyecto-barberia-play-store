import React from 'react';
import { ArrowLeft, Clock } from 'lucide-react';
import { useBarberStore } from '../store/BarberStoreContext';

interface TerminalLayoutProps {
  onBackHome?: () => void;
  showBack?: boolean;
  children: React.ReactNode;
}

export const TerminalLayout: React.FC<TerminalLayoutProps> = ({
  onBackHome,
  showBack = false,
  children,
}) => {
  const { state } = useBarberStore();

  return (
    <div className="min-h-screen relative flex items-center justify-center p-3 sm:p-6 bg-[#111318] overflow-hidden">
      {/* Background shop photography with obsidian overlay */}
      <img
        src={state.config.heroImageUrl}
        alt={state.config.name}
        className="absolute inset-0 h-full w-full object-cover opacity-30 scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#111318]/85 via-[#111318]/88 to-[#0B0C10]/95" />

      {/* Vertical Kiosk Frame */}
      <div className="relative z-10 w-full max-w-lg rounded-[26px] bg-[#F7F7F5] shadow-2xl border border-[#FACC15]/30 overflow-hidden">
        {/* Kiosk Header */}
        <header className="bg-[#111318] px-5 py-4 text-white flex items-center justify-between gap-3 border-b-2 border-[#FACC15]">
          <div className="flex items-center gap-3 min-w-0">
            {showBack && onBackHome ? (
              <button
                type="button"
                onClick={onBackHome}
                className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FACC15] text-[#111318] hover:bg-[#EAB308] transition-colors shrink-0"
                aria-label="Volver al inicio del terminal"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
            ) : (
              <div className="flex h-16 w-16 sm:h-[72px] sm:w-[72px] items-center justify-center rounded-full bg-white/95 p-1 shadow-md shrink-0">
                <img
                  src={state.config.logoUrl}
                  alt={state.config.name}
                  className="h-full w-full object-contain"
                />
              </div>
            )}
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#FACC15]">
                Autoservicio Presencial
              </p>
              <h1 className="text-base sm:text-lg font-extrabold truncate">{state.config.name}</h1>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-1.5 rounded-xl bg-white/10 border border-white/15 px-3 py-1.5 text-xs font-semibold shrink-0">
            <Clock className="h-3.5 w-3.5 text-[#FACC15]" />
            <span>
              {state.config.openHour} – {state.config.closeHour}
            </span>
          </div>
        </header>

        <main className="p-4 sm:p-6 min-h-[540px] flex flex-col justify-between">
          {children}
        </main>
      </div>
    </div>
  );
};
