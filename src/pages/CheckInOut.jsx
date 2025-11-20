import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Wifi, Clock, CheckCircle, XCircle, AlertTriangle, MapPin, LogIn, LogOut } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function CheckInOut() {
  const [user, setUser] = useState(null);
  const [employee, setEmployee] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [nearestLocation, setNearestLocation] = useState(null);
  const [locationError, setLocationError] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const queryClient = useQueryClient();

  const { data: trustedNetworks = [] } = useQuery({
    queryKey: ['trustedNetworks'],
    queryFn: () => base44.entities.TrustedNetwork.filter({ is_active: true }),
  });

  useEffect(() => {
    loadUserData();
    getUserLocation();
    
    // Update time every second
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    // Update location every 60 seconds
    const locationTimer = setInterval(() => {
      getUserLocation();
    }, 60000);

    return () => {
      clearInterval(timer);
      clearInterval(locationTimer);
    };
  }, []);

  // حساب أقرب موقع عندما يتغير موقع المستخدم أو المواقع الموثوقة
  useEffect(() => {
    if (userLocation && trustedNetworks.length > 0) {
      let nearest = null;
      let minDistance = Infinity;

      trustedNetworks.forEach(location => {
        const distance = calculateDistance(
          userLocation.latitude, userLocation.longitude,
          location.latitude, location.longitude
        );

        if (distance < minDistance) {
          minDistance = distance;
          nearest = { ...location, distance };
        }
      });

      setNearestLocation(nearest);
    }
  }, [userLocation, trustedNetworks]);

  const loadUserData = async () => {
    try {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
      
      if (currentUser.employee_id) {
        const employees = await base44.entities.Employee.filter({ employee_id: currentUser.employee_id });
        if (employees.length > 0) {
          setEmployee(employees[0]);
        }
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    // حساب المسافة بالمتر باستخدام صيغة Haversine
    const R = 6371e3; // نصف قطر الأرض بالمتر
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lon2 - lon1) * Math.PI / 180;

    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

    return R * c; // المسافة بالمتر
  };

  const getUserLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('المتصفح لا يدعم تحديد الموقع');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy
        });
        setLocationError(null);
      },
      (error) => {
        let errorMessage = 'فشل الحصول على الموقع';
        switch(error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'تم رفض إذن الوصول للموقع. يرجى السماح للتطبيق بالوصول للموقع من إعدادات المتصفح.';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'معلومات الموقع غير متوفرة';
            break;
          case error.TIMEOUT:
            errorMessage = 'انتهت مهلة طلب الموقع';
            break;
        }
        setLocationError(errorMessage);
        setUserLocation(null);
        setNearestLocation(null);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  };

  const { data: todayAttendance } = useQuery({
    queryKey: ['myTodayAttendance', user?.employee_id],
    queryFn: async () => {
      if (!user?.employee_id) return null;
      const today = new Date().toISOString().split('T')[0];
      const attendances = await base44.entities.Attendance.filter({
        employee_id: user.employee_id,
        date: today,
      });
      return attendances.length > 0 ? attendances[0] : null;
    },
    enabled: !!user?.employee_id,
  });

  const { data: todaySchedule } = useQuery({
    queryKey: ['myTodaySchedule', user?.employee_id],
    queryFn: async () => {
      if (!user?.employee_id) return null;
      const dayOfWeek = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'][new Date().getDay()];
      
      // البحث عن جدول خاص بالموظف
      const specificSchedules = await base44.entities.WorkSchedule.filter({
        employee_id: user.employee_id,
        day_of_week: dayOfWeek,
      });
      
      if (specificSchedules.length > 0) {
        return specificSchedules[0];
      }
      
      // إذا لم يوجد جدول خاص، ابحث عن الجدول العام
      const generalSchedules = await base44.entities.WorkSchedule.filter({
        is_general: true,
        day_of_week: dayOfWeek,
      });
      
      return generalSchedules.length > 0 ? generalSchedules[0] : null;
    },
    enabled: !!user?.employee_id,
  });

  const checkInMutation = useMutation({
    mutationFn: async (data) => {
      if (todayAttendance) {
        return await base44.entities.Attendance.update(todayAttendance.id, data);
      } else {
        return await base44.entities.Attendance.create(data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['myTodayAttendance']);
      queryClient.invalidateQueries(['todayAttendances']);
    },
  });

  // التحقق من وجود الموظف في نطاق موقع موثوق (ضمن 150 متر)
  const isAtTrustedLocation = nearestLocation && nearestLocation.distance <= 150;

  // تسجيل الحضور التلقائي
  useEffect(() => {
    const autoCheckIn = async () => {
      // التحقق من الشروط
      if (!user?.employee_id || !todaySchedule || !isAtTrustedLocation) {
        return;
      }

      // إذا كان يوم عطلة، لا تسجل
      if (!todaySchedule.is_working_day) {
        return;
      }

      // إذا سجل الحضور بالفعل، لا تسجل مرة أخرى
      if (todayAttendance?.check_in_time) {
        return;
      }

      // إذا كان هناك عملية تسجيل جارية، انتظر
      if (checkInMutation.isLoading) {
        return;
      }

      // تسجيل الحضور تلقائياً
      const now = new Date();
      const time = now.toTimeString().split(' ')[0].substring(0, 5);
      const today = now.toISOString().split('T')[0];

      let attendanceStatus = 'في الموعد';

      // حساب الحالة
      const scheduleTime = todaySchedule.start_time;
      const gracePeriod = todaySchedule.grace_period_minutes || 0;
      
      const [scheduleHour, scheduleMin] = scheduleTime.split(':').map(Number);
      const [checkHour, checkMin] = time.split(':').map(Number);
      
      const scheduleMinutes = scheduleHour * 60 + scheduleMin;
      const checkMinutes = checkHour * 60 + checkMin;
      
      if (checkMinutes > scheduleMinutes + gracePeriod) {
        attendanceStatus = 'متأخر';
      }

      const attendanceData = {
        employee_id: user.employee_id,
        employee_name: user.full_name,
        date: today,
        check_in_time: time,
        network_name: nearestLocation.network_name,
        location_name: nearestLocation.location_name,
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
        is_online: true,
        last_seen: now.toISOString(),
        status: attendanceStatus,
      };

      checkInMutation.mutate(attendanceData);
    };

    autoCheckIn();
  }, [isAtTrustedLocation, user, todaySchedule, todayAttendance, nearestLocation, userLocation]);

  const getAttendanceStatus = () => {
    if (!todaySchedule || !todaySchedule.is_working_day) {
      return { status: 'عطلة', color: 'gray' };
    }

    if (!todayAttendance?.check_in_time) {
      return { status: 'لم يسجل حضور', color: 'red' };
    }

    const scheduleTime = todaySchedule.start_time;
    const checkInTime = todayAttendance.check_in_time;
    const gracePeriod = todaySchedule.grace_period_minutes || 0;

    const [scheduleHour, scheduleMin] = scheduleTime.split(':').map(Number);
    const [checkHour, checkMin] = checkInTime.split(':').map(Number);

    const scheduleMinutes = scheduleHour * 60 + scheduleMin;
    const checkMinutes = checkHour * 60 + checkMin;

    if (checkMinutes <= scheduleMinutes + gracePeriod) {
      return { status: 'في الموعد', color: 'green' };
    } else {
      return { status: 'متأخر', color: 'yellow' };
    }
  };

  const handleCheckIn = () => {
    if (!isAtTrustedLocation) {
      alert('يجب أن تكون في أحد مواقع العمل المعتمدة لتسجيل الحضور');
      return;
    }

    const now = new Date();
    const time = now.toTimeString().split(' ')[0].substring(0, 5);
    const today = now.toISOString().split('T')[0];

    let attendanceStatus = 'في الموعد';

    // حساب الحالة
    if (todaySchedule && todaySchedule.is_working_day) {
      const scheduleTime = todaySchedule.start_time;
      const gracePeriod = todaySchedule.grace_period_minutes || 0;
      
      const [scheduleHour, scheduleMin] = scheduleTime.split(':').map(Number);
      const [checkHour, checkMin] = time.split(':').map(Number);
      
      const scheduleMinutes = scheduleHour * 60 + scheduleMin;
      const checkMinutes = checkHour * 60 + checkMin;
      
      if (checkMinutes <= scheduleMinutes + gracePeriod) {
        attendanceStatus = 'في الموعد';
      } else {
        attendanceStatus = 'متأخر';
      }
    }

    const attendanceData = {
      employee_id: user.employee_id,
      employee_name: user.full_name,
      date: today,
      check_in_time: time,
      network_name: nearestLocation.network_name,
      location_name: nearestLocation.location_name,
      latitude: userLocation.latitude,
      longitude: userLocation.longitude,
      is_online: true,
      last_seen: now.toISOString(),
      status: attendanceStatus,
    };

    checkInMutation.mutate(attendanceData);
  };

  const handleCheckOut = () => {
    if (!todayAttendance) {
      alert('لم تسجل حضورك بعد');
      return;
    }

    if (!isAtTrustedLocation) {
      alert('يجب أن تكون في أحد مواقع العمل المعتمدة لتسجيل الانصراف');
      return;
    }

    // التحقق من مرور 4 ساعات على الأقل
    const checkInTime = todayAttendance.check_in_time;
    if (!checkInTime) {
      alert('خطأ في قراءة وقت الحضور');
      return;
    }

    const [checkInHour, checkInMin] = checkInTime.split(':').map(Number);
    const checkInDate = new Date();
    checkInDate.setHours(checkInHour, checkInMin, 0, 0);
    
    const now = new Date();
    const minutesPassed = Math.floor((now - checkInDate) / (1000 * 60));
    const fourHours = 4 * 60; // 240 دقيقة
    
    if (minutesPassed < fourHours) {
      const remainingMinutes = fourHours - minutesPassed;
      const remainingHours = Math.floor(remainingMinutes / 60);
      const remainingMins = remainingMinutes % 60;
      alert(`يجب الانتظار ${remainingHours} ساعة و ${remainingMins} دقيقة قبل تسجيل الانصراف`);
      return;
    }

    const time = now.toTimeString().split(' ')[0].substring(0, 5);

    checkInMutation.mutate({
      ...todayAttendance,
      check_out_time: time,
      last_seen: now.toISOString(),
    });
  };

  const attendanceStatus = getAttendanceStatus();

  return (
    <div className="space-y-6" dir="rtl">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">تسجيل الحضور والانصراف</h1>
        <p className="text-gray-600 mt-1">سجل حضورك وانصرافك من خلال الاتصال بالشبكات الموثوقة</p>
      </div>

      {/* Current Time */}
      <Card className="border-0 shadow-md bg-gradient-to-r from-blue-600 to-blue-800 text-white">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">الوقت الحالي</p>
              <p className="text-4xl font-bold mt-2">
                {currentTime.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </p>
              <p className="text-sm opacity-90 mt-1">
                {currentTime.toLocaleDateString('ar-SA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </div>
            <Clock className="w-16 h-16 opacity-50" />
          </div>
        </CardContent>
      </Card>

      {/* Location Status */}
      <Card className={`border-0 shadow-md ${isAtTrustedLocation ? 'bg-green-50' : locationError ? 'bg-yellow-50' : 'bg-red-50'}`}>
        <CardHeader className="border-b">
          <CardTitle className="flex items-center gap-2">
            <MapPin className={`w-5 h-5 ${isAtTrustedLocation ? 'text-green-600' : locationError ? 'text-yellow-600' : 'text-red-600'}`} />
            <span>حالة الموقع</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          {locationError ? (
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-12 h-12 text-yellow-600 flex-shrink-0" />
                <div>
                  <p className="font-bold text-lg text-yellow-900">تحذير</p>
                  <p className="text-sm text-yellow-800 mt-1">{locationError}</p>
                </div>
              </div>
              <Button
                onClick={getUserLocation}
                variant="outline"
                size="sm"
                className="w-full"
              >
                إعادة المحاولة
              </Button>
            </div>
          ) : userLocation ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className={`font-bold text-lg ${isAtTrustedLocation ? 'text-green-900' : 'text-red-900'}`}>
                    {isAtTrustedLocation ? '✓ موقعك في نطاق العمل' : '✗ موقعك خارج نطاق العمل'}
                  </p>
                  {nearestLocation && (
                    <>
                      <p className={`text-sm mt-1 ${isAtTrustedLocation ? 'text-green-700' : 'text-red-700'}`}>
                        أقرب موقع: {nearestLocation.location_name}
                      </p>
                      <p className="text-xs text-gray-600 mt-1">
                        المسافة: {Math.round(nearestLocation.distance)} متر
                        {nearestLocation.distance <= 150 ? ' ✓' : ' (يجب أن تكون أقل من 150 متر)'}
                      </p>
                      {userLocation.accuracy && (
                        <p className="text-xs text-gray-500 mt-1">
                          دقة الموقع: ±{Math.round(userLocation.accuracy)} متر
                        </p>
                      )}
                    </>
                  )}
                </div>
                {isAtTrustedLocation ? (
                  <CheckCircle className="w-12 h-12 text-green-600" />
                ) : (
                  <XCircle className="w-12 h-12 text-red-600" />
                )}
              </div>

              {!isAtTrustedLocation && nearestLocation && (
                <div className="p-3 bg-red-100 rounded-lg border border-red-200">
                  <p className="text-sm text-red-800">
                    لا يمكنك تسجيل الحضور من هذا الموقع. يجب أن تكون في نطاق 150 متر من أحد مواقع العمل المعتمدة.
                  </p>
                </div>
              )}

              {trustedNetworks.length > 0 && (
                <div className="pt-3 border-t">
                  <p className="text-sm font-medium text-gray-700 mb-2">المواقع المعتمدة:</p>
                  <div className="space-y-2">
                    {trustedNetworks.slice(0, 3).map((location, index) => {
                      const distance = userLocation ? calculateDistance(
                        userLocation.latitude, userLocation.longitude,
                        location.latitude, location.longitude
                      ) : null;
                      const isClose = distance && distance <= 150;
                      return (
                        <div key={index} className={`flex items-center justify-between p-2 rounded ${isClose ? 'bg-green-100' : 'bg-gray-50'}`}>
                          <div className="flex items-center gap-2">
                            <MapPin className={`w-4 h-4 ${isClose ? 'text-green-600' : 'text-gray-500'}`} />
                            <span className="text-sm font-medium">{location.location_name}</span>
                          </div>
                          {distance && (
                            <span className="text-xs text-gray-600">
                              {Math.round(distance)} م {isClose && '✓'}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600">جاري تحديد موقعك...</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Today Schedule */}
      {todaySchedule && (
        <Card className="border-0 shadow-md">
          <CardHeader className="border-b">
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-blue-600" />
              <span>جدول اليوم</span>
              {todaySchedule.is_general && (
                <Badge className="bg-blue-100 text-blue-700 text-xs">جدول عام</Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {todaySchedule.is_working_day ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">بداية الدوام</p>
                    <p className="text-2xl font-bold text-gray-900">{todaySchedule.start_time}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">نهاية الدوام</p>
                    <p className="text-2xl font-bold text-gray-900">{todaySchedule.end_time}</p>
                  </div>
                </div>
                {todaySchedule.break_start && todaySchedule.break_end && (
                  <div className="p-3 bg-amber-50 rounded-lg border border-amber-200">
                    <p className="text-sm text-amber-900 font-medium mb-1">فترة الاستراحة</p>
                    <p className="text-lg font-bold text-amber-700">
                      {todaySchedule.break_start} - {todaySchedule.break_end}
                    </p>
                  </div>
                )}
                <div>
                  <p className="text-sm text-gray-600">فترة السماح</p>
                  <p className="font-medium text-gray-900">{todaySchedule.grace_period_minutes} دقيقة</p>
                </div>
              </div>
            ) : (
              <div className="text-center py-4">
                <Badge className="bg-gray-100 text-gray-700">يوم عطلة</Badge>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Attendance Status */}
      <Card className="border-0 shadow-md">
        <CardHeader className="border-b">
          <CardTitle>حالة الحضور اليوم</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <p className="text-sm text-gray-600">حالة الحضور</p>
              <Badge className={`mt-2 ${
                attendanceStatus.color === 'green' ? 'bg-green-100 text-green-700' :
                attendanceStatus.color === 'yellow' ? 'bg-yellow-100 text-yellow-700' :
                attendanceStatus.color === 'gray' ? 'bg-gray-100 text-gray-700' :
                'bg-red-100 text-red-700'
              }`}>
                {attendanceStatus.status}
              </Badge>
            </div>
            <div>
              <p className="text-sm text-gray-600">وقت الحضور</p>
              <p className="text-xl font-bold text-gray-900 mt-2">
                {todayAttendance?.check_in_time || '--:--'}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">وقت الانصراف</p>
              <p className="text-xl font-bold text-gray-900 mt-2">
                {todayAttendance?.check_out_time || '--:--'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Button
          onClick={handleCheckIn}
          disabled={!isAtTrustedLocation || !!todayAttendance?.check_in_time || checkInMutation.isLoading}
          className="h-20 text-lg bg-green-600 hover:bg-green-700 disabled:bg-gray-300"
        >
          <LogIn className="w-6 h-6 ml-2" />
          {todayAttendance?.check_in_time ? 'تم تسجيل الحضور' : 'تسجيل حضور'}
        </Button>

        <Button
          onClick={handleCheckOut}
          disabled={!todayAttendance?.check_in_time || !!todayAttendance?.check_out_time || checkInMutation.isLoading}
          className="h-20 text-lg bg-orange-600 hover:bg-orange-700 disabled:bg-gray-300"
        >
          <LogOut className="w-6 h-6 ml-2" />
          {todayAttendance?.check_out_time ? 'تم تسجيل الانصراف' : 'تسجيل انصراف'}
        </Button>
      </div>

      {/* Instructions */}
      <Card className="border-0 shadow-md bg-blue-50">
        <CardContent className="p-6">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-6 h-6 text-blue-600 flex-shrink-0" />
            <div>
              <p className="font-medium text-blue-900 mb-2">تعليمات تسجيل الحضور:</p>
              <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
                <li>السماح للمتصفح بالوصول لموقعك الجغرافي</li>
                <li>يجب أن تكون في نطاق 150 متر من أحد مواقع العمل المعتمدة</li>
                <li>سجل حضورك عند وصولك إلى مكان العمل</li>
                <li>سجل انصرافك عند مغادرة مكان العمل</li>
                <li>يتم تحديد موقعك الدقيق باستخدام GPS</li>
                <li>تظهر حالتك (في الموعد/متأخر) بناءً على جدول الدوام</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}