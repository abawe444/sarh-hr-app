import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Download, FileText, Calendar as CalendarIcon, Users, TrendingUp } from 'lucide-react';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';

export default function Reports() {
  const [user, setUser] = useState(null);
  const [reportType, setReportType] = useState('monthly');
  const [selectedMonth, setSelectedMonth] = useState(new Date());
  const [selectedEmployee, setSelectedEmployee] = useState('all');
  const [selectedDepartment, setSelectedDepartment] = useState('all');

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

  const { data: employees = [] } = useQuery({
    queryKey: ['employees'],
    queryFn: () => base44.entities.Employee.list(),
    enabled: isAdmin,
  });

  const { data: attendances = [] } = useQuery({
    queryKey: ['attendances'],
    queryFn: () => base44.entities.Attendance.list(),
  });

  const { data: leaveRequests = [] } = useQuery({
    queryKey: ['leaveRequests'],
    queryFn: () => base44.entities.LeaveRequest.list(),
  });

  const { data: schedules = [] } = useQuery({
    queryKey: ['schedules'],
    queryFn: () => base44.entities.WorkSchedule.list(),
  });

  const departments = ['الإدارة', 'الصيانة الميكانيكية', 'الصيانة الكهربائية', 'صيانة الهيكل', 'خدمة العملاء', 'المحاسبة'];

  // حساب التقرير الشهري
  const calculateMonthlyReport = () => {
    const monthStart = new Date(selectedMonth.getFullYear(), selectedMonth.getMonth(), 1);
    const monthEnd = new Date(selectedMonth.getFullYear(), selectedMonth.getMonth() + 1, 0);

    const monthAttendances = attendances.filter(a => {
      const date = new Date(a.date);
      return date >= monthStart && date <= monthEnd;
    });

    const employeeReports = employees
      .filter(e => selectedEmployee === 'all' || e.employee_id === selectedEmployee)
      .filter(e => selectedDepartment === 'all' || e.department === selectedDepartment)
      .map(employee => {
        const empAttendances = monthAttendances.filter(a => a.employee_id === employee.employee_id);
        const empLeaves = leaveRequests.filter(lr => 
          lr.employee_id === employee.employee_id &&
          lr.status === 'موافق عليها' &&
          new Date(lr.start_date) >= monthStart &&
          new Date(lr.end_date) <= monthEnd
        );

        const totalDays = empAttendances.length;
        const onTimeDays = empAttendances.filter(a => a.status === 'في الموعد').length;
        const lateDays = empAttendances.filter(a => a.status === 'متأخر').length;
        const absentDays = monthEnd.getDate() - totalDays - empLeaves.reduce((sum, lr) => sum + (lr.days_count || 0), 0);

        // حساب ساعات العمل
        let totalWorkHours = 0;
        empAttendances.forEach(a => {
          if (a.check_in_time && a.check_out_time) {
            const [inH, inM] = a.check_in_time.split(':').map(Number);
            const [outH, outM] = a.check_out_time.split(':').map(Number);
            const hours = (outH * 60 + outM - inH * 60 - inM) / 60;
            totalWorkHours += hours;
          }
        });

        return {
          employee,
          totalDays,
          onTimeDays,
          lateDays,
          absentDays,
          leaveDays: empLeaves.reduce((sum, lr) => sum + (lr.days_count || 0), 0),
          totalWorkHours: totalWorkHours.toFixed(1),
          attendanceRate: totalDays > 0 ? ((onTimeDays / totalDays) * 100).toFixed(1) : 0,
        };
      });

    return employeeReports;
  };

  // حساب تقرير الأقسام
  const calculateDepartmentReport = () => {
    const deptReports = departments.map(dept => {
      const deptEmployees = employees.filter(e => e.department === dept);
      const deptAttendances = attendances.filter(a => 
        deptEmployees.some(e => e.employee_id === a.employee_id)
      );

      const totalExpected = deptEmployees.length * 30; // افتراض 30 يوم عمل
      const totalPresent = deptAttendances.length;
      const attendanceRate = totalExpected > 0 ? ((totalPresent / totalExpected) * 100).toFixed(1) : 0;

      return {
        department: dept,
        totalEmployees: deptEmployees.length,
        totalPresent,
        attendanceRate,
      };
    });

    return deptReports;
  };

  // تصدير CSV
  const exportToCSV = (data, filename) => {
    if (data.length === 0) return;

    const headers = Object.keys(data[0]);
    const csvContent = [
      headers.join(','),
      ...data.map(row => headers.map(header => {
        const value = typeof row[header] === 'object' ? JSON.stringify(row[header]) : row[header];
        return `"${value}"`;
      }).join(','))
    ].join('\n');

    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${filename}_${format(new Date(), 'yyyy-MM-dd')}.csv`;
    link.click();
  };

  const handleExportMonthlyReport = () => {
    const report = calculateMonthlyReport();
    const exportData = report.map(r => ({
      'اسم الموظف': r.employee.full_name,
      'القسم': r.employee.department,
      'أيام الحضور': r.totalDays,
      'في الموعد': r.onTimeDays,
      'متأخر': r.lateDays,
      'غائب': r.absentDays,
      'إجازات': r.leaveDays,
      'ساعات العمل': r.totalWorkHours,
      'نسبة الالتزام': `${r.attendanceRate}%`,
    }));
    exportToCSV(exportData, `تقرير_شهري_${format(selectedMonth, 'yyyy-MM')}`);
  };

  const handleExportDepartmentReport = () => {
    const report = calculateDepartmentReport();
    const exportData = report.map(r => ({
      'القسم': r.department,
      'عدد الموظفين': r.totalEmployees,
      'أيام الحضور': r.totalPresent,
      'نسبة الحضور': `${r.attendanceRate}%`,
    }));
    exportToCSV(exportData, 'تقرير_الأقسام');
  };

  const monthlyReport = calculateMonthlyReport();
  const departmentReport = calculateDepartmentReport();

  if (!isAdmin) {
    return (
      <div className="text-center py-12">
        <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-600">هذه الصفحة متاحة للمسؤولين فقط</p>
      </div>
    );
  }

  return (
    <div className="space-y-6" dir="rtl">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">التقارير والإحصائيات</h1>
        <p className="text-gray-600 mt-1">تقارير شاملة عن الحضور والأداء</p>
      </div>

      {/* Filters */}
      <Card className="border-0 shadow-md">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">نوع التقرير</label>
              <Select value={reportType} onValueChange={setReportType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="monthly">تقرير شهري</SelectItem>
                  <SelectItem value="department">تقرير الأقسام</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {reportType === 'monthly' && (
              <>
                <div className="space-y-2">
                  <label className="text-sm font-medium">الشهر</label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full justify-start">
                        <CalendarIcon className="ml-2 h-4 w-4" />
                        {format(selectedMonth, 'MMMM yyyy', { locale: ar })}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={selectedMonth}
                        onSelect={(date) => date && setSelectedMonth(date)}
                        locale={ar}
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">الموظف</label>
                  <Select value={selectedEmployee} onValueChange={setSelectedEmployee}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">جميع الموظفين</SelectItem>
                      {employees.map(emp => (
                        <SelectItem key={emp.id} value={emp.employee_id}>
                          {emp.full_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">القسم</label>
                  <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">جميع الأقسام</SelectItem>
                      {departments.map(dept => (
                        <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Monthly Report */}
      {reportType === 'monthly' && (
        <Card className="border-0 shadow-md">
          <CardHeader className="border-b flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-600" />
              <span>التقرير الشهري - {format(selectedMonth, 'MMMM yyyy', { locale: ar })}</span>
            </CardTitle>
            <Button onClick={handleExportMonthlyReport} size="sm" className="bg-green-600 hover:bg-green-700">
              <Download className="w-4 h-4 ml-2" />
              تصدير CSV
            </Button>
          </CardHeader>
          <CardContent className="p-6">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-right p-3 text-sm font-semibold">الموظف</th>
                    <th className="text-right p-3 text-sm font-semibold">القسم</th>
                    <th className="text-center p-3 text-sm font-semibold">أيام الحضور</th>
                    <th className="text-center p-3 text-sm font-semibold">في الموعد</th>
                    <th className="text-center p-3 text-sm font-semibold">متأخر</th>
                    <th className="text-center p-3 text-sm font-semibold">غياب</th>
                    <th className="text-center p-3 text-sm font-semibold">إجازات</th>
                    <th className="text-center p-3 text-sm font-semibold">ساعات العمل</th>
                    <th className="text-center p-3 text-sm font-semibold">نسبة الالتزام</th>
                  </tr>
                </thead>
                <tbody>
                  {monthlyReport.map((report, index) => (
                    <tr key={index} className="border-b hover:bg-gray-50">
                      <td className="p-3 text-sm">{report.employee.full_name}</td>
                      <td className="p-3 text-sm">{report.employee.department}</td>
                      <td className="p-3 text-sm text-center font-medium">{report.totalDays}</td>
                      <td className="p-3 text-sm text-center text-green-600">{report.onTimeDays}</td>
                      <td className="p-3 text-sm text-center text-yellow-600">{report.lateDays}</td>
                      <td className="p-3 text-sm text-center text-red-600">{report.absentDays}</td>
                      <td className="p-3 text-sm text-center text-blue-600">{report.leaveDays}</td>
                      <td className="p-3 text-sm text-center font-medium">{report.totalWorkHours}</td>
                      <td className="p-3 text-sm text-center">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          parseFloat(report.attendanceRate) >= 90 ? 'bg-green-100 text-green-700' :
                          parseFloat(report.attendanceRate) >= 70 ? 'bg-yellow-100 text-yellow-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {report.attendanceRate}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Department Report */}
      {reportType === 'department' && (
        <Card className="border-0 shadow-md">
          <CardHeader className="border-b flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-600" />
              <span>تقرير الحضور حسب الأقسام</span>
            </CardTitle>
            <Button onClick={handleExportDepartmentReport} size="sm" className="bg-green-600 hover:bg-green-700">
              <Download className="w-4 h-4 ml-2" />
              تصدير CSV
            </Button>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {departmentReport.map((dept, index) => (
                <Card key={index} className="bg-gradient-to-br from-white to-blue-50">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="font-bold text-lg text-gray-900">{dept.department}</h3>
                        <p className="text-sm text-gray-600">{dept.totalEmployees} موظف</p>
                      </div>
                      <TrendingUp className={`w-8 h-8 ${
                        parseFloat(dept.attendanceRate) >= 80 ? 'text-green-500' : 'text-orange-500'
                      }`} />
                    </div>
                    <div className="space-y-3">
                      <div>
                        <p className="text-sm text-gray-600">إجمالي أيام الحضور</p>
                        <p className="text-2xl font-bold text-gray-900">{dept.totalPresent}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">نسبة الحضور</p>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 bg-gray-200 rounded-full h-2">
                            <div
                              className={`h-2 rounded-full ${
                                parseFloat(dept.attendanceRate) >= 80 ? 'bg-green-500' : 'bg-orange-500'
                              }`}
                              style={{ width: `${dept.attendanceRate}%` }}
                            />
                          </div>
                          <span className="text-lg font-bold text-gray-900">{dept.attendanceRate}%</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}