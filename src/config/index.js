/**
 * ملف التكوين الرئيسي للتطبيق
 */

export const config = {
  // معلومات التطبيق
  app: {
    name: 'صرح الإتقان',
    description: 'نظام إدارة الموارد البشرية',
    version: '1.0.0',
    url: import.meta.env.VITE_APP_URL || 'http://localhost:5173',
  },

  // Base44 Configuration
  base44: {
    appId: import.meta.env.VITE_BASE44_APP_ID || '691d765ca74c26b35f070b62',
    apiUrl: import.meta.env.VITE_BASE44_API_URL || 'https://api.base44.com',
    timeout: 30000, // 30 ثانية
  },

  // إعدادات الحضور
  attendance: {
    // المسافة المسموح بها للتسجيل (بالأمتار)
    maxDistance: 100,
    // دقة الموقع المطلوبة (بالأمتار)
    requiredAccuracy: 50,
    // فترة التحديث التلقائي (بالدقائق)
    autoRefreshInterval: 5,
  },

  // إعدادات الإشعارات
  notifications: {
    // مدة عرض الإشعار (بالميلي ثانية)
    duration: 5000,
    // الحد الأقصى لعدد الإشعارات المعروضة
    maxVisible: 3,
    // تفعيل الأصوات
    soundEnabled: true,
  },

  // إعدادات الجلسة
  session: {
    // مدة الجلسة (بالدقائق)
    timeout: 60,
    // التحذير قبل انتهاء الجلسة (بالدقائق)
    warningTime: 5,
  },

  // إعدادات التخزين المؤقت
  cache: {
    // مدة التخزين المؤقت للاستعلامات (بالدقائق)
    staleTime: 5,
    // مدة الاحتفاظ بالبيانات (بالدقائق)
    cacheTime: 10,
  },

  // إعدادات الصفحات
  pagination: {
    defaultPageSize: 10,
    pageSizeOptions: [5, 10, 20, 50, 100],
  },

  // الأدوار والصلاحيات
  roles: {
    admin: 'admin',
    employee: 'employee',
  },

  // الحالات
  status: {
    task: {
      pending: 'قيد الانتظار',
      inProgress: 'قيد التنفيذ',
      completed: 'مكتملة',
      cancelled: 'ملغاة',
    },
    leaveRequest: {
      pending: 'قيد المراجعة',
      approved: 'موافق عليها',
      rejected: 'مرفوضة',
    },
    attendance: {
      present: 'حاضر',
      absent: 'غائب',
      late: 'متأخر',
      onLeave: 'في إجازة',
    },
  },

  // ألوان الحالات
  statusColors: {
    task: {
      'قيد الانتظار': 'bg-yellow-100 text-yellow-800',
      'قيد التنفيذ': 'bg-blue-100 text-blue-800',
      'مكتملة': 'bg-green-100 text-green-800',
      'ملغاة': 'bg-red-100 text-red-800',
    },
    leaveRequest: {
      'قيد المراجعة': 'bg-yellow-100 text-yellow-800',
      'موافق عليها': 'bg-green-100 text-green-800',
      'مرفوضة': 'bg-red-100 text-red-800',
    },
  },

  // إعدادات التطوير
  isDevelopment: import.meta.env.DEV,
  isProduction: import.meta.env.PROD,
  
  // تفعيل وضع التصحيح
  debug: import.meta.env.VITE_DEBUG === 'true',
};

export default config;
