import React from 'react';
import { AlertCircle, CheckCircle, Info, XCircle, X } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * مكون إشعار محسّن مع أيقونات وألوان متعددة
 */
export const Toast = ({ 
  type = 'info', 
  title, 
  description, 
  onClose,
  className = '',
  autoClose = true,
  duration = 5000 
}) => {
  const [isVisible, setIsVisible] = React.useState(true);

  React.useEffect(() => {
    if (autoClose) {
      const timer = setTimeout(() => {
        setIsVisible(false);
        setTimeout(() => onClose?.(), 300);
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [autoClose, duration, onClose]);

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(() => onClose?.(), 300);
  };

  const config = {
    success: {
      icon: CheckCircle,
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200',
      iconColor: 'text-green-600',
      titleColor: 'text-green-900',
      descColor: 'text-green-700',
    },
    error: {
      icon: XCircle,
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200',
      iconColor: 'text-red-600',
      titleColor: 'text-red-900',
      descColor: 'text-red-700',
    },
    warning: {
      icon: AlertCircle,
      bgColor: 'bg-yellow-50',
      borderColor: 'border-yellow-200',
      iconColor: 'text-yellow-600',
      titleColor: 'text-yellow-900',
      descColor: 'text-yellow-700',
    },
    info: {
      icon: Info,
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      iconColor: 'text-blue-600',
      titleColor: 'text-blue-900',
      descColor: 'text-blue-700',
    },
  };

  const { icon: Icon, bgColor, borderColor, iconColor, titleColor, descColor } = config[type];

  return (
    <div
      className={cn(
        'rounded-lg border-2 p-4 shadow-lg transition-all duration-300',
        bgColor,
        borderColor,
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2',
        className
      )}
      dir="rtl"
    >
      <div className="flex items-start gap-3">
        <Icon className={cn('w-5 h-5 mt-0.5 flex-shrink-0', iconColor)} />
        <div className="flex-1">
          {title && <p className={cn('font-bold mb-1', titleColor)}>{title}</p>}
          {description && <p className={cn('text-sm', descColor)}>{description}</p>}
        </div>
        <button
          onClick={handleClose}
          className={cn(
            'flex-shrink-0 p-1 rounded-lg hover:bg-white/50 transition-colors',
            iconColor
          )}
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

/**
 * Container للإشعارات
 */
export const ToastContainer = ({ toasts = [], removeToast }) => {
  return (
    <div className="fixed bottom-4 left-4 z-50 flex flex-col gap-2 max-w-md w-full" dir="rtl">
      {toasts.map((toast, index) => (
        <Toast
          key={toast.id || index}
          {...toast}
          onClose={() => removeToast?.(toast.id || index)}
        />
      ))}
    </div>
  );
};

export default Toast;
