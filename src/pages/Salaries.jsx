import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, DollarSign, TrendingUp, FileText } from 'lucide-react';
import SalaryForm from '../components/salaries/SalaryForm';
import SalaryCard from '../components/salaries/SalaryCard';

export default function Salaries() {
  const [showForm, setShowForm] = useState(false);
  const [editingSalary, setEditingSalary] = useState(null);
  const queryClient = useQueryClient();

  const { data: salaries = [], isLoading } = useQuery({
    queryKey: ['salaries'],
    queryFn: () => base44.entities.SalaryRecord.list('-month'),
  });

  const { data: employees = [] } = useQuery({
    queryKey: ['employees'],
    queryFn: () => base44.entities.Employee.list(),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.SalaryRecord.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['salaries']);
      setShowForm(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.SalaryRecord.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['salaries']);
      setShowForm(false);
      setEditingSalary(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.SalaryRecord.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['salaries']);
    },
  });

  const totalSalaries = salaries.reduce((sum, s) => sum + (s.net_salary || 0), 0);
  const processedCount = salaries.filter(s => s.payment_status === 'مدفوع').length;
  const pendingCount = salaries.filter(s => s.payment_status === 'قيد المعالجة').length;

  const handleSubmit = (data) => {
    if (editingSalary) {
      updateMutation.mutate({ id: editingSalary.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (salary) => {
    setEditingSalary(salary);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('هل أنت متأكد من حذف هذا السجل؟')) {
      deleteMutation.mutate(id);
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingSalary(null);
  };

  return (
    <div className="space-y-6" dir="rtl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">إدارة الرواتب</h1>
          <p className="text-gray-600 mt-1">سجلات الرواتب والبدلات والخصومات</p>
        </div>
        <Button
          onClick={() => setShowForm(true)}
          className="bg-blue-600 hover:bg-blue-700 flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة سجل راتب</span>
        </Button>
      </div>

      {/* Salary Form Modal */}
      {showForm && (
        <SalaryForm
          salary={editingSalary}
          employees={employees}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          isLoading={createMutation.isLoading || updateMutation.isLoading}
        />
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-0 shadow-md">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">إجمالي الرواتب</p>
                <p className="text-2xl font-bold text-gray-900">{totalSalaries.toLocaleString()} ريال</p>
              </div>
              <DollarSign className="w-10 h-10 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">مدفوعة</p>
                <p className="text-2xl font-bold text-gray-900">{processedCount}</p>
              </div>
              <TrendingUp className="w-10 h-10 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">قيد المعالجة</p>
                <p className="text-2xl font-bold text-gray-900">{pendingCount}</p>
              </div>
              <FileText className="w-10 h-10 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Salaries List */}
      {isLoading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-600 mt-4">جاري تحميل البيانات...</p>
        </div>
      ) : salaries.length === 0 ? (
        <Card className="border-0 shadow-md">
          <CardContent className="p-12 text-center">
            <DollarSign className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">لا توجد سجلات رواتب بعد</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {salaries.map((salary) => (
            <SalaryCard
              key={salary.id}
              salary={salary}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}