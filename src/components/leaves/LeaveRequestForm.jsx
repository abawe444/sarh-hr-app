import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { X, Save } from 'lucide-react';

export default function LeaveRequestForm({ user, employees, isAdmin, onSubmit, onCancel, isLoading }) {
  const [formData, setFormData] = useState({
    employee_id: user?.employee_id || '',
    employee_name: user?.full_name || '',
    leave_type: 'إجازة سنوية',
    start_date: '',
    end_date: '',
    days_count: 0,
    reason: '',
    status: 'قيد المراجعة',
  });

  const handleChange = (field, value) => {
    setFormData(prev => {
      const updated = { ...prev, [field]: value };
      
      // Calculate days count when dates change
      if ((field === 'start_date' || field === 'end_date') && updated.start_date && updated.end_date) {
        const start = new Date(updated.start_date);
        const end = new Date(updated.end_date);
        const diffTime = Math.abs(end - start);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
        updated.days_count = diffDays;
      }
      
      return updated;
    });
  };

  const handleEmployeeChange = (employeeId) => {
    const employee = employees.find(e => e.employee_id === employeeId);
    setFormData(prev => ({
      ...prev,
      employee_id: employeeId,
      employee_name: employee ? employee.full_name : '',
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" dir="rtl">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader className="border-b">
          <div className="flex items-center justify-between">
            <CardTitle>طلب إجازة جديد</CardTitle>
            <Button variant="ghost" size="icon" onClick={onCancel}>
              <X className="w-5 h-5" />
            </Button>
          </div>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4 pt-6">
            {isAdmin && (
              <div className="space-y-2">
                <Label htmlFor="employee_id">الموظف *</Label>
                <Select value={formData.employee_id} onValueChange={handleEmployeeChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر موظف" />
                  </SelectTrigger>
                  <SelectContent>
                    {employees.map((emp) => (
                      <SelectItem key={emp.id} value={emp.employee_id}>
                        {emp.full_name} ({emp.employee_id})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="leave_type">نوع الإجازة *</Label>
              <Select value={formData.leave_type} onValueChange={(value) => handleChange('leave_type', value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="إجازة سنوية">إجازة سنوية</SelectItem>
                  <SelectItem value="إجازة مرضية">إجازة مرضية</SelectItem>
                  <SelectItem value="إجازة طارئة">إجازة طارئة</SelectItem>
                  <SelectItem value="إجازة بدون راتب">إجازة بدون راتب</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="start_date">تاريخ البداية *</Label>
                <Input
                  id="start_date"
                  type="date"
                  value={formData.start_date}
                  onChange={(e) => handleChange('start_date', e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="end_date">تاريخ النهاية *</Label>
                <Input
                  id="end_date"
                  type="date"
                  value={formData.end_date}
                  onChange={(e) => handleChange('end_date', e.target.value)}
                  required
                />
              </div>
            </div>

            {formData.days_count > 0 && (
              <div className="p-3 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-800">
                  <span className="font-medium">عدد الأيام:</span> {formData.days_count} يوم
                </p>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="reason">سبب الإجازة *</Label>
              <Textarea
                id="reason"
                value={formData.reason}
                onChange={(e) => handleChange('reason', e.target.value)}
                placeholder="أدخل سبب طلب الإجازة"
                rows={4}
                required
              />
            </div>
          </CardContent>
          <CardFooter className="border-t pt-6 flex gap-3">
            <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading} className="flex-1">
              إلغاء
            </Button>
            <Button type="submit" disabled={isLoading} className="flex-1 bg-blue-600 hover:bg-blue-700">
              <Save className="w-4 h-4 ml-2" />
              إرسال الطلب
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}