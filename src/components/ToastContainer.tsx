import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useToast } from '../hooks/useToast';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-16 right-4 z-[60] flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)] pointer-events-none">
      {toasts.map((toast) => {
        const isSuccess = toast.variant === 'success';
        const isError = toast.variant === 'error';
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 rounded-2xl bg-white p-3.5 shadow-xl border animate-fade-in ${
              isSuccess
                ? 'border-[#22A66F]/40'
                : isError
                  ? 'border-[#E63D3A]/40'
                  : 'border-[#E63D3A]'
            }`}
          >
            {isSuccess ? (
              <CheckCircle2 className="h-5 w-5 shrink-0 text-[#22A66F] mt-0.5" />
            ) : isError ? (
              <AlertCircle className="h-5 w-5 shrink-0 text-[#E63D3A] mt-0.5" />
            ) : (
              <Info className="h-5 w-5 shrink-0 text-[#E63D3A] mt-0.5" />
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-[#131313]">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-xs text-[#131313]/70 leading-relaxed">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="text-[#131313]/45 hover:text-[#131313] p-0.5"
              aria-label="Cerrar notificación"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
