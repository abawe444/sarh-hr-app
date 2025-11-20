import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Avatar } from '@/components/ui/avatar';
import { User, Phone, Mail, MapPin, Save, CheckCircle } from 'lucide-react';

export default function Profile() {
  const [user, setUser] = useState(null);
  const [employee, setEmployee] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    phone: '',
    address: '',
  });
  const [showSuccess, setShowSuccess] = useState(false);
  const queryClient = useQueryClient();

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
      
      if (currentUser.employee_id) {
        const employees = await base44.entities.Employee.filter({ employee_id: currentUser.employee_id });
        if (employees.length > 0) {
          setEmployee(employees[0]);
          setFormData({
            phone: employees[0].phone || '',
            address: employees[0].address || '',
          });
        }
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const updateMutation = useMutation({
    mutationFn: async (data) => {
      if (employee) {
        await base44.entities.Employee.update(employee.id, data);
      }
      if (user) {
        await base44.auth.updateMe({ phone: data.phone });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['employees']);
      setIsEditing(false);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
      loadUserData();
    },
  });

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    updateMutation.mutate(formData);
  };

  if (!user) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        <p className="text-gray-600 mt-4">جاري التحميل...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6" dir="rtl">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">الملف الشخصي</h1>
        <p className="text-gray-600 mt-1">إدارة معلوماتك الشخصية</p>
      </div>

      {/* Success Message */}
      {showSuccess && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-3">
          <CheckCircle className="w-5 h-5 text-green-600" />
          <p className="text-green-800">تم تحديث البيانات بنجاح</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <Card className="border-0 shadow-md lg:col-span-1">
          <CardContent className="p-6 text-center">
            <div className="flex justify-center mb-4">
              <div className="w-32 h-32 bg-gradient-to-br from-blue-500 to-blue-700 rounded-full flex items-center justify-center text-white text-4xl font-bold">
                {user.full_name?.charAt(0)}
              </div>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">{user.full_name}</h2>
            <p className="text-gray-600 mb-1">{employee?.position}</p>
            <p className="text-sm text-gray-500">{employee?.department}</p>
            <div className="mt-6 pt-6 border-t space-y-3">
              <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
                <Mail className="w-4 h-4" />
                <span>{user.email}</span>
              </div>
              {employee?.phone && (
                <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
                  <Phone className="w-4 h-4" />
                  <span>{employee.phone}</span>
                </div>
              )}
              {employee?.employee_id && (
                <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
                  <User className="w-4 h-4" />
                  <span>معرف: {employee.employee_id}</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Details Card */}
        <Card className="border-0 shadow-md lg:col-span-2">
          <CardHeader className="border-b">
            <div className="flex items-center justify-between">
              <CardTitle>المعلومات الشخصية</CardTitle>
              {!isEditing && (
                <Button
                  onClick={() => setIsEditing(true)}
                  variant="outline"
                  size="sm"
                >
                  تعديل
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="p-6">
            {!isEditing ? (
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600">الاسم الكامل</p>
                  <p className="font-medium text-gray-900">{user.full_name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">البريد الإلكتروني</p>
                  <p className="font-medium text-gray-900">{user.email}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">رقم الهاتف</p>
                  <p className="font-medium text-gray-900">{employee?.phone || 'غير محدد'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">المسمى الوظيفي</p>
                  <p className="font-medium text-gray-900">{employee?.position || 'غير محدد'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">القسم</p>
                  <p className="font-medium text-gray-900">{employee?.department || 'غير محدد'}</p>
                </div>
                {employee?.hire_date && (
                  <div>
                    <p className="text-sm text-gray-600">تاريخ التعيين</p>
                    <p className="font-medium text-gray-900">
                      {new Date(employee.hire_date).toLocaleDateString('ar-SA')}
                    </p>
                  </div>
                )}
                {employee?.national_id && (
                  <div>
                    <p className="text-sm text-gray-600">رقم الهوية</p>
                    <p className="font-medium text-gray-900">{employee.national_id}</p>
                  </div>
                )}
                <div>
                  <p className="text-sm text-gray-600">العنوان</p>
                  <p className="font-medium text-gray-900">{employee?.address || 'غير محدد'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">الدور</p>
                  <p className="font-medium text-gray-900">
                    {user.role === 'admin' ? 'مشرف' : 'موظف'}
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">رقم الهاتف</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => handleChange('phone', e.target.value)}
                    placeholder="05XXXXXXXX"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">العنوان</Label>
                  <Textarea
                    id="address"
                    value={formData.address}
                    onChange={(e) => handleChange('address', e.target.value)}
                    placeholder="العنوان الكامل"
                    rows={3}
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsEditing(false)}
                    className="flex-1"
                  >
                    إلغاء
                  </Button>
                  <Button
                    type="submit"
                    disabled={updateMutation.isLoading}
                    className="flex-1 bg-blue-600 hover:bg-blue-700"
                  >
                    <Save className="w-4 h-4 ml-2" />
                    حفظ التغييرات
                  </Button>
                </div>
              </form>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Statistics Cards */}
      {employee && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="border-0 shadow-md">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">الحالة</p>
                  <p className="text-xl font-bold text-gray-900">{employee.status}</p>
                </div>
                <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                  employee.status === 'نشط' ? 'bg-green-100' :
                  employee.status === 'إجازة' ? 'bg-yellow-100' : 'bg-gray-100'
                }`}>
                  <User className={`w-6 h-6 ${
                    employee.status === 'نشط' ? 'text-green-600' :
                    employee.status === 'إجازة' ? 'text-yellow-600' : 'text-gray-600'
                  }`} />
                </div>
              </div>
            </CardContent>
          </Card>

          {employee.salary && (
            <Card className="border-0 shadow-md">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">الراتب الأساسي</p>
                    <p className="text-xl font-bold text-gray-900">{employee.salary.toLocaleString()} ريال</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <Card className="border-0 shadow-md">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">مدة الخدمة</p>
                  <p className="text-xl font-bold text-gray-900">
                    {employee.hire_date ? 
                      Math.floor((new Date() - new Date(employee.hire_date)) / (1000 * 60 * 60 * 24 * 30)) 
                      : 0} شهر
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}