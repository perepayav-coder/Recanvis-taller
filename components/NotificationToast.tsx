
import React from 'react';

interface NotificationToastProps {
  message: string;
  type: 'success' | 'info';
  onClose: () => void;
}

const NotificationToast: React.FC<NotificationToastProps> = ({ message, type, onClose }) => {
  return (
    <div className="fixed top-24 right-4 z-[150] animate-in slide-in-from-right duration-500">
      <div className={`flex items-center gap-4 p-5 rounded-3xl shadow-2xl border-2 max-w-sm ${
        type === 'success' 
          ? 'bg-white border-green-100 text-slate-800 shadow-green-100/50' 
          : 'bg-white border-blue-100 text-slate-800 shadow-blue-100/50'
      }`}>
        <div className={`flex-shrink-0 p-3 rounded-2xl ${type === 'success' ? 'bg-green-500 text-white' : 'bg-blue-600 text-white'}`}>
          {type === 'success' ? (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          ) : (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
          )}
        </div>
        <div className="flex-1">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Sistema de Avisos</p>
          <p className="text-sm font-bold leading-tight">{message}</p>
        </div>
        <button onClick={onClose} className="text-slate-300 hover:text-slate-500 transition-colors p-1">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default NotificationToast;
