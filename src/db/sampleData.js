/**
 * بيانات تجريبية أولية للتطبيق
 */

import { localDB } from './localDB';

// بيانات الموظفين التجريبية - فارغة
const sampleEmployees = [];

// بيانات المهام التجريبية
const sampleTasks = [
  {
    title: 'إعداد تقرير شهري',
    description: 'إعداد تقرير الأداء الشهري لقسم الموارد البشرية',
    assigned_to: null, // سيتم ربطه بالموظف لاحقاً
    status: 'قيد الانتظار',
    priority: 'عالية',
    due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  },
  {
    title: 'تحديث قاعدة البيانات',
    description: 'تحديث معلومات الموظفين في قاعدة البيانات',
    assigned_to: null,
    status: 'قيد التنفيذ',
    priority: 'متوسطة',
    due_date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  },
  {
    title: 'مراجعة الرواتب',
    description: 'مراجعة والموافقة على رواتب الشهر الحالي',
    assigned_to: null,
    status: 'مكتملة',
    priority: 'عالية',
    due_date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  },
];

// بيانات طلبات الإجازة التجريبية
const sampleLeaveRequests = [
  {
    employee_id: null, // سيتم ربطه بالموظف لاحقاً
    leave_type: 'إجازة سنوية',
    start_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    end_date: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    reason: 'إجازة عائلية',
    status: 'قيد المراجعة',
  },
  {
    employee_id: null,
    leave_type: 'إجازة مرضية',
    start_date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    end_date: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    reason: 'إجراء عملية جراحية',
    status: 'موافق عليها',
  },
];

// بيانات الحضور التجريبية
const sampleAttendance = [
  {
    employee_id: null,
    date: new Date().toISOString().split('T')[0],
    check_in: '08:00',
    check_out: null,
    status: 'حاضر',
    location: {
      latitude: 24.7136,
      longitude: 46.6753,
    },
  },
];

// بيانات جداول العمل التجريبية
const sampleWorkSchedules = [
  {
    name: 'الدوام الصباحي',
    start_time: '08:00',
    end_time: '16:00',
    days: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'],
    is_default: true,
  },
  {
    name: 'الدوام المسائي',
    start_time: '14:00',
    end_time: '22:00',
    days: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'],
    is_default: false,
  },
];

// بيانات الشبكات الموثوقة
const sampleTrustedNetworks = [
  {
    name: 'المقر الرئيسي',
    location: {
      latitude: 24.7136,
      longitude: 46.6753,
    },
    radius: 100,
    is_active: true,
  },
];

/**
 * تهيئة البيانات التجريبية
 */
export const initializeSampleData = async () => {
  try {
    // التحقق من وجود بيانات مسبقاً
    const existingEmployees = await localDB.entities.Employee.list();
    
    if (existingEmployees.length > 0) {
      console.log('البيانات موجودة بالفعل');
      return;
    }

    console.log('جاري تهيئة البيانات التجريبية...');

    // إضافة الموظفين
    const createdEmployees = [];
    for (const emp of sampleEmployees) {
      const created = await localDB.entities.Employee.create(emp);
      createdEmployees.push(created);
    }

    // إضافة المهام مع ربطها بالموظفين
    for (let i = 0; i < sampleTasks.length; i++) {
      const task = { ...sampleTasks[i] };
      if (createdEmployees[i]) {
        task.assigned_to = createdEmployees[i].id;
      }
      await localDB.entities.Task.create(task);
    }

    // إضافة طلبات الإجازة مع ربطها بالموظفين
    for (let i = 0; i < sampleLeaveRequests.length; i++) {
      const request = { ...sampleLeaveRequests[i] };
      if (createdEmployees[i]) {
        request.employee_id = createdEmployees[i].id;
      }
      await localDB.entities.LeaveRequest.create(request);
    }

    // إضافة سجلات الحضور
    for (let i = 0; i < Math.min(3, createdEmployees.length); i++) {
      const attendance = { ...sampleAttendance[0] };
      attendance.employee_id = createdEmployees[i].id;
      await localDB.entities.Attendance.create(attendance);
    }

    // إضافة جداول العمل
    for (const schedule of sampleWorkSchedules) {
      await localDB.entities.WorkSchedule.create(schedule);
    }

    // إضافة الشبكات الموثوقة
    for (const network of sampleTrustedNetworks) {
      await localDB.entities.TrustedNetwork.create(network);
    }

    // إنشاء مستخدم أدمن
    await localDB.auth.login('admin@sarh.com');

    console.log('✅ تم تهيئة البيانات التجريبية بنجاح');
    console.log(`- ${createdEmployees.length} موظف`);
    console.log(`- ${sampleTasks.length} مهمة`);
    console.log(`- ${sampleLeaveRequests.length} طلب إجازة`);
    
  } catch (error) {
    console.error('خطأ في تهيئة البيانات:', error);
  }
};

/**
 * مسح جميع البيانات
 */
export const clearAllData = () => {
  localDB.storage.clear();
  console.log('تم مسح جميع البيانات');
};

export default { initializeSampleData, clearAllData };
