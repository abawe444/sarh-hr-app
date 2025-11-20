import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, MapPin, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function AttendanceMap() {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  // جلب سجلات الحضور
  const { data: attendanceRecords = [], isLoading } = useQuery({
    queryKey: ['attendance', selectedDate],
    queryFn: async () => {
      const records = await base44.entities.Attendance.filter({
        date: selectedDate,
      });
      return records;
    },
  });

  // جلب الموظفين
  const { data: employees = [] } = useQuery({
    queryKey: ['employees'],
    queryFn: () => base44.entities.Employee.list(),
  });

  // جلب الشبكات الموثوقة
  const { data: networks = [] } = useQuery({
    queryKey: ['trustedNetworks'],
    queryFn: () => base44.entities.TrustedNetwork.list(),
  });

  // دمج البيانات
  const attendanceWithEmployees = attendanceRecords.map(record => {
    const employee = employees.find(emp => emp.id === record.employee_id);
    return {
      ...record,
      employee,
    };
  });

  // إحصائيات
  const stats = {
    total: attendanceRecords.length,
    present: attendanceRecords.filter(r => r.check_in).length,
    absent: employees.length - attendanceRecords.filter(r => r.check_in).length,
    late: attendanceRecords.filter(r => r.check_in && r.check_in > '09:00').length,
  };

  if (isLoading) {
    return (
      <div className="p-8 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto mb-4"></div>
        <p>جاري تحميل البيانات...</p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6" dir="rtl">
      {/* العنوان */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">خريطة الحضور</h1>
          <p className="text-gray-600 mt-1">عرض مواقع حضور الموظفين</p>
        </div>
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
        />
      </div>

      {/* الإحصائيات */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">
              إجمالي السجلات
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900">{stats.total}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">
              الحاضرون
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">{stats.present}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">
              الغائبون
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-600">{stats.absent}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">
              المتأخرون
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-yellow-600">{stats.late}</div>
          </CardContent>
        </Card>
      </div>

      {/* الشبكات الموثوقة */}
      {networks.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-orange-600" />
              الشبكات الموثوقة
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {networks.map((network) => (
                <div
                  key={network.id}
                  className="p-4 bg-orange-50 rounded-lg border border-orange-200"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-bold text-gray-900">{network.name}</h3>
                    <Badge variant={network.is_active ? 'success' : 'secondary'}>
                      {network.is_active ? 'نشط' : 'غير نشط'}
                    </Badge>
                  </div>
                  <div className="space-y-1 text-sm text-gray-600">
                    <p>📍 الموقع: {network.location?.latitude?.toFixed(4)}, {network.location?.longitude?.toFixed(4)}</p>
                    <p>📏 النطاق: {network.radius} متر</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* سجلات الحضور */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5 text-orange-600" />
            سجلات الحضور ({attendanceWithEmployees.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {attendanceWithEmployees.length === 0 ? (
            <div className="text-center py-12">
              <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">لا توجد سجلات حضور لهذا اليوم</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {attendanceWithEmployees.map((record) => (
                <div
                  key={record.id}
                  className="p-4 bg-white rounded-lg border border-gray-200 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-bold text-gray-900">
                        {record.employee?.name || 'موظف غير معروف'}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {record.employee?.position || '-'}
                      </p>
                    </div>
                    {record.check_in ? (
                      <CheckCircle className="w-6 h-6 text-green-600" />
                    ) : (
                      <XCircle className="w-6 h-6 text-red-600" />
                    )}
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-gray-700">
                      <Clock className="w-4 h-4" />
                      <span>الدخول: {record.check_in || '-'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-700">
                      <Clock className="w-4 h-4" />
                      <span>الخروج: {record.check_out || '-'}</span>
                    </div>
                    {record.location && (
                      <div className="flex items-center gap-2 text-gray-700">
                        <MapPin className="w-4 h-4" />
                        <span className="text-xs">
                          {record.location.latitude?.toFixed(4)}, {record.location.longitude?.toFixed(4)}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="mt-3 pt-3 border-t border-gray-100">
                    <Badge
                      variant={
                        record.status === 'حاضر'
                          ? 'success'
                          : record.status === 'متأخر'
                          ? 'warning'
                          : 'destructive'
                      }
                    >
                      {record.status || 'غير محدد'}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* ملاحظة */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-blue-800">
              <p className="font-medium mb-1">ملاحظة:</p>
              <p>
                لعرض الخريطة التفاعلية، يلزم تثبيت مكتبة الخرائط. حالياً يتم عرض البيانات
                في شكل قوائم وبطاقات.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
