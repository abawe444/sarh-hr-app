import React, { useState, useEffect, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, MapPin, Clock, Wifi } from 'lucide-react';

// استيراد Leaflet بشكل ديناميكي لتجنب مشاكل SSR
let MapContainer, TileLayer, Marker, Popup, Circle, useMap, L;

if (typeof window !== 'undefined') {
  const leaflet = await import('leaflet');
  const reactLeaflet = await import('react-leaflet');
  
  L = leaflet.default;
  MapContainer = reactLeaflet.MapContainer;
  TileLayer = reactLeaflet.TileLayer;
  Marker = reactLeaflet.Marker;
  Popup = reactLeaflet.Popup;
  Circle = reactLeaflet.Circle;
  useMap = reactLeaflet.useMap;
  
  // استيراد CSS
  await import('leaflet/dist/leaflet.css');
  
  // Fix for default marker icons in react-leaflet
  if (L.Icon?.Default?.prototype) {
    delete L.Icon.Default.prototype._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
      iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    });
  }
}

// Custom marker icons
const createCustomIcon = (color) => {
  return L.divIcon({
    className: 'custom-marker',
    html: `
      <div style="
        background-color: ${color};
        width: 30px;
        height: 30px;
        border-radius: 50%;
        border: 3px solid white;
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <div style="
          width: 12px;
          height: 12px;
          background-color: white;
          border-radius: 50%;
        "></div>
      </div>
    `,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });
};

const greenIcon = createCustomIcon('#10b981');
const yellowIcon = createCustomIcon('#f59e0b');
const grayIcon = createCustomIcon('#6b7280');

// Custom WiFi Network Icon
const createWifiIcon = (networkName) => {
  return L.divIcon({
    className: 'wifi-network-marker',
    html: `
      <div class="wifi-pulse-container">
        <div class="wifi-pulse-ring"></div>
        <div class="wifi-pulse-ring" style="animation-delay: 0.5s;"></div>
        <div class="wifi-pulse-ring" style="animation-delay: 1s;"></div>
        <div class="wifi-marker-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="white">
            <path d="M1 9l2 2c4.97-4.97 13.03-4.97 18 0l2-2C16.93 2.93 7.08 2.93 1 9zm8 8l3 3 3-3c-1.65-1.66-4.34-1.66-6 0zm-4-4l2 2c2.76-2.76 7.24-2.76 10 0l2-2C15.14 9.14 8.87 9.14 5 13z"/>
          </svg>
        </div>
        <div class="wifi-network-label">${networkName}</div>
      </div>
      <style>
        .wifi-pulse-container {
          position: relative;
          width: 60px;
          height: 60px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .wifi-pulse-ring {
          position: absolute;
          width: 100%;
          height: 100%;
          border: 3px solid #f97316;
          border-radius: 50%;
          opacity: 0;
          animation: wifi-pulse 3s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
        
        @keyframes wifi-pulse {
          0% {
            transform: scale(0.5);
            opacity: 1;
          }
          50% {
            transform: scale(1.5);
            opacity: 0.5;
          }
          100% {
            transform: scale(2);
            opacity: 0;
          }
        }
        
        .wifi-marker-icon {
          width: 48px;
          height: 48px;
          background: linear-gradient(135deg, #f97316 0%, #ea580c 100%);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 12px rgba(249, 115, 22, 0.4);
          z-index: 2;
          animation: wifi-bounce 2s ease-in-out infinite;
        }
        
        @keyframes wifi-bounce {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-10px);
          }
        }
        
        .wifi-network-label {
          position: absolute;
          bottom: -25px;
          left: 50%;
          transform: translateX(-50%);
          background: rgba(249, 115, 22, 0.95);
          color: white;
          padding: 4px 12px;
          border-radius: 12px;
          font-size: 11px;
          font-weight: 600;
          white-space: nowrap;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
          z-index: 3;
        }
      </style>
    `,
    iconSize: [60, 60],
    iconAnchor: [30, 30],
  });
};

// Animated Circle Component for coverage area
const AnimatedCoverageCircle = ({ center, radius, networkName }) => {
  return (
    <>
      {/* Main coverage area */}
      <Circle
        center={center}
        radius={radius}
        pathOptions={{
          color: '#f97316',
          weight: 2,
          fillColor: '#f97316',
          fillOpacity: 0.15,
          dashArray: '10, 5',
        }}
      />
      
      {/* Inner strong signal area */}
      <Circle
        center={center}
        radius={radius * 0.5}
        pathOptions={{
          color: '#ea580c',
          weight: 2,
          fillColor: '#fb923c',
          fillOpacity: 0.25,
        }}
      />
      
      {/* Core hotspot */}
      <Circle
        center={center}
        radius={radius * 0.2}
        pathOptions={{
          color: '#ea580c',
          weight: 3,
          fillColor: '#f97316',
          fillOpacity: 0.4,
        }}
      />
    </>
  );
};

export default function AttendanceMap() {
  const [user, setUser] = useState(null);
  const [currentNetwork, setCurrentNetwork] = useState(null);

  useEffect(() => {
    loadUser();
    detectNetwork();
  }, []);

  const loadUser = async () => {
    try {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    } catch (error) {
      console.error('Error loading user:', error);
    }
  };

  const detectNetwork = async () => {
    // لا يمكن الحصول على SSID الحقيقي من المتصفح لأسباب أمنية
    // سنعرض فقط إذا كان هناك شبكات موثوقة مسجلة
    setCurrentNetwork(null);
  };

  const { data: networks = [] } = useQuery({
    queryKey: ['trustedNetworks'],
    queryFn: () => base44.entities.TrustedNetwork.filter({ is_active: true }),
  });

  const { data: attendances = [], isLoading } = useQuery({
    queryKey: ['todayAttendances'],
    queryFn: async () => {
      const today = new Date().toISOString().split('T')[0];
      return await base44.entities.Attendance.filter({ date: today });
    },
    refetchInterval: 5000, // تحديث كل 5 ثوانٍ
  });

  const { data: employees = [] } = useQuery({
    queryKey: ['employees'],
    queryFn: () => base44.entities.Employee.list(),
  });

  const { data: schedules = [] } = useQuery({
    queryKey: ['schedules'],
    queryFn: () => base44.entities.WorkSchedule.list(),
  });

  const getEmployeeStatus = (attendance, employeeId) => {
    if (!attendance || !attendance.check_in_time) {
      return { status: 'غير متصل', color: 'gray', icon: grayIcon };
    }
    
    // إذا سجل حضور، يبقى حاضراً طوال اليوم بغض النظر عن is_online
    if (attendance.status === 'متأخر') {
      return { status: 'متأخر', color: 'yellow', icon: yellowIcon };
    }
    return { status: 'حاضر', color: 'green', icon: greenIcon };
  };

  const getEmployeeAttendance = (employeeId) => {
    return attendances.find(a => a.employee_id === employeeId);
  };

  // Default center: 24°34'19.5"N 46°36'10.7"E
  const defaultCenter = [24.5720833, 46.6029722];
  const mapCenter = networks.length > 0 ? [networks[0].latitude, networks[0].longitude] : defaultCenter;

  const presentCount = attendances.filter(a => a.check_in_time).length;
  const lateCount = attendances.filter(a => a.status === 'متأخر' && a.check_in_time).length;
  const absentCount = employees.length - presentCount;

  return (
    <div className="space-y-6" dir="rtl">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">خريطة الحضور</h1>
        <p className="text-gray-600 mt-1">تتبع حضور الموظفين في الوقت الفعلي</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-0 shadow-md">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">إجمالي الموظفين</p>
                <p className="text-2xl font-bold text-gray-900">{employees.length}</p>
              </div>
              <Users className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">حاضرون اليوم</p>
                <p className="text-2xl font-bold text-green-600">{presentCount}</p>
              </div>
              <div className="w-4 h-4 bg-green-500 rounded-full animate-pulse"></div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">متأخرون</p>
                <p className="text-2xl font-bold text-yellow-600">{lateCount}</p>
              </div>
              <Clock className="w-8 h-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">غائبون</p>
                <p className="text-2xl font-bold text-gray-600">{absentCount}</p>
              </div>
              <div className="w-4 h-4 bg-gray-400 rounded-full"></div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Active Networks Info */}
      {networks.length > 0 && (
        <Card className="border-0 shadow-md bg-gradient-to-r from-orange-50 to-amber-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Wifi className="w-6 h-6 text-orange-600" />
              <div className="flex-1">
                <p className="text-sm text-orange-900 font-semibold">الشبكات الموثوقة النشطة</p>
                <div className="flex flex-wrap gap-2 mt-1">
                  {networks.map(network => (
                    <span key={network.id} className="text-xs bg-white px-2 py-1 rounded-full text-orange-700 border border-orange-200">
                      {network.network_name}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Map and Employee List */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Map */}
        <Card className="border-0 shadow-md lg:col-span-2">
          <CardHeader className="border-b">
            <CardTitle className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-blue-600" />
              <span>خريطة المواقع</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div style={{ height: '500px', width: '100%' }}>
              <MapContainer
                center={mapCenter}
                zoom={15}
                maxZoom={22}
                style={{ height: '100%', width: '100%' }}
              >
                <TileLayer
                  attribution='&copy; OpenStreetMap'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  maxZoom={22}
                />
                
                {/* Trusted Network Locations with Enhanced Visualization */}
                {networks.map((network) => (
                  <React.Fragment key={network.id}>
                    {/* Multi-layer coverage visualization */}
                    <AnimatedCoverageCircle
                      center={[network.latitude, network.longitude]}
                      radius={150}
                      networkName={network.network_name}
                    />
                    
                    {/* WiFi Network Marker */}
                    <Marker 
                      position={[network.latitude, network.longitude]}
                      icon={createWifiIcon(network.network_name)}
                    >
                      <Popup>
                        <div className="text-right p-2" dir="rtl">
                          <div className="flex items-center gap-2 mb-2">
                            <Wifi className="w-5 h-5 text-orange-600" />
                            <p className="font-bold text-lg text-orange-600">{network.location_name}</p>
                          </div>
                          <div className="space-y-1 text-sm">
                            <p className="text-gray-700">
                              <span className="font-semibold">الشبكة:</span> {network.network_name}
                            </p>
                            {network.address && (
                              <p className="text-gray-600">
                                <span className="font-semibold">العنوان:</span> {network.address}
                              </p>
                            )}
                            <div className="mt-3 pt-2 border-t">
                              <p className="text-xs text-gray-500">نطاق التغطية: ~150 متر</p>
                              <p className="text-xs text-orange-600 font-semibold">● نشط الآن</p>
                            </div>
                          </div>
                        </div>
                      </Popup>
                    </Marker>
                  </React.Fragment>
                ))}

                {/* Employee Locations */}
                {attendances.filter(a => a.latitude && a.longitude).map((attendance) => {
                  const status = getEmployeeStatus(attendance, attendance.employee_id);
                  return (
                    <Marker
                      key={attendance.id}
                      position={[attendance.latitude, attendance.longitude]}
                      icon={status.icon}
                    >
                      <Popup>
                        <div className="text-right" dir="rtl">
                          <p className="font-bold">{attendance.employee_name}</p>
                          <p className={`text-sm font-medium ${
                            status.color === 'green' ? 'text-green-600' :
                            status.color === 'yellow' ? 'text-yellow-600' :
                            'text-gray-600'
                          }`}>
                            {status.status}
                          </p>
                          {attendance.check_in_time && (
                            <p className="text-xs text-gray-600">
                              حضور: {attendance.check_in_time}
                            </p>
                          )}
                          {attendance.location_name && (
                            <p className="text-xs text-gray-500">
                              {attendance.location_name}
                            </p>
                          )}
                        </div>
                      </Popup>
                    </Marker>
                  );
                })}
              </MapContainer>
            </div>
          </CardContent>
        </Card>

        {/* Employee List */}
        <Card className="border-0 shadow-md">
          <CardHeader className="border-b">
            <CardTitle>قائمة الموظفين</CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <div className="space-y-3 max-h-[500px] overflow-y-auto">
              {employees.map((employee) => {
                const attendance = getEmployeeAttendance(employee.employee_id);
                const status = getEmployeeStatus(attendance, employee.employee_id);
                
                return (
                  <div
                    key={employee.id}
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className={`w-3 h-3 rounded-full ${
                      status.color === 'green' ? 'bg-green-500' :
                      status.color === 'yellow' ? 'bg-yellow-500' :
                      'bg-gray-400'
                    } ${status.color === 'green' ? 'animate-pulse' : ''}`}>
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{employee.full_name}</p>
                      <p className="text-xs text-gray-500">{employee.department}</p>
                    </div>
                    <div className="text-right">
                      <p className={`text-xs font-medium ${
                        status.color === 'green' ? 'text-green-600' :
                        status.color === 'yellow' ? 'text-yellow-600' :
                        'text-gray-600'
                      }`}>
                        {status.status}
                      </p>
                      {attendance?.check_in_time && (
                        <p className="text-xs text-gray-500">{attendance.check_in_time}</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Legend */}
      <Card className="border-0 shadow-md">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-6 justify-center">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-green-500 rounded-full"></div>
              <span className="text-sm text-gray-700">حاضر</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-yellow-500 rounded-full"></div>
              <span className="text-sm text-gray-700">متأخر</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-gray-400 rounded-full"></div>
              <span className="text-sm text-gray-700">غائب</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative">
                <div className="w-4 h-4 bg-orange-500 rounded-full animate-pulse"></div>
                <div className="absolute inset-0 w-4 h-4 bg-orange-500 rounded-full opacity-50 animate-ping"></div>
              </div>
              <span className="text-sm text-gray-700">منطقة شبكة موثوقة (150م)</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}