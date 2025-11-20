import React, { useState, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { 
  TrendingUp, TrendingDown, Users, Clock, AlertTriangle, 
  CheckCircle, Calendar, Filter, Download 
} from 'lucide-react';
import moment from 'moment';

export default function AttendanceAnalytics() {
  const [dateRange, setDateRange] = useState({
    start: moment().subtract(30, 'days').format('YYYY-MM-DD'),
    end: moment().format('YYYY-MM-DD'),
  });
  const [selectedDepartment, setSelectedDepartment] = useState('all');
  const [viewMode, setViewMode] = useState('daily'); // daily, weekly, monthly

  const { data: attendances = [], isLoading } = useQuery({
    queryKey: ['attendances', dateRange],
    queryFn: async () => {
      const allAttendances = await base44.entities.Attendance.list('-date', 1000);
      return allAttendances.filter(a => {
        const date = a.date;
        return date >= dateRange.start && date <= dateRange.end;
      });
    },
  });

  const { data: employees = [] } = useQuery({
    queryKey: ['employees'],
    queryFn: () => base44.entities.Employee.list(),
  });

  // تصفية البيانات حسب القسم
  const filteredAttendances = useMemo(() => {
    if (selectedDepartment === 'all') return attendances;
    
    const deptEmployees = employees.filter(e => e.department === selectedDepartment);
    const deptEmployeeIds = deptEmployees.map(e => e.employee_id);
    
    return attendances.filter(a => deptEmployeeIds.includes(a.employee_id));
  }, [attendances, selectedDepartment, employees]);

  // إحصائيات عامة
  const stats = useMemo(() => {
    const total = filteredAttendances.length;
    const onTime = filteredAttendances.filter(a => a.status === 'في الموعد').length;
    const late = filteredAttendances.filter(a => a.status === 'متأخر').length;
    const absent = filteredAttendances.filter(a => a.status === 'غائب').length;
    const onLeave = filteredAttendances.filter(a => a.status === 'إجازة').length;

    return {
      total,
      onTime,
      late,
      absent,
      onLeave,
      punctualityRate: total > 0 ? ((onTime / total) * 100).toFixed(1) : 0,
      lateRate: total > 0 ? ((late / total) * 100).toFixed(1) : 0,
    };
  }, [filteredAttendances]);

  // بيانات الاتجاهات اليومية
  const dailyTrends = useMemo(() => {
    const grouped = {};
    
    filteredAttendances.forEach(a => {
      const date = a.date;
      if (!grouped[date]) {
        grouped[date] = { date, onTime: 0, late: 0, absent: 0 };
      }
      if (a.status === 'في الموعد') grouped[date].onTime++;
      else if (a.status === 'متأخر') grouped[date].late++;
      else if (a.status === 'غائب') grouped[date].absent++;
    });

    return Object.values(grouped).sort((a, b) => a.date.localeCompare(b.date));
  }, [filteredAttendances]);

  // بيانات التوزيع حسب القسم
  const departmentStats = useMemo(() => {
    const depts = [...new Set(employees.map(e => e.department))];
    
    return depts.map(dept => {
      const deptEmployees = employees.filter(e => e.department === dept);
      const deptEmployeeIds = deptEmployees.map(e => e.employee_id);
      const deptAttendances = filteredAttendances.filter(a => deptEmployeeIds.includes(a.employee_id));
      
      const late = deptAttendances.filter(a => a.status === 'متأخر').length;
      const total = deptAttendances.length;
      
      return {
        name: dept,
        total: total,
        late: late,
        lateRate: total > 0 ? ((late / total) * 100).toFixed(1) : 0,
      };
    });
  }, [employees, filteredAttendances]);

  // أكثر الموظفين التزاماً
  const topPerformers = useMemo(() => {
    const employeeStats = {};
    
    filteredAttendances.forEach(a => {
      if (!employeeStats[a.employee_id]) {
        employeeStats[a.employee_id] = {
          id: a.employee_id,
          name: a.employee_name,
          total: 0,
          onTime: 0,
        };
      }
      employeeStats[a.employee_id].total++;
      if (a.status === 'في الموعد') {
        employeeStats[a.employee_id].onTime++;
      }
    });

    return Object.values(employeeStats)
      .map(e => ({
        ...e,
        rate: e.total > 0 ? ((e.onTime / e.total) * 100).toFixed(1) : 0,
      }))
      .sort((a, b) => parseFloat(b.rate) - parseFloat(a.rate))
      .slice(0, 5);
  }, [filteredAttendances]);

  // الموظفون الأكثر تأخراً
  const mostLate = useMemo(() => {
    const employeeStats = {};
    
    filteredAttendances.forEach(a => {
      if (a.status === 'متأخر') {
        if (!employeeStats[a.employee_id]) {
          employeeStats[a.employee_id] = {
            id: a.employee_id,
            name: a.employee_name,
            lateCount: 0,
          };
        }
        employeeStats[a.employee_id].lateCount++;
      }
    });

    return Object.values(employeeStats)
      .sort((a, b) => b.lateCount - a.lateCount)
      .slice(0, 5);
  }, [filteredAttendances]);

  const COLORS = ['#10b981', '#f59e0b', '#ef4444', '#6b7280'];

  const pieData = [
    { name: 'في الموعد', value: stats.onTime, color: '#10b981' },
    { name: 'متأخر', value: stats.late, color: '#f59e0b' },
    { name: 'غائب', value: stats.absent, color: '#ef4444' },
    { name: 'إجازة', value: stats.onLeave, color: '#6b7280' },
  ];

  if (isLoading) {
    return (
      <div className="text-center py-12" dir="rtl">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto"></div>
        <p className="text-gray-600 mt-4">جاري تحميل البيانات...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6" dir="rtl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">تحليلات الحضور</h1>
          <p className="text-gray-600 mt-1">تقارير وإحصائيات شاملة عن حضور الموظفين</p>
        </div>
        <Button className="bg-orange-600 hover:bg-orange-700">
          <Download className="w-4 h-4 ml-2" />
          تصدير التقرير
        </Button>
      </div>

      {/* Filters */}
      <Card className="border-0 shadow-md">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label>من تاريخ</Label>
              <Input
                type="date"
                value={dateRange.start}
                onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>إلى تاريخ</Label>
              <Input
                type="date"
                value={dateRange.end}
                onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>القسم</Label>
              <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">جميع الأقسام</SelectItem>
                  {[...new Set(employees.map(e => e.department))].map(dept => (
                    <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>طريقة العرض</Label>
              <Select value={viewMode} onValueChange={setViewMode}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">يومي</SelectItem>
                  <SelectItem value="weekly">أسبوعي</SelectItem>
                  <SelectItem value="monthly">شهري</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-0 shadow-md">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">إجمالي السجلات</p>
                <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <Calendar className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">معدل الالتزام</p>
                <p className="text-3xl font-bold text-green-600">{stats.punctualityRate}%</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">معدل التأخير</p>
                <p className="text-3xl font-bold text-yellow-600">{stats.lateRate}%</p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
                <Clock className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">حالات التأخير</p>
                <p className="text-3xl font-bold text-orange-600">{stats.late}</p>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Trends */}
        <Card className="border-0 shadow-md">
          <CardHeader className="border-b">
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-orange-600" />
              اتجاهات الحضور اليومية
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={dailyTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="onTime" stroke="#10b981" name="في الموعد" strokeWidth={2} />
                <Line type="monotone" dataKey="late" stroke="#f59e0b" name="متأخر" strokeWidth={2} />
                <Line type="monotone" dataKey="absent" stroke="#ef4444" name="غائب" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Status Distribution */}
        <Card className="border-0 shadow-md">
          <CardHeader className="border-b">
            <CardTitle>توزيع حالات الحضور</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Department Performance */}
        <Card className="border-0 shadow-md">
          <CardHeader className="border-b">
            <CardTitle>أداء الأقسام (معدل التأخير)</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={departmentStats}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="lateRate" fill="#f59e0b" name="معدل التأخير %" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Top Performers & Most Late */}
        <div className="space-y-6">
          {/* Top Performers */}
          <Card className="border-0 shadow-md">
            <CardHeader className="border-b">
              <CardTitle className="text-lg flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                الموظفون الأكثر التزاماً
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              <div className="space-y-2">
                {topPerformers.map((emp, idx) => (
                  <div key={emp.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center text-green-700 font-bold text-sm">
                        {idx + 1}
                      </div>
                      <div>
                        <p className="font-medium text-sm">{emp.name}</p>
                        <p className="text-xs text-gray-500">{emp.total} يوم</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-green-600 font-bold">{emp.rate}%</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Most Late */}
          <Card className="border-0 shadow-md">
            <CardHeader className="border-b">
              <CardTitle className="text-lg flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-yellow-600" />
                الموظفون الأكثر تأخراً
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              <div className="space-y-2">
                {mostLate.map((emp, idx) => (
                  <div key={emp.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center text-yellow-700 font-bold text-sm">
                        {idx + 1}
                      </div>
                      <p className="font-medium text-sm">{emp.name}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-yellow-600 font-bold">{emp.lateCount} مرة</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}