// أداة مساعدة لإنشاء الإشعارات الموحدة
import { base44 } from '@/api/base44Client';

/**
 * إنشاء إشعار مرتبط بموظف
 * @param {Object} params
 * @param {string} params.employee_id - معرف الموظف (قد يكون null للإشعار العام)
 * @param {string} params.title - عنوان الإشعار
 * @param {string} params.message - وصف مختصر
 * @param {string} [params.type='info'] - نوع الإشعار (info|success|warning|error)
 * @param {Object} [extra] - بيانات إضافية اختيارية
 */
export async function createEmployeeNotification({ employee_id, title, message, type = 'info' }, extra = {}) {
  try {
    await base44.entities.Notification.create({
      employee_id: employee_id || null,
      title,
      message,
      type,
      is_read: false,
      ...extra,
    });
  } catch (err) {
    console.error('فشل إنشاء الإشعار:', err);
  }
}

/**
 * إشعار عند إنشاء مهمة جديدة
 */
export async function notifyTaskAssigned(task, employeeId) {
  if (!employeeId) return;
  return createEmployeeNotification({
    employee_id: employeeId,
    title: 'مهمة جديدة',
    message: `تم إسناد مهمة: ${task.title}`,
    type: 'info',
  }, { task_id: task.id });
}

/**
 * إشعار تحديث حالة طلب إجازة
 */
export async function notifyLeaveRequestStatus(request) {
  if (!request.employee_id) return;
  let type = 'info';
  let baseTitle = 'تحديث طلب إجازة';
  if (request.status === 'موافق عليها') type = 'success';
  else if (request.status === 'مرفوضة') type = 'error';
  return createEmployeeNotification({
    employee_id: request.employee_id,
    title: baseTitle,
    message: `حالة الطلب الآن: ${request.status}`,
    type,
  }, { leave_request_id: request.id });
}

/**
 * إشعار تغيير جدول عمل
 */
export async function notifyScheduleChange(schedule, employeeId) {
  if (!employeeId) return;
  return createEmployeeNotification({
    employee_id: employeeId,
    title: 'تغيير جدول العمل',
    message: `تم تحديث جدول عملك ليبدأ ${schedule.start_time} وينتهي ${schedule.end_time}`,
    type: 'warning',
  }, { schedule_id: schedule.id });
}

export default {
  createEmployeeNotification,
  notifyTaskAssigned,
  notifyLeaveRequestStatus,
  notifyScheduleChange,
};

/**
 * بث إشعار عام لكل الموظفين
 */
export async function notifyAllEmployees({ title, message, type = 'info' }) {
  try {
    const employees = await base44.entities.Employee.list();
    for (const emp of employees) {
      await createEmployeeNotification({
        employee_id: emp.employee_id || emp.id,
        title,
        message,
        type,
      });
    }
  } catch (e) {
    console.error('فشل بث الإشعار العام:', e);
  }
}

export const notificationsApi = {
  createEmployeeNotification,
  notifyTaskAssigned,
  notifyLeaveRequestStatus,
  notifyScheduleChange,
  notifyAllEmployees,
};
