import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, CheckSquare, Clock, AlertCircle } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import TaskForm from '../components/tasks/TaskForm';
import { notifyTaskAssigned } from '@/utils/notifications';
import TaskCard from '../components/tasks/TaskCard';
import { Pagination, usePagination } from '@/components/ui/pagination-custom';
import { AdvancedSearch } from '@/components/ui/advanced-search';

export default function Tasks() {
  const [user, setUser] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [statusFilter, setStatusFilter] = useState('الكل');
  const queryClient = useQueryClient();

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

  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ['tasks'],
    queryFn: () => base44.entities.Task.list('-created_at'),
  });

  const { data: employees = [] } = useQuery({
    queryKey: ['employees'],
    queryFn: () => base44.entities.Employee.list(),
    enabled: isAdmin,
  });

  // فلاتر البحث المتقدم
  const searchFilters = [
    {
      key: 'priority',
      label: 'الأولوية',
      type: 'select',
      options: [
        { value: 'all', label: 'جميع الأولويات' },
        { value: 'عالية', label: 'عالية' },
        { value: 'متوسطة', label: 'متوسطة' },
        { value: 'منخفضة', label: 'منخفضة' },
      ]
    },
    {
      key: 'assigned_to',
      label: 'الموظف المعين',
      type: 'select',
      options: [
        { value: 'all', label: 'جميع الموظفين' },
        ...employees.map(emp => ({ value: emp.employee_id, label: emp.full_name }))
      ]
    },
    {
      key: 'due_date',
      label: 'تاريخ الاستحقاق',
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
    mutationFn: async (data) => {
      const created = await base44.entities.Task.create(data);
      // إشعار للموظف إذا كان مُسنَداً
      if (created.assigned_to) {
        await notifyTaskAssigned(created, created.assigned_to);
      }
      return created;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['tasks']);
      setShowForm(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      const updated = await base44.entities.Task.update(id, data);
      // إشعار إذا تغير التعيين أو الحالة
      if (updated.assigned_to) {
        await notifyTaskAssigned(updated, updated.assigned_to);
      }
      return updated;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['tasks']);
      setShowForm(false);
      setEditingTask(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Task.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['tasks']);
    },
  });

  const myTasks = isAdmin ? (tasks || []) : (tasks || []).filter(t => t.assigned_to === user?.employee_id);

  const filteredTasks = (myTasks || []).filter(task => {
    // فلترة الحالة
    const matchesStatus = statusFilter === 'الكل' || task.status === statusFilter;
    
    // فلترة الأولوية
    const matchesPriority = !filters.priority || filters.priority === 'all' || 
      task.priority === filters.priority;
    
    // فلترة الموظف المعين
    const matchesAssigned = !filters.assigned_to || filters.assigned_to === 'all' || 
      task.assigned_to === filters.assigned_to;
    
    // فلترة تاريخ الاستحقاق
    const matchesDueDate = !filters.due_date || 
      new Date(task.due_date) >= new Date(filters.due_date);
    
    return matchesStatus && matchesPriority && matchesAssigned && matchesDueDate;
  });

  // استخدام Pagination بالطريقة الصحيحة
  const pagination = usePagination(filteredTasks, 6);

  // تطبيق Pagination
  const paginatedTasks = pagination.currentItems;

  const statusCounts = {
    'الكل': myTasks.length,
    'قيد الانتظار': myTasks.filter(t => t.status === 'قيد الانتظار').length,
    'قيد التنفيذ': myTasks.filter(t => t.status === 'قيد التنفيذ').length,
    'مكتملة': myTasks.filter(t => t.status === 'مكتملة').length,
  };

  const handleSubmit = (data) => {
    if (editingTask) {
      updateMutation.mutate({ id: editingTask.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (task) => {
    setEditingTask(task);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('هل أنت متأكد من حذف هذه المهمة؟')) {
      deleteMutation.mutate(id);
    }
  };

  const handleStatusChange = (id, newStatus) => {
    const task = tasks.find(t => t.id === id);
    if (task) {
      const updatedData = { ...task, status: newStatus };
      if (newStatus === 'مكتملة') {
        updatedData.completion_date = new Date().toISOString().split('T')[0];
      }
      updateMutation.mutate({ id, data: updatedData });
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingTask(null);
  };

  return (
    <div className="space-y-6" dir="rtl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">إدارة المهام</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            {isAdmin ? 'تتبع وإدارة مهام الموظفين' : 'مهامي الحالية'}
          </p>
        </div>
        {isAdmin && (
          <Button
            onClick={() => setShowForm(true)}
            className="bg-blue-600 hover:bg-blue-700 flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة مهمة جديدة</span>
          </Button>
        )}
      </div>

      {/* Advanced Search */}
      {isAdmin && (
        <Card className="border-0 shadow-md dark:bg-gray-800">
          <CardContent className="p-4">
            <AdvancedSearch 
              filters={searchFilters}
              values={filters}
              onChange={handleFilterChange}
              onReset={resetFilters}
            />
          </CardContent>
        </Card>
      )}
      {/* Task Form Modal */}
      {showForm && (
        <TaskForm
          task={editingTask}
          employees={employees}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          isLoading={createMutation.isLoading || updateMutation.isLoading}
        />
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border-0 shadow-md dark:bg-gray-800">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">إجمالي المهام</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{statusCounts['الكل']}</p>
              </div>
              <CheckSquare className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md dark:bg-gray-800">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">قيد الانتظار</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{statusCounts['قيد الانتظار']}</p>
              </div>
              <Clock className="w-8 h-8 text-gray-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md dark:bg-gray-800">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">قيد التنفيذ</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{statusCounts['قيد التنفيذ']}</p>
              </div>
              <AlertCircle className="w-8 h-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md dark:bg-gray-800">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">مكتملة</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{statusCounts['مكتملة']}</p>
              </div>
              <CheckSquare className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter Tabs */}
      <Card className="border-0 shadow-md dark:bg-gray-800">
        <CardContent className="p-4">
          <Tabs value={statusFilter} onValueChange={setStatusFilter}>
            <TabsList className="w-full grid grid-cols-5 bg-gray-100 dark:bg-gray-700">
              <TabsTrigger value="الكل">الكل</TabsTrigger>
              <TabsTrigger value="قيد الانتظار">قيد الانتظار</TabsTrigger>
              <TabsTrigger value="قيد التنفيذ">قيد التنفيذ</TabsTrigger>
              <TabsTrigger value="مكتملة">مكتملة</TabsTrigger>
              <TabsTrigger value="ملغاة">ملغاة</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardContent>
      </Card>

      {/* Tasks List */}
      {isLoading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-600 dark:text-gray-400 mt-4">جاري تحميل المهام...</p>
        </div>
      ) : filteredTasks.length === 0 ? (
        <Card className="border-0 shadow-md dark:bg-gray-800">
          <CardContent className="p-12 text-center">
            <CheckSquare className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <p className="text-gray-500 dark:text-gray-400">لا توجد مهام في هذه الحالة</p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              عرض {paginatedTasks.length} من أصل {filteredTasks.length} مهمة
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {paginatedTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                isAdmin={isAdmin}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onStatusChange={handleStatusChange}
              />
            ))}
          </div>
          
          {/* Pagination */}
          {filteredTasks.length > 6 && (
            <Pagination 
              currentPage={pagination.currentPage}
              totalPages={pagination.totalPages}
              onPageChange={pagination.goToPage}
              pageSize={6}
              totalItems={filteredTasks.length}
            />
          )}
        </>
      )}
    </div>
  );
}