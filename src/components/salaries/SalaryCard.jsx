import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Edit, Trash2, Calendar, User, DollarSign } from 'lucide-react';

export default function SalaryCard({ salary, onEdit, onDelete }) {
  const getStatusColor = (status) => {
    switch (status) {
      case 'مدفوع':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'قيد المعالجة':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'متأخر':
        return 'bg-red-100 text-red-700 border-red-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const formatMonth = (month) => {
    const [year, monthNum] = month.split('-');
    const months = [
      'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
      'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
    ];
    return `${months[parseInt(monthNum) - 1]} ${year}`;
  };

  return (
    <Card className="border-0 shadow-md hover:shadow-xl transition-all duration-300">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <CardTitle className="text-lg">{salary.employee_name}</CardTitle>
            <p className="text-sm text-gray-500 mt-1">{formatMonth(salary.month)}</p>
          </div>
          <Badge className={`${getStatusColor(salary.payment_status)} border shrink-0`}>
            {salary.payment_status}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="p-4 bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600">صافي الراتب</span>
            <DollarSign className="w-5 h-5 text-blue-600" />
          </div>
          <p className="text-2xl font-bold text-blue-700">{salary.net_salary?.toLocaleString()} ريال</p>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">الراتب الأساسي:</span>
            <span className="font-medium">{salary.basic_salary?.toLocaleString()} ريال</span>
          </div>
          
          {salary.total_allowances > 0 && (
            <div className="flex justify-between text-sm text-green-700">
              <span>إجمالي البدلات:</span>
              <span className="font-medium">+ {salary.total_allowances?.toLocaleString()} ريال</span>
            </div>
          )}
          
          {salary.total_deductions > 0 && (
            <div className="flex justify-between text-sm text-red-700">
              <span>إجمالي الخصومات:</span>
              <span className="font-medium">- {salary.total_deductions?.toLocaleString()} ريال</span>
            </div>
          )}
        </div>

        {salary.allowances && salary.allowances.length > 0 && (
          <div className="pt-3 border-t">
            <p className="text-sm font-medium text-gray-700 mb-2">البدلات:</p>
            <div className="space-y-1">
              {salary.allowances.map((allowance, index) => (
                <div key={index} className="flex justify-between text-xs text-gray-600">
                  <span>{allowance.name}</span>
                  <span>{allowance.amount?.toLocaleString()} ريال</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {salary.deductions && salary.deductions.length > 0 && (
          <div className="pt-3 border-t">
            <p className="text-sm font-medium text-gray-700 mb-2">الخصومات:</p>
            <div className="space-y-1">
              {salary.deductions.map((deduction, index) => (
                <div key={index} className="flex justify-between text-xs text-gray-600">
                  <span>{deduction.name}</span>
                  <span>{deduction.amount?.toLocaleString()} ريال</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {salary.payment_date && (
          <div className="pt-3 border-t">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Calendar className="w-4 h-4" />
              <span>تاريخ الدفع: {new Date(salary.payment_date).toLocaleDateString('ar-SA')}</span>
            </div>
          </div>
        )}

        {salary.notes && (
          <div className="p-3 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-600">{salary.notes}</p>
          </div>
        )}

        <div className="flex gap-2 pt-3">
          <Button
            onClick={() => onEdit(salary)}
            variant="outline"
            size="sm"
            className="flex-1"
          >
            <Edit className="w-4 h-4 ml-1" />
            تعديل
          </Button>
          <Button
            onClick={() => onDelete(salary.id)}
            variant="outline"
            size="sm"
            className="text-red-600 hover:bg-red-50"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}