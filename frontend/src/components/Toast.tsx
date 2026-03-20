import React, { useEffect } from 'react';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';

interface ToastProps {
  message: string;
  type?: 'success' | 'error' | 'info';
  onClose: () => void;
  duration?: number;
}

export const Toast: React.FC<ToastProps> = ({
  message,
  type = 'info',
  onClose,
  duration = 5000,
}) => {
  useEffect(() => {
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [onClose, duration]);

  const types = {
    success: {
      icon: CheckCircle,
      bgColor: 'bg-ios-green/20',
      borderColor: 'border-ios-green/50',
      textColor: 'text-ios-green',
    },
    error: {
      icon: AlertCircle,
      bgColor: 'bg-ios-red/20',
      borderColor: 'border-ios-red/50',
      textColor: 'text-ios-red',
    },
    info: {
      icon: Info,
      bgColor: 'bg-ios-blue/20',
      borderColor: 'border-ios-blue/50',
      textColor: 'text-ios-blue',
    },
  };

  const { icon: Icon, bgColor, borderColor, textColor } = types[type];

  return (
    <div
      className={`glass ${bgColor} ${borderColor} border rounded-ios-lg p-4 flex items-center gap-3 min-w-[300px] animate-slide-in`}
    >
      <Icon className={`w-5 h-5 ${textColor} flex-shrink-0`} />
      <p className="text-white text-sm flex-1">{message}</p>
      <button
        onClick={onClose}
        className="text-ios-muted hover:text-white transition-colors"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

interface ToastContainerProps {
  toasts: Array<{
    id: string;
    message: string;
    type: 'success' | 'error' | 'info';
  }>;
  onRemove: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onRemove }) => {
  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          message={toast.message}
          type={toast.type}
          onClose={() => onRemove(toast.id)}
        />
      ))}
    </div>
  );
};
