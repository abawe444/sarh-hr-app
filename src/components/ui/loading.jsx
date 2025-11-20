import React from 'react';
import { Loader2 } from 'lucide-react';

/**
 * مكون تحميل قابل لإعادة الاستخدام
 */
export const Loading = ({ 
  size = 'md', 
  text = 'جاري التحميل...', 
  fullScreen = false,
  className = '' 
}) => {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-8 w-8',
    lg: 'h-12 w-12',
    xl: 'h-16 w-16'
  };

  const containerClass = fullScreen
    ? 'min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 to-yellow-50'
    : 'flex items-center justify-center p-8';

  return (
    <div className={`${containerClass} ${className}`} dir="rtl">
      <div className="text-center">
        <Loader2 className={`${sizeClasses[size]} animate-spin text-orange-600 mx-auto mb-3`} />
        {text && <p className="text-gray-600 font-medium">{text}</p>}
      </div>
    </div>
  );
};

/**
 * Skeleton Loader للبطاقات
 */
export const SkeletonCard = ({ count = 1 }) => {
  return (
    <>
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="bg-white rounded-lg shadow-md p-6 animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
          <div className="h-4 bg-gray-200 rounded w-5/6"></div>
        </div>
      ))}
    </>
  );
};

/**
 * Skeleton Loader للجدول
 */
export const SkeletonTable = ({ rows = 5, cols = 4 }) => {
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      <div className="animate-pulse">
        {/* Header */}
        <div className="bg-gray-100 p-4 flex gap-4">
          {Array.from({ length: cols }).map((_, index) => (
            <div key={index} className="h-4 bg-gray-300 rounded flex-1"></div>
          ))}
        </div>
        {/* Rows */}
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <div key={rowIndex} className="p-4 flex gap-4 border-b border-gray-100">
            {Array.from({ length: cols }).map((_, colIndex) => (
              <div key={colIndex} className="h-4 bg-gray-200 rounded flex-1"></div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Loading;
