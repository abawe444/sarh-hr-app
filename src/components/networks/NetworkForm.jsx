import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { X, Save, Wifi, MapPin } from 'lucide-react';

export default function NetworkForm({ network, onSubmit, onCancel, isLoading, onMapPick }) {
  const [formData, setFormData] = useState({
    network_name: '',
    location_name: '',
    latitude: '',
    longitude: '',
    is_active: true,
    address: '',
  });
  const [currentNetworkSSID, setCurrentNetworkSSID] = useState(null);

  useEffect(() => {
    if (network) {
      setFormData({
        network_name: network.network_name || '',
        location_name: network.location_name || '',
        latitude: network.latitude || '',
        longitude: network.longitude || '',
        is_active: network.is_active !== undefined ? network.is_active : true,
        address: network.address || '',
      });
    }
    
    // محاكاة الحصول على اسم الشبكة الحالية
    // في التطبيق الحقيقي، يمكن استخدام navigator.connection أو API خاص
    detectCurrentNetwork();
  }, [network]);
  
  const detectCurrentNetwork = async () => {
    try {
      // محاولة الحصول على معلومات الاتصال
      if ('connection' in navigator) {
        const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
        if (connection && connection.effectiveType) {
          // إذا كان متصل بـ WiFi
          if (connection.effectiveType === 'wifi' || connection.type === 'wifi') {
            // لا يمكن الحصول على SSID مباشرة من المتصفح لأسباب أمنية
            // نحتاج لطلب إدخال يدوي
            setCurrentNetworkSSID('WiFi متصل - أدخل اسم الشبكة يدوياً');
          }
        }
      }
      
      // محاولة باستخدام Geolocation + Network Info (قد لا يعمل في كل المتصفحات)
      setCurrentNetworkSSID(null);
    } catch (error) {
      console.log('Cannot detect network:', error);
      setCurrentNetworkSSID(null);
    }
  };
  
  const useCurrentNetwork = () => {
    if (currentNetworkSSID) {
      handleChange('network_name', currentNetworkSSID);
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // التحقق من صحة البيانات
    if (!formData.network_name || !formData.location_name) {
      alert('يرجى ملء اسم الشبكة واسم الموقع');
      return;
    }

    if (!formData.latitude || !formData.longitude) {
      alert('يرجى تحديد موقع الشبكة على الخريطة أو إدخال الإحداثيات');
      return;
    }
    
    const lat = parseFloat(formData.latitude);
    const lng = parseFloat(formData.longitude);
    
    if (isNaN(lat) || isNaN(lng)) {
      alert('يرجى إدخال إحداثيات صحيحة');
      return;
    }
    
    const submitData = {
      network_name: formData.network_name.trim(),
      location_name: formData.location_name.trim(),
      latitude: lat,
      longitude: lng,
      is_active: formData.is_active,
    };
    
    if (formData.address && formData.address.trim()) {
      submitData.address = formData.address.trim();
    }
    
    await onSubmit(submitData);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" dir="rtl">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader className="border-b">
          <div className="flex items-center justify-between">
            <CardTitle>{network?.id ? 'تعديل الشبكة' : 'إضافة شبكة موثوقة'}</CardTitle>
            <Button variant="ghost" size="icon" onClick={onCancel}>
              <X className="w-5 h-5" />
            </Button>
          </div>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4 pt-6">
            {/* استخدام الشبكة الحالية */}
            {currentNetworkSSID && (
              <div className="p-4 bg-gradient-to-r from-orange-50 to-amber-50 rounded-lg border border-orange-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center">
                      <Wifi className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900">متصل بالشبكة:</p>
                      <p className="text-orange-700 font-bold">{currentNetworkSSID}</p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    onClick={useCurrentNetwork}
                    size="sm"
                    className="bg-orange-600 hover:bg-orange-700"
                  >
                    استخدام هذه الشبكة
                  </Button>
                </div>
              </div>
            )}
            
            <div className="space-y-2">
              <Label htmlFor="network_name">اسم الشبكة (SSID) *</Label>
              <Input
                id="network_name"
                value={formData.network_name}
                onChange={(e) => handleChange('network_name', e.target.value)}
                placeholder="مثال: Sarh-Main-Office"
                required
              />
              <p className="text-xs text-gray-500">
                اسم شبكة Wi-Fi كما يظهر للموظفين
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="location_name">اسم الموقع *</Label>
              <Input
                id="location_name"
                value={formData.location_name}
                onChange={(e) => handleChange('location_name', e.target.value)}
                placeholder="مثال: المكتب الرئيسي"
                required
              />
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>موقع الراوتر *</Label>
                {onMapPick && (
                  <Button
                    type="button"
                    onClick={onMapPick}
                    variant="outline"
                    size="sm"
                    className="text-orange-600 border-orange-300 hover:bg-orange-50"
                  >
                    <MapPin className="w-4 h-4 ml-1" />
                    حدد على الخريطة
                  </Button>
                )}
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="latitude">خط العرض (Latitude)</Label>
                  <Input
                    id="latitude"
                    type="number"
                    step="any"
                    value={formData.latitude}
                    onChange={(e) => handleChange('latitude', e.target.value)}
                    placeholder="24.7136"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="longitude">خط الطول (Longitude)</Label>
                  <Input
                    id="longitude"
                    type="number"
                    step="any"
                    value={formData.longitude}
                    onChange={(e) => handleChange('longitude', e.target.value)}
                    placeholder="46.6753"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">العنوان</Label>
              <Textarea
                id="address"
                value={formData.address}
                onChange={(e) => handleChange('address', e.target.value)}
                placeholder="العنوان الكامل للموقع"
                rows={3}
              />
            </div>

            <div className="flex items-center space-x-2 space-x-reverse">
              <Checkbox
                id="is_active"
                checked={formData.is_active}
                onCheckedChange={(checked) => handleChange('is_active', checked)}
              />
              <Label htmlFor="is_active" className="cursor-pointer">
                الشبكة نشطة (يمكن تسجيل الحضور منها)
              </Label>
            </div>
          </CardContent>
          <CardFooter className="border-t pt-6 flex gap-3">
            <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading} className="flex-1">
              إلغاء
            </Button>
            <Button type="submit" disabled={isLoading} className="flex-1 bg-blue-600 hover:bg-blue-700">
              <Save className="w-4 h-4 ml-2" />
              {network?.id ? 'تحديث' : 'حفظ'}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}