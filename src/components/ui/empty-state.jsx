import React from 'react';
import { FileQuestion, Search, Inbox } from 'lucide-react';
import { Button } from './button';

/**
 * مكون لعرض حالة فارغة
 */
export const EmptyState = ({ 
  icon: Icon = Inbox,
  title = 'لا توجد بيانات',
  description = 'لم يتم العثور على أي عناصر',
  action,
  actionLabel,
  className = ''
}) => {
  return (
    <div className={`text-center py-12 ${className}`} dir="rtl">
      <div className="inline-flex items-center justify-center w-20 h-20 bg-orange-100 rounded-full mb-4">
        <Icon className="w-10 h-10 text-orange-600" />
      </div>
      <h3 className="text-xl font-bold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600 mb-6 max-w-md mx-auto">{description}</p>
      {action && actionLabel && (
        <Button onClick={action} className="bg-orange-600 hover:bg-orange-700">
          {actionLabel}
        </Button>
      )}
    </div>
  );
};

/**
 * حالة عدم وجود نتائج بحث
 */
export const NoSearchResults = ({ searchQuery, onReset }) => {
  return (
    <EmptyState
      icon={Search}
      title="لا توجد نتائج"
      description={`لم يتم العثور على نتائج لـ "${searchQuery}"`}
      action={onReset}
      actionLabel="مسح البحث"
    />
  );
};

/**
 * حالة خطأ عامة
 */
export const ErrorState = ({ 
  title = 'حدث خطأ',
  description = 'عذراً، حدث خطأ أثناء تحميل البيانات',
  onRetry
}) => {
  return (
    <EmptyState
      icon={FileQuestion}
      title={title}
      description={description}
      action={onRetry}
      actionLabel="إعادة المحاولة"
    />
  );
};

export default EmptyState;
