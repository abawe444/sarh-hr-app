import { localDB } from '@/db/localDB';

const NAMES = [
  "محمد أحمد", "خالد علي", "فهد السعيد", "عبدالله العمري", "سعيد القحطاني",
  "عمر الحربي", "يوسف الشمري", "إبراهيم الدوسري", "سلطان المالكي", "فيصل العتيبي",
  "ماجد العنزي", "تركي المطيري", "نايف الشهري", "بندر الغامدي", "سلمان الرشيدي"
];

const ROLES = [
  "فني ميكانيكا", "كهربائي سيارات", "سمكري سيارات", "فحص كمبيوتر", "مدير ورشة",
  "فني تكييف", "فني تغيير زيوت", "مساعد فني"
];

const DEPARTMENTS = ["الصيانة العامة", "الكهرباء", "السمكرة والدهان", "الفحص والتشخيص"];

const TASK_TITLES = [
  "تغيير زيت وفلتر - تويوتا كامري",
  "إصلاح مكابح - هونداي سوناتا",
  "فحص كمبيوتر شامل - فورد تورس",
  "صيانة دورية 100 ألف - مازدا 6",
  "تغيير بواجي - نيسان التيما",
  "إصلاح نظام التكييف - جمس يوكن",
  "سمكرة رفرف أمامي - كيا اوبتيما",
  "تغيير بطارية - هوندا اكورد",
  "وزن أذرعة - شفروليه تاهو",
  "توضيب جير - لكزس ES"
];

export const generateCarRepairDemoData = async () => {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - 60); // Before 60 days

  const employees = [];
  
  // 1. Create Employees
  for (let i = 0; i < 15; i++) {
    const name = NAMES[i];
    const role = ROLES[i % ROLES.length];
    const dept = DEPARTMENTS[i % DEPARTMENTS.length];
    
    const employee = await localDB.entities.Employee.create({
      full_name: name,
      email: `tech${i+1}@workshop.com`,
      phone: `05${Math.floor(Math.random() * 100000000)}`,
      department: dept,
      position: role,
      hire_date: new Date(startDate.getTime() - Math.random() * 10000000000).toISOString().split('T')[0],
      salary: 4000 + Math.floor(Math.random() * 4000),
      status: 'نشط',
      employee_id: `TECH-${100 + i}`
    });
    employees.push(employee);
  }

  // 2. Loop through days
  const today = new Date();
  for (let d = new Date(startDate); d <= today; d.setDate(d.getDate() + 1)) {
    const dateStr = d.toISOString().split('T')[0];
    const dayOfWeek = d.getDay(); // 0 = Sunday, ... 5 = Friday, 6 = Saturday

    // Skip Friday (Weekend)
    if (dayOfWeek === 5) continue;

    for (const emp of employees) {
      // 3. Attendance
      // 90% chance of attendance
      if (Math.random() > 0.1) {
        const checkInHour = 7 + Math.random(); // 7:00 - 8:00
        const checkOutHour = 16 + Math.random() * 2; // 16:00 - 18:00
        
        const checkInTime = new Date(d);
        checkInTime.setHours(Math.floor(checkInHour), Math.floor((checkInHour % 1) * 60));
        
        const checkOutTime = new Date(d);
        checkOutTime.setHours(Math.floor(checkOutHour), Math.floor((checkOutHour % 1) * 60));

        await localDB.entities.Attendance.create({
          employee_id: emp.employee_id,
          date: dateStr,
          check_in: checkInTime.toLocaleTimeString('en-GB'),
          check_out: checkOutTime.toLocaleTimeString('en-GB'),
          status: checkInHour > 8.25 ? 'متأخر' : 'حاضر',
          location: { latitude: 24.7136, longitude: 46.6753 }
        });
      } else {
        // Absent
        await localDB.entities.Attendance.create({
          employee_id: emp.employee_id,
          date: dateStr,
          check_in: null,
          check_out: null,
          status: 'غائب',
          location: null
        });
      }

      // 4. Tasks (Randomly assign tasks)
      if (Math.random() > 0.7) {
        const taskTitle = TASK_TITLES[Math.floor(Math.random() * TASK_TITLES.length)];
        const isCompleted = d < today; // Past tasks are completed
        
        await localDB.entities.Task.create({
          title: taskTitle,
          description: `تنفيذ مهمة ${taskTitle} للعميل`,
          assigned_to: emp.employee_id,
          status: isCompleted ? 'مكتملة' : 'قيد التنفيذ',
          priority: Math.random() > 0.5 ? 'عالية' : 'متوسطة',
          due_date: dateStr,
          created_at: dateStr,
          completion_date: isCompleted ? dateStr : null
        });
      }
    }
  }

  // 5. Leave Requests (Random)
  for (const emp of employees) {
    if (Math.random() > 0.5) {
      const leaveStart = new Date(startDate.getTime() + Math.random() * (today.getTime() - startDate.getTime()));
      const leaveEnd = new Date(leaveStart);
      leaveEnd.setDate(leaveEnd.getDate() + Math.floor(Math.random() * 3) + 1);
      
      await localDB.entities.LeaveRequest.create({
        employee_id: emp.employee_id,
        leave_type: 'إجازة مرضية',
        start_date: leaveStart.toISOString().split('T')[0],
        end_date: leaveEnd.toISOString().split('T')[0],
        reason: 'ظروف صحية',
        status: 'موافق عليها',
        created_at: leaveStart.toISOString().split('T')[0]
      });
    }
  }

  // 6. Salaries (For past 2 months)
  const months = [new Date().getMonth(), new Date().getMonth() - 1];
  for (const month of months) {
    const salaryDate = new Date();
    salaryDate.setMonth(month);
    salaryDate.setDate(25); // Salary day
    
    if (salaryDate > startDate) {
      for (const emp of employees) {
        await localDB.entities.SalaryRecord.create({
          employee_id: emp.employee_id,
          amount: emp.salary,
          payment_date: salaryDate.toISOString().split('T')[0],
          status: 'مدفوع',
          type: 'راتب شهري',
          additions: 0,
          deductions: 0,
          net_salary: emp.salary,
          month: salaryDate.toLocaleString('default', { month: 'long' }),
          year: salaryDate.getFullYear()
        });
      }
    }
  }

  return employees.length;
};
