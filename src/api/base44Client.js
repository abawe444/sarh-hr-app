// استخدام قاعدة البيانات المحلية بدلاً من Base44
import { localDB } from '@/db/localDB';

/**
 * Local Database Client - بديل لـ Base44
 * يعمل بدون اتصال بالإنترنت باستخدام LocalStorage
 */
export const base44 = localDB;

/**
 * معالج أخطاء عام للـ API
 * @param {Error} error - الخطأ المرتكب
 * @param {string} context - سياق الخطأ
 */
export const handleApiError = (error, context = 'عملية') => {
  console.error(`خطأ في ${context}:`, error);
  
  if (error.message?.includes('Network')) {
    return 'خطأ في الاتصال بالإنترنت. يرجى التحقق من الاتصال.';
  }
  
  if (error.message?.includes('Unauthorized') || error.status === 401) {
    return 'انتهت صلاحية الجلسة. يرجى تسجيل الدخول مرة أخرى.';
  }
  
  if (error.message?.includes('Forbidden') || error.status === 403) {
    return 'ليس لديك صلاحية للوصول إلى هذا المورد.';
  }
  
  if (error.status === 404) {
    return 'المورد المطلوب غير موجود.';
  }
  
  if (error.status >= 500) {
    return 'خطأ في الخادم. يرجى المحاولة لاحقاً.';
  }
  
  return error.message || 'حدث خطأ غير متوقع.';
};

/**
 * wrapper للطلبات مع إعادة المحاولة التلقائية
 */
export const withRetry = async (fn, retries = 3, delay = 1000) => {
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (error) {
      if (i === retries - 1) throw error;
      await new Promise(resolve => setTimeout(resolve, delay * (i + 1)));
    }
  }
};
