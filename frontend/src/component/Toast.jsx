import React, { useEffect } from 'react';
import { CheckCircleIcon, AlertTriangleIcon, XIcon } from './Icons';

const Toast = ({ message, type = 'success', onClose, duration = 3500 }) => {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => {
      onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [message, duration, onClose]);

  if (!message) return null;

  const isSuccess = type === 'success';

  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xl transition-all animate-in fade-in slide-in-from-bottom-3 sm:max-w-md">
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
          isSuccess ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
        }`}
      >
        {isSuccess ? <CheckCircleIcon className="h-5 w-5" /> : <AlertTriangleIcon className="h-5 w-5" />}
      </div>

      <div className="flex-1">
        <p className="text-sm font-medium text-slate-900">{message}</p>
      </div>

      <button
        onClick={onClose}
        className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition"
      >
        <XIcon className="h-4 w-4" />
      </button>
    </div>
  );
};

export default Toast;
