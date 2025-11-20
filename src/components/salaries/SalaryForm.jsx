import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { X, Save, Plus, Trash2 } from 'lucide-react';

export default function SalaryForm({ salary, employees, onSubmit, onCancel, isLoading }) {
  const [formData, setFormData] = useState({
    employee_id: '',
    employee_name: '',
    month: '',
    basic_salary: '',
    allowances: [],
    deductions: [],
    payment_status: 'قيد المعالجة',
    payment_date: '',
    notes: '',
  });

  useEffect(() => {
    if (salary) {
      setFormData({
        employee_id: salary.employee_id || '',
        employee_name: salary.employee_name || '',
        month: salary.month || '',
        basic_salary: salary.basic_salary || '',
        allowances: salary.allowances || [],
        deductions: salary.deductions || [],
        payment_status: salary.payment_status || 'قيد المعالجة',
        payment_date: salary.payment_date || '',
        notes: salary.notes || '',
      });
    }
  }, [salary]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleEmployeeChange = (employeeId) => {
    const employee = employees.find(e => e.employee_id === employeeId);
    if (employee) {
      setFormData(prev => ({
        ...prev,
        employee_id: employeeId,
        employee_name: employee.full_name,
        basic_salary: employee.salary || '',
      }));
    }
  };

  const addAllowance = () => {
    setFormData(prev => ({
      ...prev,
      allowances: [...prev.allowances, { name: '', amount: 0 }],
    }));
  };

  const removeAllowance = (index) => {
    setFormData(prev => ({
      ...prev,
      allowances: prev.allowances.filter((_, i) => i !== index),
    }));
  };

  const updateAllowance = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      allowances: prev.allowances.map((item, i) => 
        i === index ? { ...item, [field]: field === 'amount' ? parseFloat(value) || 0 : value } : item
      ),
    }));
  };

  const addDeduction = () => {
    setFormData(prev => ({
      ...prev,
      deductions: [...prev.deductions, { name: '', amount: 0 }],
    }));
  };

  const removeDeduction = (index) => {
    setFormData(prev => ({
      ...prev,
      deductions: prev.deductions.filter((_, i) => i !== index),
    }));
  };

  const updateDeduction = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      deductions: prev.deductions.map((item, i) => 
        i === index ? { ...item, [field]: field === 'amount' ? parseFloat(value) || 0 : value } : item
      ),
    }));
  };

  const calculateTotals = () => {
    const totalAllowances = formData.allowances.reduce((sum, a) => sum + (a.amount || 0), 0);
    const totalDeductions = formData.deductions.reduce((sum, d) => sum + (d.amount || 0), 0);
    const netSalary = (parseFloat(formData.basic_salary) || 0) + totalAllowances - totalDeductions;
    return { totalAllowances, totalDeductions, netSalary };
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const { totalAllowances, totalDeductions, netSalary } = calculateTotals();
    onSubmit({
      ...formData,
      basic_salary: parseFloat(formData.basic_salary) || 0,
      total_allowances: totalAllowances,
      total_deductions: totalDeductions,
      net_salary: netSalary,
    });
  };

  const { totalAllowances, totalDeductions, netSalary } = calculateTotals();

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" dir="rtl">
      <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <CardHeader className="border-b">
          <div className="flex items-center justify-between">
            <CardTitle>{salary ? 'تعديل سجل الراتب' : 'إضافة سجل راتب جديد'}</CardTitle>
            <Button variant="ghost" size="icon" onClick={onCancel}>
              <X className="w-5 h-5" />
            </Button>
          </div>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-6 pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="employee_id">الموظف *</Label>
                <Select value={formData.employee_id} onValueChange={handleEmployeeChange} disabled={!!salary}>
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

              <div className="space-y-2">
                <Label htmlFor="month">الشهر *</Label>
                <Input
                  id="month"
                  type="month"
                  value={formData.month}
                  onChange={(e) => handleChange('month', e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="basic_salary">الراتب الأساسي (ريال) *</Label>
                <Input
                  id="basic_salary"
                  type="number"
                  value={formData.basic_salary}
                  onChange={(e) => handleChange('basic_salary', e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="payment_status">حالة الدفع</Label>
                <Select value={formData.payment_status} onValueChange={(value) => handleChange('payment_status', value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="قيد المعالجة">قيد المعالجة</SelectItem>
                    <SelectItem value="مدفوع">مدفوع</SelectItem>
                    <SelectItem value="متأخر">متأخر</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {formData.payment_status === 'مدفوع' && (
                <div className="space-y-2">
                  <Label htmlFor="payment_date">تاريخ الدفع</Label>
                  <Input
                    id="payment_date"
                    type="date"
                    value={formData.payment_date}
                    onChange={(e) => handleChange('payment_date', e.target.value)}
                  />
                </div>
              )}
            </div>

            {/* Allowances */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>البدلات</Label>
                <Button type="button" onClick={addAllowance} size="sm" variant="outline">
                  <Plus className="w-4 h-4 ml-1" />
                  إضافة بدل
                </Button>
              </div>
              {formData.allowances.map((allowance, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    placeholder="اسم البدل"
                    value={allowance.name}
                    onChange={(e) => updateAllowance(index, 'name', e.target.value)}
                    className="flex-1"
                  />
                  <Input
                    type="number"
                    placeholder="المبلغ"
                    value={allowance.amount}
                    onChange={(e) => updateAllowance(index, 'amount', e.target.value)}
                    className="w-32"
                  />
                  <Button type="button" onClick={() => removeAllowance(index)} size="icon" variant="outline">
                    <Trash2 className="w-4 h-4 text-red-600" />
                  </Button>
                </div>
              ))}
            </div>

            {/* Deductions */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>الخصومات</Label>
                <Button type="button" onClick={addDeduction} size="sm" variant="outline">
                  <Plus className="w-4 h-4 ml-1" />
                  إضافة خصم
                </Button>
              </div>
              {formData.deductions.map((deduction, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    placeholder="اسم الخصم"
                    value={deduction.name}
                    onChange={(e) => updateDeduction(index, 'name', e.target.value)}
                    className="flex-1"
                  />
                  <Input
                    type="number"
                    placeholder="المبلغ"
                    value={deduction.amount}
                    onChange={(e) => updateDeduction(index, 'amount', e.target.value)}
                    className="w-32"
                  />
                  <Button type="button" onClick={() => removeDeduction(index)} size="icon" variant="outline">
                    <Trash2 className="w-4 h-4 text-red-600" />
                  </Button>
                </div>
              ))}
            </div>

            {/* Summary */}
            <div className="p-4 bg-blue-50 rounded-lg space-y-2">
              <div className="flex justify-between text-sm">
                <span>الراتب الأساسي:</span>
                <span className="font-medium">{(parseFloat(formData.basic_salary) || 0).toLocaleString()} ريال</span>
              </div>
              <div className="flex justify-between text-sm text-green-700">
                <span>إجمالي البدلات:</span>
                <span className="font-medium">+ {totalAllowances.toLocaleString()} ريال</span>
              </div>
              <div className="flex justify-between text-sm text-red-700">
                <span>إجمالي الخصومات:</span>
                <span className="font-medium">- {totalDeductions.toLocaleString()} ريال</span>
              </div>
              <div className="flex justify-between text-lg font-bold border-t pt-2">
                <span>صافي الراتب:</span>
                <span className="text-blue-700">{netSalary.toLocaleString()} ريال</span>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">ملاحظات</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => handleChange('notes', e.target.value)}
                placeholder="أي ملاحظات إضافية"
                rows={3}
              />
            </div>
          </CardContent>
          <CardFooter className="border-t pt-6 flex gap-3">
            <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading} className="flex-1">
              إلغاء
            </Button>
            <Button type="submit" disabled={isLoading} className="flex-1 bg-blue-600 hover:bg-blue-700">
              <Save className="w-4 h-4 ml-2" />
              {salary ? 'تحديث' : 'حفظ'}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}