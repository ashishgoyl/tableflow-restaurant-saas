import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertCircle, Info, X, Bell } from 'lucide-react';
import { playOrderChime, playWaiterBell } from '../utils/soundEffects';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback(({ title, message, type = 'info', duration = 4000, sound = false }) => {
    const id = 'toast_' + Math.random().toString(36).substr(2, 9);
    
    if (sound === 'order') playOrderChime();
    if (sound === 'waiter') playWaiterBell();

    setToasts((prev) => [...prev, { id, title, message, type }]);

    if (duration > 0) {
      setTimeout(() => {
        removeToast(id);
      }, duration);
    }
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ addToast, removeToast }}>
      {children}
      {/* Toast container */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        {toasts.map((toast) => {
          let Icon = Info;
          let borderColor = 'border-blue-500/30';
          let iconColor = 'text-blue-400';

          if (toast.type === 'success') {
            Icon = CheckCircle2;
            borderColor = 'border-emerald-500/30';
            iconColor = 'text-emerald-400';
          } else if (toast.type === 'error') {
            Icon = AlertCircle;
            borderColor = 'border-rose-500/30';
            iconColor = 'text-rose-400';
          } else if (toast.type === 'alert' || toast.type === 'waiter') {
            Icon = Bell;
            borderColor = 'border-[#FF642D]/40';
            iconColor = 'text-[#FF642D]';
          }

          return (
            <div
              key={toast.id}
              className={`pointer-events-auto flex items-start gap-3 p-4 rounded-xl bg-[#151515]/95 backdrop-blur-xl border ${borderColor} shadow-2xl text-white transform transition-all duration-300 animate-in fade-in slide-in-from-bottom-3`}
            >
              <Icon className={`w-5 h-5 flex-shrink-0 mt-0.5 ${iconColor}`} />
              <div className="flex-1 min-w-0">
                {toast.title && <h4 className="font-semibold text-sm text-zinc-100">{toast.title}</h4>}
                <p className="text-xs text-zinc-300 leading-relaxed mt-0.5">{toast.message}</p>
              </div>
              <button
                onClick={() => removeToast(toast.id)}
                className="text-zinc-400 hover:text-white p-1 rounded-lg transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return context;
};
