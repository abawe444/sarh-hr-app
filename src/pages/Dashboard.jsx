import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, CheckSquare, Calendar, DollarSign, TrendingUp, AlertCircle, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';

export default function Dashboard() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    } catch (error) {
      console.error('Error loading user:', error);
    }
  };

  const isAdmin = user?.role === 'admin';

  // جلب حضور اليوم للموظف
  const { data: todayAttendance } = useQuery({
    queryKey: ['myTodayAttendance', user?.employee_id],
    queryFn: async () => {
      if (!user?.employee_id) return null;
      const today = new Date().toISOString().split('T')[0];
      const attendances = await base44.entities.Attendance.filter({
        employee_id: user.employee_id,
        date: today,
      });
      return attendances.length > 0 ? attendances[0] : null;
    },
    enabled: !!user?.employee_id && !isAdmin,
  });

  const { data: employees = [] } = useQuery({
    queryKey: ['employees'],
    queryFn: () => base44.entities.Employee.list(),
    enabled: isAdmin,
  });

  const { data: tasks = [] } = useQuery({
    queryKey: ['tasks'],
    queryFn: () => base44.entities.Task.list(),
  });

  const { data: leaveRequests = [] } = useQuery({
    queryKey: ['leaveRequests'],
    queryFn: () => base44.entities.LeaveRequest.list(),
  });

  const { data: salaries = [] } = useQuery({
    queryKey: ['salaries'],
    queryFn: () => base44.entities.SalaryRecord.list(),
    enabled: isAdmin,
  });

  // البحث عن بيانات الموظف للمستخدم الحالي
  const currentEmployee = user?.email ? employees.find(e => e.email === user.email) : null;
  const employeeId = currentEmployee?.employee_id || user?.employee_id;

  const myTasks = employeeId ? tasks.filter(t => t.assigned_to === employeeId) : [];
  const myLeaveRequests = employeeId ? leaveRequests.filter(lr => lr.employee_id === employeeId) : [];

  const stats = isAdmin ? [
    {
      title: 'إجمالي الموظفين',
      value: employees.length,
      icon: Users,
      color: 'bg-blue-500',
      link: 'Employees',
    },
    {
      title: 'المهام النشطة',
      value: tasks.filter(t => t.status !== 'مكتملة' && t.status !== 'ملغاة').length,
      icon: CheckSquare,
      color: 'bg-green-500',
      link: 'Tasks',
    },
    {
      title: 'طلبات الإجازة',
      value: leaveRequests.filter(lr => lr.status === 'قيد المراجعة').length,
      icon: Calendar,
      color: 'bg-orange-500',
      link: 'LeaveRequests',
    },
    {
      title: 'سجلات الرواتب',
      value: salaries.length,
      icon: DollarSign,
      color: 'bg-purple-500',
      link: 'Salaries',
    },
  ] : [
    {
      title: 'مهامي',
      value: myTasks.length,
      icon: CheckSquare,
      color: 'bg-green-500',
      link: 'Tasks',
    },
    {
      title: 'المهام النشطة',
      value: myTasks.filter(t => t.status === 'قيد التنفيذ').length,
      icon: TrendingUp,
      color: 'bg-blue-500',
      link: 'Tasks',
    },
    {
      title: 'طلبات إجازتي',
      value: myLeaveRequests.length,
      icon: Calendar,
      color: 'bg-orange-500',
      link: 'LeaveRequests',
    },
    {
      title: 'المهام المعلقة',
      value: myTasks.filter(t => t.status === 'قيد الانتظار').length,
      icon: AlertCircle,
      color: 'bg-red-500',
      link: 'Tasks',
    },
  ];

  const recentTasks = isAdmin 
    ? tasks.slice(0, 5) 
    : myTasks.slice(0, 5);

  const pendingLeaves = isAdmin
    ? leaveRequests.filter(lr => lr.status === 'قيد المراجعة').slice(0, 5)
    : myLeaveRequests.slice(0, 5);

  // التحقق من وجود بيانات موظف للمستخدم غير المسؤول
  if (!isAdmin && !currentEmployee) {
    return (
      <div className="space-y-8" dir="rtl">
        <Card className="shadow-lg border-0">
          <CardContent className="p-12 text-center">
            <AlertCircle className="w-16 h-16 text-orange-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-3">مرحباً بك!</h2>
            <p className="text-gray-600 mb-6">
              حسابك غير مرتبط ببيانات موظف بعد. يرجى الانتظار حتى تتم الموافقة على طلب انضمامك من قبل الإدارة.
            </p>
            <p className="text-sm text-gray-500">
              إذا كنت قد قدمت طلب انضمام، سيتم إعلامك عبر البريد الإلكتروني عند الموافقة.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8" dir="rtl">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-orange-500 via-orange-600 to-orange-700 dark:from-orange-700 dark:via-orange-800 dark:to-orange-900 rounded-2xl p-8 text-white shadow-2xl animate-fadeInUp hover-lift">
        <h1 className="text-3xl font-bold mb-2">مرحباً، {user?.full_name}</h1>
        <p className="text-orange-100 dark:text-orange-200 font-medium">
          {isAdmin ? 'لوحة تحكم المشرف' : 'لوحة التحكم الخاصة بك'}
        </p>
        {!isAdmin && todayAttendance && (
          <div className="mt-4 flex items-center gap-4">
            <div className="flex items-center gap-2">
              <CheckSquare className="w-5 h-5" />
              <span className="text-sm">حضور: {todayAttendance.check_in_time || '--:--'}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5" />
              <span className="text-sm">انصراف: {todayAttendance.check_out_time || '--:--'}</span>
            </div>
            <div className={`px-3 py-1 rounded-full text-sm font-medium ${
              todayAttendance.status === 'في الموعد' ? 'bg-green-500/20 text-green-100' :
              todayAttendance.status === 'متأخر' ? 'bg-yellow-500/20 text-yellow-100' :
              'bg-red-500/20 text-red-100'
            }`}>
              {todayAttendance.status}
            </div>
          </div>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Link key={index} to={createPageUrl(stat.link)}>
              <Card className="hover-lift cursor-pointer border-0 bg-gradient-to-br from-white to-orange-50 dark:from-gray-800 dark:to-gray-900 shadow-lg animate-scaleIn" style={{ animationDelay: `${index * 0.1}s` }}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-1 font-medium">{stat.title}</p>
                      <p className="text-3xl font-bold bg-gradient-to-r from-orange-600 to-orange-800 dark:from-orange-400 dark:to-orange-600 bg-clip-text text-transparent">{stat.value}</p>
                    </div>
                    <div className={`${stat.color} p-4 rounded-xl shadow-lg`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Tasks */}
        <Card className="shadow-lg border-0 hover-lift bg-gradient-to-br from-white to-orange-50/30 dark:from-gray-800 dark:to-gray-900">
          <CardHeader className="border-b dark:border-gray-700 bg-gradient-to-r from-orange-50 to-amber-50 dark:from-gray-800 dark:to-gray-900">
            <CardTitle className="flex items-center gap-2">
              <CheckSquare className="w-5 h-5 text-orange-600 dark:text-orange-400" />
              <span className="font-bold text-gray-900 dark:text-gray-100">{isAdmin ? 'أحدث المهام' : 'مهامي الأخيرة'}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {recentTasks.length > 0 ? (
              <div className="space-y-4">
                {recentTasks.map((task) => (
                  <div key={task.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                    <div className={`w-2 h-2 rounded-full mt-2 ${
                      task.status === 'مكتملة' ? 'bg-green-500' :
                      task.status === 'قيد التنفيذ' ? 'bg-blue-500' :
                      task.status === 'ملغاة' ? 'bg-red-500' : 'bg-gray-400'
                    }`} />
                    <div className="flex-1">
                      <p className="font-medium text-gray-900 dark:text-gray-100">{task.title}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{task.assigned_to_name}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          task.priority === 'عالية' ? 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300' :
                          task.priority === 'متوسطة' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300' :
                          'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
                        }`}>
                          {task.priority}
                        </span>
                        <span className="text-xs text-gray-500">{task.status}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-gray-500 dark:text-gray-400 py-8">لا توجد مهام بعد</p>
            )}
          </CardContent>
        </Card>

        {/* Pending Leave Requests */}
        <Card className="shadow-lg border-0 hover-lift bg-gradient-to-br from-white to-orange-50/30 dark:from-gray-800 dark:to-gray-900">
          <CardHeader className="border-b dark:border-gray-700 bg-gradient-to-r from-orange-50 to-amber-50 dark:from-gray-800 dark:to-gray-900">
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-orange-600 dark:text-orange-400" />
              <span className="font-bold text-gray-900 dark:text-gray-100">{isAdmin ? 'طلبات الإجازة المعلقة' : 'طلبات إجازتي'}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {pendingLeaves.length > 0 ? (
              <div className="space-y-4">
                {pendingLeaves.map((leave) => (
                  <div key={leave.id} className="p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="font-medium text-gray-900 dark:text-gray-100">{leave.employee_name}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{leave.leave_type}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                          {new Date(leave.start_date).toLocaleDateString('ar-SA')} - {new Date(leave.end_date).toLocaleDateString('ar-SA')}
                        </p>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        leave.status === 'موافق عليها' ? 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300' :
                        leave.status === 'مرفوضة' ? 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300' :
                        'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300'
                      }`}>
                        {leave.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-gray-500 dark:text-gray-400 py-8">لا توجد طلبات إجازة</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}