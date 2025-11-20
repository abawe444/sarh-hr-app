/**
 * قاعدة بيانات محلية باستخدام LocalStorage
 * بديل لـ Base44 للعمل بدون اتصال بالإنترنت
 */

// مفاتيح التخزين
const STORAGE_KEYS = {
  EMPLOYEES: 'hr_employees',
  TASKS: 'hr_tasks',
  LEAVE_REQUESTS: 'hr_leave_requests',
  SALARIES: 'hr_salaries',
  ATTENDANCE: 'hr_attendance',
  WORK_SCHEDULES: 'hr_work_schedules',
  TRUSTED_NETWORKS: 'hr_trusted_networks',
  NOTIFICATIONS: 'hr_notifications',
  CURRENT_USER: 'hr_current_user',
};

// وظائف مساعدة للتخزين
const storage = {
  get: (key) => {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error reading from storage:', error);
      return [];
    }
  },
  
  set: (key, data) => {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      return true;
    } catch (error) {
      console.error('Error writing to storage:', error);
      return false;
    }
  },
  
  clear: (key) => {
    localStorage.removeItem(key);
  },
};

// توليد ID فريد
const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// إنشاء Entity Class عام
class Entity {
  constructor(storageKey) {
    this.storageKey = storageKey;
  }

  /**
   * إرجاع كل العناصر مع دعم الفرز الاختياري
   * @param {string} sortBy - اسم الحقل للفرز، يمكن أن يبدأ بـ '-' لعكس الترتيب
   */
  list(sortBy) {
    const items = storage.get(this.storageKey);
    if (!sortBy) return Promise.resolve(items);

    const desc = sortBy.startsWith('-');
    const key = desc ? sortBy.slice(1) : sortBy;
    const sorted = [...items].sort((a, b) => {
      const av = a[key];
      const bv = b[key];
      if (av == null && bv == null) return 0;
      if (av == null) return desc ? 1 : -1;
      if (bv == null) return desc ? -1 : 1;
      if (typeof av === 'number' && typeof bv === 'number') {
        return desc ? bv - av : av - bv;
      }
      const as = String(av).toLowerCase();
      const bs = String(bv).toLowerCase();
      if (as < bs) return desc ? 1 : -1;
      if (as > bs) return desc ? -1 : 1;
      return 0;
    });
    return Promise.resolve(sorted);
  }

  filter(filters) {
    const items = storage.get(this.storageKey);
    let filtered = items;

    Object.keys(filters).forEach(key => {
      filtered = filtered.filter(item => {
        if (filters[key] === null || filters[key] === undefined) return true;
        return item[key] === filters[key];
      });
    });

    return Promise.resolve(filtered);
  }

  get(id) {
    const items = storage.get(this.storageKey);
    const item = items.find(i => i.id === id);
    return Promise.resolve(item || null);
  }

  create(data) {
    const items = storage.get(this.storageKey);
    const newItem = {
      ...data,
      id: generateId(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    items.push(newItem);
    storage.set(this.storageKey, items);
    return Promise.resolve(newItem);
  }

  update(id, data) {
    const items = storage.get(this.storageKey);
    const index = items.findIndex(i => i.id === id);
    
    if (index === -1) {
      return Promise.reject(new Error('Item not found'));
    }

    items[index] = {
      ...items[index],
      ...data,
      updated_at: new Date().toISOString(),
    };
    
    storage.set(this.storageKey, items);
    return Promise.resolve(items[index]);
  }

  delete(id) {
    const items = storage.get(this.storageKey);
    const filtered = items.filter(i => i.id !== id);
    storage.set(this.storageKey, filtered);
    return Promise.resolve({ success: true });
  }
}

// إنشاء Entities
const entities = {
  Employee: new Entity(STORAGE_KEYS.EMPLOYEES),
  Task: new Entity(STORAGE_KEYS.TASKS),
  LeaveRequest: new Entity(STORAGE_KEYS.LEAVE_REQUESTS),
  SalaryRecord: new Entity(STORAGE_KEYS.SALARIES),
  Attendance: new Entity(STORAGE_KEYS.ATTENDANCE),
  WorkSchedule: new Entity(STORAGE_KEYS.WORK_SCHEDULES),
  TrustedNetwork: new Entity(STORAGE_KEYS.TRUSTED_NETWORKS),
  Notification: new Entity(STORAGE_KEYS.NOTIFICATIONS),
};

// نظام المصادقة المحلي
const auth = {
  // تسجيل الدخول (محاكاة)
  login: (email, password) => {
    // في بيئة الإنتاج، يجب التحقق من البيانات
    const user = {
      id: generateId(),
      email: email || 'admin@sarh.com',
      name: 'مدير النظام',
      role: 'admin',
      employee_id: null,
    };
    
    storage.set(STORAGE_KEYS.CURRENT_USER, user);
    return Promise.resolve(user);
  },

  // الحصول على المستخدم الحالي
  me: () => {
    let user = storage.get(STORAGE_KEYS.CURRENT_USER);
    
    // إذا لم يكن هناك مستخدم، إنشاء واحد تلقائياً
    if (!user || Object.keys(user).length === 0) {
      user = {
        id: generateId(),
        email: 'admin@sarh.com',
        name: 'مدير النظام',
        role: 'admin',
        employee_id: null,
      };
      storage.set(STORAGE_KEYS.CURRENT_USER, user);
    }
    
    return Promise.resolve(user);
  },

  // تسجيل الخروج
  logout: () => {
    storage.clear(STORAGE_KEYS.CURRENT_USER);
    return Promise.resolve({ success: true });
  },

  // تحديث معلومات المستخدم
  updateProfile: (data) => {
    const user = storage.get(STORAGE_KEYS.CURRENT_USER);
    const updated = { ...user, ...data };
    storage.set(STORAGE_KEYS.CURRENT_USER, updated);
    return Promise.resolve(updated);
  },

  // لا حاجة لإعادة التوجيه في النظام المحلي
  redirectToLogin: () => {
    console.log('Local auth - no redirect needed');
  },
};

// تصدير قاعدة البيانات المحلية
export const localDB = {
  entities,
  auth,
  storage: {
    clear: () => {
      Object.values(STORAGE_KEYS).forEach(key => {
        storage.clear(key);
      });
    },
    export: () => {
      const data = {};
      Object.entries(STORAGE_KEYS).forEach(([name, key]) => {
        data[name] = storage.get(key);
      });
      return data;
    },
    import: (data) => {
      Object.entries(data).forEach(([name, value]) => {
        const key = STORAGE_KEYS[name];
        if (key) {
          storage.set(key, value);
        }
      });
    },
  },
};

export default localDB;
