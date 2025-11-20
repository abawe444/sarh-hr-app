import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Calendar, Clock } from 'lucide-react';
import WorkScheduleForm from '../components/schedules/WorkScheduleForm';
import WorkScheduleCard from '../components/schedules/WorkScheduleCard';
import { notifyScheduleChange } from '@/utils/notifications';

export default function WorkSchedules() {
  const [user, setUser] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState(null);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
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

  const { data: schedules = [], isLoading } = useQuery({
    queryKey: ['schedules'],
    queryFn: () => base44.entities.WorkSchedule.list(),
  });

  const { data: employees = [] } = useQuery({
    queryKey: ['employees'],
    queryFn: () => base44.entities.Employee.list(),
    enabled: isAdmin,
  });

  const createMutation = useMutation({
    mutationFn: async (data) => {
      const created = await base44.entities.WorkSchedule.create(data);
      if (created.employee_id && !created.is_general) {
        await notifyScheduleChange(created, created.employee_id);
      }
      return created;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['schedules']);
      setShowForm(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      const updated = await base44.entities.WorkSchedule.update(id, data);
      if (updated.employee_id && !updated.is_general) {
        await notifyScheduleChange(updated, updated.employee_id);
      }
      return updated;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['schedules']);
      setShowForm(false);
      setEditingSchedule(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.WorkSchedule.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['schedules']);
    },
  });

  // فصل الجداول العامة عن الخاصة
  const generalSchedules = schedules.filter(s => s.is_general);
  const specificSchedules = schedules.filter(s => !s.is_general);

  const mySchedules = isAdmin 
    ? schedules 
    : schedules.filter(s => s.is_general || s.employee_id === user?.employee_id);

  const employeeSchedules = selectedEmployee
    ? schedules.filter(s => s.is_general || s.employee_id === selectedEmployee)
    : mySchedules;

  const handleSubmit = (data) => {
    if (editingSchedule) {
      updateMutation.mutate({ id: editingSchedule.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (schedule) => {
    setEditingSchedule(schedule);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('هل أنت متأكد من حذف هذا الجدول؟')) {
      deleteMutation.mutate(id);
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingSchedule(null);
  };

  const daysOfWeek = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

  return (
    <div className="space-y-6" dir="rtl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">جداول الدوام</h1>
          <p className="text-gray-600 mt-1">إدارة مواعيد العمل الأسبوعية</p>
        </div>
        {isAdmin && (
          <Button
            onClick={() => setShowForm(true)}
            className="bg-blue-600 hover:bg-blue-700 flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة جدول دوام</span>
          </Button>
        )}
      </div>

      {/* Schedule Form Modal */}
      {showForm && (
        <WorkScheduleForm
          schedule={editingSchedule}
          employees={employees}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          isLoading={createMutation.isLoading || updateMutation.isLoading}
        />
      )}

      {/* Stats */}
      {isAdmin && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="border-0 shadow-md bg-gradient-to-br from-blue-50 to-blue-100">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-blue-700">الجداول العامة</p>
                  <p className="text-2xl font-bold text-blue-900">{generalSchedules.length}</p>
                </div>
                <Calendar className="w-8 h-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-md bg-gradient-to-br from-orange-50 to-orange-100">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-orange-700">الجداول الخاصة</p>
                  <p className="text-2xl font-bold text-orange-900">{specificSchedules.length}</p>
                </div>
                <Clock className="w-8 h-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-md bg-gradient-to-br from-green-50 to-green-100">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-green-700">إجمالي الموظفين</p>
                  <p className="text-2xl font-bold text-green-900">{employees.length}</p>
                </div>
                <Calendar className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Employee Filter (Admin Only) */}
      {isAdmin && (
        <Card className="border-0 shadow-md">
          <CardContent className="p-4">
            <div className="flex flex-wrap gap-2">
              <Button
                variant={!selectedEmployee ? 'default' : 'outline'}
                onClick={() => setSelectedEmployee(null)}
                size="sm"
              >
                الكل
              </Button>
              {employees.map((emp) => (
                <Button
                  key={emp.id}
                  variant={selectedEmployee === emp.employee_id ? 'default' : 'outline'}
                  onClick={() => setSelectedEmployee(emp.employee_id)}
                  size="sm"
                >
                  {emp.full_name}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Schedules Grid */}
      {isLoading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-600 mt-4">جاري تحميل الجداول...</p>
        </div>
      ) : employeeSchedules.length === 0 ? (
        <Card className="border-0 shadow-md">
          <CardContent className="p-12 text-center">
            <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">لا توجد جداول دوام</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {/* الجداول العامة */}
          {generalSchedules.length > 0 && (
            <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-50 to-blue-100">
              <CardHeader className="border-b bg-blue-600 text-white">
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  <span>جدول الدوام العام (ينطبق على جميع الموظفين)</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {daysOfWeek.map(day => {
                    const daySchedule = generalSchedules.find(s => s.day_of_week === day);
                    
                    return (
                      <WorkScheduleCard
                        key={day}
                        schedule={daySchedule}
                        day={day}
                        isAdmin={isAdmin}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                        isGeneral={true}
                      />
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          {/* الجداول الخاصة بالموظفين */}
          {[...new Set(specificSchedules.map(s => s.employee_id))].map(empId => {
            const empSchedules = specificSchedules.filter(s => s.employee_id === empId);
            const employee = employees.find(e => e.employee_id === empId);
            
            return (
              <Card key={empId} className="border-0 shadow-md">
                <CardHeader className="border-b bg-gradient-to-r from-orange-50 to-amber-50">
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="w-5 h-5 text-orange-600" />
                    <span>{empSchedules[0]?.employee_name || 'غير معروف'}</span>
                    {employee && (
                      <span className="text-sm font-normal text-gray-500">
                        ({employee.department})
                      </span>
                    )}
                    <span className="text-xs bg-orange-600 text-white px-2 py-1 rounded-full">
                      جدول خاص
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {daysOfWeek.map(day => {
                      const daySchedule = empSchedules.find(s => s.day_of_week === day);
                      
                      return (
                        <WorkScheduleCard
                          key={day}
                          schedule={daySchedule}
                          day={day}
                          isAdmin={isAdmin}
                          onEdit={handleEdit}
                          onDelete={handleDelete}
                        />
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}