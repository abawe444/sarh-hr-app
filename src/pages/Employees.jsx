import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Search, Edit, Trash2, Phone, Mail, Calendar, Briefcase, AlertTriangle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import EmployeeForm from '../components/employees/EmployeeForm';
import { Pagination, usePagination } from '@/components/ui/pagination-custom';
import { AdvancedSearch } from '@/components/ui/advanced-search';

export default function Employees() {
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const queryClient = useQueryClient();

  const { data: employees = [], isLoading } = useQuery({
    queryKey: ['employees'],
    queryFn: () => base44.entities.Employee.list('-created_at'),
  });

  // فلاتر البحث المتقدم
  const searchFilters = [
    {
      key: 'department',
      label: 'القسم',
      type: 'select',
      options: [
        { value: 'all', label: 'جميع الأقسام' },
        { value: 'مبيعات', label: 'مبيعات' },
        { value: 'تسويق', label: 'تسويق' },
        { value: 'تطوير', label: 'تطوير' },
        { value: 'موارد بشرية', label: 'موارد بشرية' },
      ]
    },
    {
      key: 'status',
      label: 'الحالة',
      type: 'select',
      options: [
        { value: 'all', label: 'جميع الحالات' },
        { value: 'active', label: 'نشط' },
        { value: 'inactive', label: 'غير نشط' },
      ]
    },
    {
      key: 'hire_date',
      label: 'تاريخ التعيين',
      type: 'date'
    }
  ];

  // البحث المتقدم - نستخدم state محلي
  const [filters, setFilters] = useState({});
  
  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };
  
  const resetFilters = () => {
    setFilters({});
  };

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Employee.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['employees']);
      setShowForm(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Employee.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['employees']);
      setShowForm(false);
      setEditingEmployee(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (employee) => {
      const employeeId = employee.employee_id;
      
      // حذف جميع السجلات المرتبطة بالموظف
      await Promise.all([
        // حذف سجلات الحضور
        base44.entities.Attendance.filter({ employee_id: employeeId })
          .then(records => Promise.all(records.map(r => base44.entities.Attendance.delete(r.id))))
          .catch(() => {}),
        
        // حذف طلبات الإجازات
        base44.entities.LeaveRequest.filter({ employee_id: employeeId })
          .then(records => Promise.all(records.map(r => base44.entities.LeaveRequest.delete(r.id))))
          .catch(() => {}),
        
        // حذف المهام المعينة
        base44.entities.Task.filter({ assigned_to: employeeId })
          .then(records => Promise.all(records.map(r => base44.entities.Task.delete(r.id))))
          .catch(() => {}),
        
        // حذف جداول الدوام
        base44.entities.WorkSchedule.filter({ employee_id: employeeId })
          .then(records => Promise.all(records.map(r => base44.entities.WorkSchedule.delete(r.id))))
          .catch(() => {}),
        
        // حذف سجلات الرواتب
        base44.entities.SalaryRecord.filter({ employee_id: employeeId })
          .then(records => Promise.all(records.map(r => base44.entities.SalaryRecord.delete(r.id))))
          .catch(() => {}),
        
        // حذف الإشعارات
        base44.entities.Notification.filter({ employee_id: employeeId })
          .then(records => Promise.all(records.map(r => base44.entities.Notification.delete(r.id))))
          .catch(() => {}),
      ]);
      
      // حذف سجل الموظف نفسه
      await base44.entities.Employee.delete(employee.id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['employees']);
    },
  });

  const filteredEmployees = (employees || []).filter(emp => {
    // فلترة البحث النصي
    const matchesSearch = emp.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.employee_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.phone?.includes(searchTerm) ||
      emp.department?.includes(searchTerm);
    
    // فلترة القسم
    const matchesDepartment = !filters.department || filters.department === 'all' || 
      emp.department === filters.department;
    
    // فلترة الحالة
    const matchesStatus = !filters.status || filters.status === 'all' || 
      emp.status === filters.status;
    
    // فلترة التاريخ
    const matchesHireDate = !filters.hire_date || 
      new Date(emp.hire_date) >= new Date(filters.hire_date);
    
    return matchesSearch && matchesDepartment && matchesStatus && matchesHireDate;
  });

  // استخدام Pagination بالطريقة الصحيحة
  const pagination = usePagination(filteredEmployees, 6);

  // تطبيق Pagination
  const paginatedEmployees = pagination.currentItems;

  const handleSubmit = (data) => {
    if (editingEmployee) {
      updateMutation.mutate({ id: editingEmployee.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (employee) => {
    setEditingEmployee(employee);
    setShowForm(true);
  };

  const handleDelete = async (employee) => {
    const confirmMessage = `⚠️ تحذير: سيتم حذف الموظف وجميع السجلات المرتبطة به:\n\n` +
      `• سجلات الحضور والانصراف\n` +
      `• طلبات الإجازات\n` +
      `• المهام المعينة\n` +
      `• جداول الدوام\n` +
      `• سجلات الرواتب\n` +
      `• الإشعارات\n\n` +
      `هل أنت متأكد من حذف ${employee.full_name} (${employee.employee_id})؟\n\n` +
      `هذا الإجراء لا يمكن التراجع عنه!`;
    
    if (window.confirm(confirmMessage)) {
      deleteMutation.mutate(employee);
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingEmployee(null);
  };

  return (
    <div className="space-y-6" dir="rtl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">إدارة الموظفين</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">إدارة بيانات موظفي الشركة</p>
        </div>
        <Button
          onClick={() => setShowForm(true)}
          className="bg-blue-600 hover:bg-blue-700 flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة موظف جديد</span>
        </Button>
      </div>

      {/* Employee Form Modal */}
      {showForm && (
        <EmployeeForm
          employee={editingEmployee}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          isLoading={createMutation.isLoading || updateMutation.isLoading}
        />
      )}

      {/* Search & Filters */}
      <Card className="border-0 shadow-md dark:bg-gray-800">
        <CardContent className="p-4 space-y-4">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              type="text"
              placeholder="ابحث عن موظف (الاسم، المعرف، الهاتف، القسم...)"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-10 dark:bg-gray-700 dark:text-gray-100"
            />
          </div>
          
          <AdvancedSearch 
            filters={searchFilters}
            values={filters}
            onChange={handleFilterChange}
            onReset={resetFilters}
          />
        </CardContent>
      </Card>

      {/* Results Count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          عرض {paginatedEmployees.length} من أصل {filteredEmployees.length} موظف
        </p>
      </div>

      {/* Employees Grid */}
      {isLoading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-600 dark:text-gray-400 mt-4">جاري تحميل البيانات...</p>
        </div>
      ) : filteredEmployees.length === 0 ? (
        <Card className="border-0 shadow-md dark:bg-gray-800">
          <CardContent className="p-12 text-center">
            <p className="text-gray-500 dark:text-gray-400">لا توجد نتائج</p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {paginatedEmployees.map((employee) => (
              <Card key={employee.id} className="border-0 shadow-md hover:shadow-xl transition-all duration-300 dark:bg-gray-800">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-700 rounded-full flex items-center justify-center text-white font-bold text-lg">
                        {employee.full_name?.charAt(0)}
                      </div>
                      <div>
                        <CardTitle className="text-lg dark:text-gray-100">{employee.full_name}</CardTitle>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{employee.employee_id}</p>
                      </div>
                    </div>
                    <Badge className={`${
                      employee.status === 'نشط' ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300' :
                      employee.status === 'إجازة' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300' :
                      'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
                    }`}>
                      {employee.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <Briefcase className="w-4 h-4" />
                  <span>{employee.position}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <span className="font-medium">{employee.department}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Phone className="w-4 h-4" />
                  <span>{employee.phone}</span>
                </div>
                {employee.email && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Mail className="w-4 h-4" />
                    <span className="truncate">{employee.email}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Calendar className="w-4 h-4" />
                  <span>تاريخ التعيين: {new Date(employee.hire_date).toLocaleDateString('ar-SA')}</span>
                </div>
                {employee.salary && (
                  <div className="pt-2 border-t dark:border-gray-700">
                    <p className="text-sm text-gray-600 dark:text-gray-400">الراتب الأساسي</p>
                    <p className="text-lg font-bold text-blue-600 dark:text-blue-400">{employee.salary.toLocaleString()} ريال</p>
                  </div>
                )}
                <div className="flex gap-2 pt-3">
                  <Button
                    onClick={() => handleEdit(employee)}
                    variant="outline"
                    size="sm"
                    className="flex-1"
                  >
                    <Edit className="w-4 h-4 ml-1" />
                    تعديل
                  </Button>
                  <Button
                    onClick={() => handleDelete(employee)}
                    variant="outline"
                    size="sm"
                    className="text-red-600 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-900/20 dark:hover:text-red-400"
                    disabled={deleteMutation.isLoading}
                  >
                    {deleteMutation.isLoading ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-600" />
                    ) : (
                      <>
                        <AlertTriangle className="w-4 h-4 ml-1" />
                        <Trash2 className="w-4 h-4" />
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
          </div>
          
          {/* Pagination */}
          {filteredEmployees.length > 6 && (
            <Pagination 
              currentPage={pagination.currentPage}
              totalPages={pagination.totalPages}
              onPageChange={pagination.goToPage}
              pageSize={6}
              totalItems={filteredEmployees.length}
            />
          )}
        </>
      )}
    </div>
  );
}