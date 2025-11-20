/**
 * وظائف مساعدة للتطبيق
 */

/**
 * تنسيق التاريخ
 */
export const formatDate = (date, format = 'dd/MM/yyyy') => {
  if (!date) return '';
  const d = new Date(date);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');

  const formats = {
    'dd/MM/yyyy': `${day}/${month}/${year}`,
    'yyyy-MM-dd': `${year}-${month}-${day}`,
    'dd/MM/yyyy HH:mm': `${day}/${month}/${year} ${hours}:${minutes}`,
    'HH:mm': `${hours}:${minutes}`,
  };

  return formats[format] || formats['dd/MM/yyyy'];
};

/**
 * حساب الفرق بين تاريخين
 */
export const dateDiff = (date1, date2, unit = 'days') => {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  const diff = Math.abs(d2 - d1);

  const units = {
    days: 1000 * 60 * 60 * 24,
    hours: 1000 * 60 * 60,
    minutes: 1000 * 60,
    seconds: 1000,
  };

  return Math.floor(diff / units[unit]);
};

/**
 * تنسيق الأرقام
 */
export const formatNumber = (num, decimals = 0) => {
  if (!num && num !== 0) return '';
  return Number(num).toLocaleString('ar-EG', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
};

/**
 * تنسيق المبالغ المالية
 */
export const formatCurrency = (amount, currency = 'SAR') => {
  if (!amount && amount !== 0) return '';
  
  const currencySymbols = {
    SAR: 'ريال',
    USD: '$',
    EUR: '€',
    EGP: 'جنيه',
  };

  return `${formatNumber(amount, 2)} ${currencySymbols[currency] || currency}`;
};

/**
 * اختصار النص
 */
export const truncateText = (text, maxLength = 50) => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

/**
 * التحقق من صحة البريد الإلكتروني
 */
export const isValidEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

/**
 * التحقق من صحة رقم الهاتف السعودي
 */
export const isValidSaudiPhone = (phone) => {
  const regex = /^(05|5)(0|1|2|3|4|5|6|7|8|9)\d{7}$/;
  return regex.test(phone.replace(/[\s-]/g, ''));
};

/**
 * تنسيق رقم الهاتف
 */
export const formatPhone = (phone) => {
  if (!phone) return '';
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 10) {
    return `${cleaned.slice(0, 3)} ${cleaned.slice(3, 6)} ${cleaned.slice(6)}`;
  }
  return phone;
};

/**
 * حساب العمر من تاريخ الميلاد
 */
export const calculateAge = (birthDate) => {
  if (!birthDate) return null;
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  
  return age;
};

/**
 * حساب المسافة بين نقطتين جغرافيتين (بالأمتار)
 */
export const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371e3; // نصف قطر الأرض بالأمتار
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // المسافة بالأمتار
};

/**
 * التحقق من وجود نقطة داخل نطاق معين
 */
export const isWithinRange = (userLat, userLon, targetLat, targetLon, rangeInMeters) => {
  const distance = calculateDistance(userLat, userLon, targetLat, targetLon);
  return distance <= rangeInMeters;
};

/**
 * توليد لون عشوائي
 */
export const randomColor = () => {
  const colors = [
    '#f97316', '#ef4444', '#3b82f6', '#10b981', 
    '#8b5cf6', '#f59e0b', '#06b6d4', '#ec4899'
  ];
  return colors[Math.floor(Math.random() * colors.length)];
};

/**
 * الحصول على لون حسب الحالة
 */
export const getStatusColor = (status, type = 'task') => {
  const colors = {
    task: {
      'قيد الانتظار': 'bg-yellow-100 text-yellow-800 border-yellow-300',
      'قيد التنفيذ': 'bg-blue-100 text-blue-800 border-blue-300',
      'مكتملة': 'bg-green-100 text-green-800 border-green-300',
      'ملغاة': 'bg-red-100 text-red-800 border-red-300',
    },
    leave: {
      'قيد المراجعة': 'bg-yellow-100 text-yellow-800 border-yellow-300',
      'موافق عليها': 'bg-green-100 text-green-800 border-green-300',
      'مرفوضة': 'bg-red-100 text-red-800 border-red-300',
    },
    attendance: {
      'حاضر': 'bg-green-100 text-green-800 border-green-300',
      'غائب': 'bg-red-100 text-red-800 border-red-300',
      'متأخر': 'bg-orange-100 text-orange-800 border-orange-300',
      'في إجازة': 'bg-blue-100 text-blue-800 border-blue-300',
    },
  };

  return colors[type]?.[status] || 'bg-gray-100 text-gray-800 border-gray-300';
};

/**
 * تحويل الوقت إلى صيغة نسبية (منذ ساعتين، منذ 3 أيام)
 */
export const timeAgo = (date) => {
  if (!date) return '';
  
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);
  
  const intervals = {
    سنة: 31536000,
    شهر: 2592000,
    أسبوع: 604800,
    يوم: 86400,
    ساعة: 3600,
    دقيقة: 60,
    ثانية: 1,
  };

  for (const [name, value] of Object.entries(intervals)) {
    const interval = Math.floor(seconds / value);
    if (interval >= 1) {
      return `منذ ${interval} ${name}${interval > 1 ? '' : ''}`;
    }
  }

  return 'الآن';
};

/**
 * فلترة وبحث في المصفوفة
 */
export const filterArray = (array, searchTerm, fields = []) => {
  if (!searchTerm) return array;
  
  const term = searchTerm.toLowerCase();
  
  return array.filter((item) => {
    if (fields.length === 0) {
      // البحث في جميع الحقول
      return Object.values(item).some((value) =>
        String(value).toLowerCase().includes(term)
      );
    }
    
    // البحث في حقول محددة
    return fields.some((field) =>
      String(item[field]).toLowerCase().includes(term)
    );
  });
};

/**
 * ترتيب المصفوفة
 */
export const sortArray = (array, field, direction = 'asc') => {
  return [...array].sort((a, b) => {
    const aValue = a[field];
    const bValue = b[field];
    
    if (aValue < bValue) return direction === 'asc' ? -1 : 1;
    if (aValue > bValue) return direction === 'asc' ? 1 : -1;
    return 0;
  });
};

/**
 * تجميع البيانات
 */
export const groupBy = (array, key) => {
  return array.reduce((result, item) => {
    const group = item[key];
    if (!result[group]) {
      result[group] = [];
    }
    result[group].push(item);
    return result;
  }, {});
};

/**
 * تحميل ملف
 */
export const downloadFile = (data, filename, type = 'text/plain') => {
  const blob = new Blob([data], { type });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};

/**
 * تحويل JSON إلى CSV
 */
export const jsonToCSV = (data) => {
  if (!data || data.length === 0) return '';
  
  const headers = Object.keys(data[0]);
  const csvRows = [];
  
  // إضافة العناوين
  csvRows.push(headers.join(','));
  
  // إضافة البيانات
  for (const row of data) {
    const values = headers.map((header) => {
      const value = row[header];
      return `"${String(value).replace(/"/g, '""')}"`;
    });
    csvRows.push(values.join(','));
  }
  
  return csvRows.join('\n');
};

/**
 * نسخ النص إلى الحافظة
 */
export const copyToClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (error) {
    console.error('Failed to copy:', error);
    return false;
  }
};

/**
 * تحويل Base64 إلى Blob
 */
export const base64ToBlob = (base64, type = 'image/png') => {
  const byteString = atob(base64.split(',')[1]);
  const ab = new ArrayBuffer(byteString.length);
  const ia = new Uint8Array(ab);
  
  for (let i = 0; i < byteString.length; i++) {
    ia[i] = byteString.charCodeAt(i);
  }
  
  return new Blob([ab], { type });
};

/**
 * تأخير التنفيذ
 */
export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * إزالة التكرارات من المصفوفة
 */
export const unique = (array, key) => {
  if (!key) return [...new Set(array)];
  
  const seen = new Set();
  return array.filter((item) => {
    const value = item[key];
    if (seen.has(value)) return false;
    seen.add(value);
    return true;
  });
};
