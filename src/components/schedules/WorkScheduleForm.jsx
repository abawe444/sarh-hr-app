import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { X, Save } from 'lucide-react';

export default function WorkScheduleForm({ schedule, employees, onSubmit, onCancel, isLoading }) {
  const [formData, setFormData] = useState({
    employee_id: '',
    employee_name: '',
    day_of_week: 'الأحد',
    start_time: '08:00',
    end_time: '17:00',
    break_start: '',
    break_end: '',
    is_working_day: true,
    grace_period_minutes: 15,
    is_general: false,
  });

  useEffect(() => {
    if (schedule) {
      setFormData({
        employee_id: schedule.employee_id || '',
        employee_name: schedule.employee_name || '',
        day_of_week: schedule.day_of_week || 'الأحد',
        start_time: schedule.start_time || '08:00',
        end_time: schedule.end_time || '17:00',
        break_start: schedule.break_start || '',
        break_end: schedule.break_end || '',
        is_working_day: schedule.is_working_day !== undefined ? schedule.is_working_day : true,
        grace_period_minutes: schedule.grace_period_minutes || 15,
        is_general: schedule.is_general || false,
      });
    }
  }, [schedule]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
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
    const submitData = {
      ...formData,
      grace_period_minutes: parseInt(formData.grace_period_minutes),
    };
    
    // إذا كان جدول عام، احذف employee_id و employee_name
    if (formData.is_general) {
      delete submitData.employee_id;
      delete submitData.employee_name;
    }
    
    onSubmit(submitData);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" dir="rtl">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader className="border-b">
          <div className="flex items-center justify-between">
            <CardTitle>{schedule ? 'تعديل جدول الدوام' : 'إضافة جدول دوام'}</CardTitle>
            <Button variant="ghost" size="icon" onClick={onCancel}>
              <X className="w-5 h-5" />
            </Button>
          </div>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4 pt-6">
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex items-center space-x-2 space-x-reverse">
                <Checkbox
                  id="is_general"
                  checked={formData.is_general}
                  onCheckedChange={(checked) => {
                    handleChange('is_general', checked);
                    if (checked) {
                      handleChange('employee_id', '');
                      handleChange('employee_name', 'جدول عام');
                    } else {
                      handleChange('employee_name', '');
                    }
                  }}
                  disabled={!!schedule}
                />
                <Label htmlFor="is_general" className="cursor-pointer font-semibold text-blue-900">
                  جدول عام لجميع الموظفين
                </Label>
              </div>
              <p className="text-xs text-blue-700 mt-2 mr-6">
                سيُطبق على جميع الموظفين الذين ليس لديهم جدول دوام خاص
              </p>
            </div>

            {!formData.is_general && (
              <div className="space-y-2">
                <Label htmlFor="employee_id">الموظف *</Label>
                <Select value={formData.employee_id} onValueChange={handleEmployeeChange} disabled={!!schedule}>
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
              <Label htmlFor="day_of_week">اليوم *</Label>
              <Select value={formData.day_of_week} onValueChange={(value) => handleChange('day_of_week', value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="الأحد">الأحد</SelectItem>
                  <SelectItem value="الاثنين">الاثنين</SelectItem>
                  <SelectItem value="الثلاثاء">الثلاثاء</SelectItem>
                  <SelectItem value="الأربعاء">الأربعاء</SelectItem>
                  <SelectItem value="الخميس">الخميس</SelectItem>
                  <SelectItem value="الجمعة">الجمعة</SelectItem>
                  <SelectItem value="السبت">السبت</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center space-x-2 space-x-reverse">
              <Checkbox
                id="is_working_day"
                checked={formData.is_working_day}
                onCheckedChange={(checked) => handleChange('is_working_day', checked)}
              />
              <Label htmlFor="is_working_day" className="cursor-pointer">
                يوم عمل
              </Label>
            </div>

            {formData.is_working_day && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="start_time">وقت البداية *</Label>
                    <Input
                      id="start_time"
                      type="time"
                      value={formData.start_time}
                      onChange={(e) => handleChange('start_time', e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="end_time">وقت النهاية *</Label>
                    <Input
                      id="end_time"
                      type="time"
                      value={formData.end_time}
                      onChange={(e) => handleChange('end_time', e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="p-4 bg-amber-50 rounded-lg border border-amber-200">
                  <Label className="text-amber-900 font-semibold mb-3 block">فترة الاستراحة (اختياري)</Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="break_start">بداية الاستراحة</Label>
                      <Input
                        id="break_start"
                        type="time"
                        value={formData.break_start}
                        onChange={(e) => handleChange('break_start', e.target.value)}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="break_end">نهاية الاستراحة</Label>
                      <Input
                        id="break_end"
                        type="time"
                        value={formData.break_end}
                        onChange={(e) => handleChange('break_end', e.target.value)}
                      />
                    </div>
                  </div>
                  <p className="text-xs text-amber-700 mt-2">
                    مثال: من 12:30 ظهراً إلى 15:30 عصراً
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="grace_period_minutes">فترة السماح (بالدقائق)</Label>
                  <Input
                    id="grace_period_minutes"
                    type="number"
                    min="0"
                    max="60"
                    value={formData.grace_period_minutes}
                    onChange={(e) => handleChange('grace_period_minutes', e.target.value)}
                  />
                  <p className="text-xs text-gray-500">
                    عدد الدقائق المسموح بها للتأخير قبل اعتبار الموظف متأخراً
                  </p>
                </div>
              </>
            )}
          </CardContent>
          <CardFooter className="border-t pt-6 flex gap-3">
            <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading} className="flex-1">
              إلغاء
            </Button>
            <Button type="submit" disabled={isLoading} className="flex-1 bg-blue-600 hover:bg-blue-700">
              <Save className="w-4 h-4 ml-2" />
              {schedule ? 'تحديث' : 'حفظ'}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}