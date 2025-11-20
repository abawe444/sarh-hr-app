import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  MapPin, 
  Plus, 
  Trash2, 
  Edit, 
  Circle,
  Square,
  Hexagon,
  Target,
  Save,
  X,
  Map,
  Clock
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';

export default function WorkLocations() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingLocation, setEditingLocation] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    latitude: '',
    longitude: '',
    radius: 100,
    shape: 'circle',
    color: '#f97316',
    is_active: true,
    working_hours_start: '08:00',
    working_hours_end: '17:00',
    allowed_days: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'],
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // جلب مواقع العمل
  const { data: locations = [], isLoading } = useQuery({
    queryKey: ['workLocations'],
    queryFn: () => base44.entities.TrustedNetwork.list(),
  });

  // إضافة موقع عمل
  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.TrustedNetwork.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['workLocations']);
      toast({
        title: 'تم بنجاح',
        description: 'تم إضافة موقع العمل بنجاح',
      });
      resetForm();
      setIsDialogOpen(false);
    },
    onError: () => {
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'حدث خطأ أثناء إضافة الموقع',
      });
    },
  });

  // تحديث موقع عمل
  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.TrustedNetwork.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['workLocations']);
      toast({
        title: 'تم بنجاح',
        description: 'تم تحديث موقع العمل بنجاح',
      });
      resetForm();
      setIsDialogOpen(false);
    },
    onError: () => {
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'حدث خطأ أثناء تحديث الموقع',
      });
    },
  });

  // حذف موقع عمل
  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.TrustedNetwork.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['workLocations']);
      toast({
        title: 'تم الحذف',
        description: 'تم حذف موقع العمل بنجاح',
      });
    },
    onError: () => {
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: 'حدث خطأ أثناء حذف الموقع',
      });
    },
  });

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      latitude: '',
      longitude: '',
      radius: 100,
      shape: 'circle',
      color: '#f97316',
      is_active: true,
      working_hours_start: '08:00',
      working_hours_end: '17:00',
      allowed_days: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'],
    });
    setEditingLocation(null);
  };

  const handleEdit = (location) => {
    setEditingLocation(location);
    setFormData({
      name: location.name || '',
      description: location.description || '',
      latitude: location.location?.latitude || '',
      longitude: location.location?.longitude || '',
      radius: location.radius || 100,
      shape: location.shape || 'circle',
      color: location.color || '#f97316',
      is_active: location.is_active !== false,
      working_hours_start: location.working_hours_start || '08:00',
      working_hours_end: location.working_hours_end || '17:00',
      allowed_days: location.allowed_days || ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'],
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const data = {
      name: formData.name,
      description: formData.description,
      location: {
        latitude: parseFloat(formData.latitude),
        longitude: parseFloat(formData.longitude),
      },
      radius: parseInt(formData.radius),
      shape: formData.shape,
      color: formData.color,
      is_active: formData.is_active,
      working_hours_start: formData.working_hours_start,
      working_hours_end: formData.working_hours_end,
      allowed_days: formData.allowed_days,
    };

    if (editingLocation) {
      updateMutation.mutate({ id: editingLocation.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleGetCurrentLocation = () => {
    if (navigator.geolocation) {
      toast({
        title: 'جاري تحديد الموقع...',
        description: 'يرجى السماح بالوصول للموقع',
      });
      
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormData({
            ...formData,
            latitude: position.coords.latitude.toFixed(6),
            longitude: position.coords.longitude.toFixed(6),
          });
          toast({
            title: 'تم تحديد الموقع',
            description: 'تم الحصول على موقعك الحالي بنجاح',
          });
        },
        (error) => {
          toast({
            variant: 'destructive',
            title: 'خطأ',
            description: 'لم نتمكن من الوصول لموقعك. يرجى إدخاله يدوياً',
          });
        }
      );
    } else {
      toast({
        variant: 'destructive',
        title: 'غير مدعوم',
        description: 'متصفحك لا يدعم خدمات تحديد الموقع',
      });
    }
  };

  const shapeIcons = {
    circle: Circle,
    square: Square,
    hexagon: Hexagon,
  };

  const shapeNames = {
    circle: 'دائري',
    square: 'مربع',
    hexagon: 'سداسي',
  };

  if (isLoading) {
    return (
      <div className="p-8 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto mb-4"></div>
        <p>جاري تحميل مواقع العمل...</p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6" dir="rtl">
      {/* العنوان */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <MapPin className="w-8 h-8 text-orange-600" />
            مواقع العمل
          </h1>
          <p className="text-gray-600 mt-1">إدارة وتحديد مواقع العمل المعتمدة للحضور</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button 
              onClick={resetForm}
              className="bg-orange-600 hover:bg-orange-700"
            >
              <Plus className="w-4 h-4 ml-2" />
              إضافة موقع عمل
            </Button>
          </DialogTrigger>
          
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" dir="rtl">
            <DialogHeader>
              <DialogTitle>
                {editingLocation ? 'تعديل موقع العمل' : 'إضافة موقع عمل جديد'}
              </DialogTitle>
            </DialogHeader>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* المعلومات الأساسية */}
              <div className="space-y-4">
                <h3 className="font-bold text-gray-900 border-b pb-2">المعلومات الأساسية</h3>
                
                <div>
                  <Label htmlFor="name">اسم الموقع *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="مثال: المقر الرئيسي"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="description">الوصف</Label>
                  <Input
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="وصف مختصر للموقع"
                  />
                </div>
              </div>

              {/* الموقع الجغرافي */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b pb-2">
                  <h3 className="font-bold text-gray-900">الموقع الجغرافي</h3>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleGetCurrentLocation}
                  >
                    <Target className="w-4 h-4 ml-2" />
                    موقعي الحالي
                  </Button>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="latitude">خط العرض (Latitude) *</Label>
                    <Input
                      id="latitude"
                      type="number"
                      step="any"
                      value={formData.latitude}
                      onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
                      placeholder="24.7136"
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="longitude">خط الطول (Longitude) *</Label>
                    <Input
                      id="longitude"
                      type="number"
                      step="any"
                      value={formData.longitude}
                      onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
                      placeholder="46.6753"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* شكل المنطقة */}
              <div className="space-y-4">
                <h3 className="font-bold text-gray-900 border-b pb-2">شكل منطقة العمل</h3>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="shape">الشكل</Label>
                    <Select value={formData.shape} onValueChange={(value) => setFormData({ ...formData, shape: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="circle">🔵 دائري</SelectItem>
                        <SelectItem value="square">🟦 مربع</SelectItem>
                        <SelectItem value="hexagon">⬡ سداسي</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="radius">نصف القطر (متر) *</Label>
                    <Input
                      id="radius"
                      type="number"
                      value={formData.radius}
                      onChange={(e) => setFormData({ ...formData, radius: e.target.value })}
                      placeholder="100"
                      min="10"
                      max="1000"
                      required
                    />
                    <p className="text-xs text-gray-500 mt-1">من 10 إلى 1000 متر</p>
                  </div>
                </div>

                <div>
                  <Label htmlFor="color">لون المنطقة</Label>
                  <div className="flex gap-2 items-center">
                    <Input
                      id="color"
                      type="color"
                      value={formData.color}
                      onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                      className="w-20 h-10"
                    />
                    <Input
                      type="text"
                      value={formData.color}
                      onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                      placeholder="#f97316"
                    />
                  </div>
                </div>
              </div>

              {/* ساعات العمل */}
              <div className="space-y-4">
                <h3 className="font-bold text-gray-900 border-b pb-2">ساعات العمل</h3>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="start_time">بداية الدوام</Label>
                    <Input
                      id="start_time"
                      type="time"
                      value={formData.working_hours_start}
                      onChange={(e) => setFormData({ ...formData, working_hours_start: e.target.value })}
                    />
                  </div>

                  <div>
                    <Label htmlFor="end_time">نهاية الدوام</Label>
                    <Input
                      id="end_time"
                      type="time"
                      value={formData.working_hours_end}
                      onChange={(e) => setFormData({ ...formData, working_hours_end: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <Label>أيام العمل</Label>
                  <div className="grid grid-cols-3 gap-2 mt-2">
                    {['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'].map(day => (
                      <label key={day} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.allowed_days.includes(day)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setFormData({ ...formData, allowed_days: [...formData.allowed_days, day] });
                            } else {
                              setFormData({ ...formData, allowed_days: formData.allowed_days.filter(d => d !== day) });
                            }
                          }}
                          className="w-4 h-4"
                        />
                        <span className="text-sm">{day}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              {/* الحالة */}
              <div className="space-y-4">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.is_active}
                    onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                    className="w-5 h-5"
                  />
                  <span className="font-medium">موقع نشط</span>
                </label>
              </div>

              {/* الأزرار */}
              <div className="flex gap-3 justify-end pt-4 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    resetForm();
                    setIsDialogOpen(false);
                  }}
                >
                  <X className="w-4 h-4 ml-2" />
                  إلغاء
                </Button>
                <Button 
                  type="submit" 
                  className="bg-orange-600 hover:bg-orange-700"
                  disabled={createMutation.isPending || updateMutation.isPending}
                >
                  <Save className="w-4 h-4 ml-2" />
                  {editingLocation ? 'تحديث' : 'إضافة'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* قائمة المواقع */}
      {locations.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <div className="text-center">
              <Map className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-gray-900 mb-2">لا توجد مواقع عمل</h3>
              <p className="text-gray-600 mb-6">قم بإضافة موقع عملك الأول</p>
              <Button onClick={() => setIsDialogOpen(true)} className="bg-orange-600 hover:bg-orange-700">
                <Plus className="w-4 h-4 ml-2" />
                إضافة موقع عمل
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {locations.map((location) => {
            const ShapeIcon = shapeIcons[location.shape] || Circle;
            
            return (
              <Card key={location.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div 
                        className="p-3 rounded-lg"
                        style={{ backgroundColor: `${location.color}20`, color: location.color }}
                      >
                        <ShapeIcon className="w-6 h-6" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{location.name}</CardTitle>
                        {location.description && (
                          <p className="text-sm text-gray-600 mt-1">{location.description}</p>
                        )}
                      </div>
                    </div>
                    <Badge variant={location.is_active ? 'success' : 'secondary'}>
                      {location.is_active ? 'نشط' : 'غير نشط'}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* الموقع */}
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-gray-700">
                      <MapPin className="w-4 h-4 text-orange-600" />
                      <span className="font-medium">الموقع:</span>
                      <span className="text-xs">
                        {location.location?.latitude?.toFixed(4)}, {location.location?.longitude?.toFixed(4)}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-2 text-gray-700">
                      <Target className="w-4 h-4 text-orange-600" />
                      <span className="font-medium">النطاق:</span>
                      <span>{location.radius} متر</span>
                    </div>

                    <div className="flex items-center gap-2 text-gray-700">
                      <ShapeIcon className="w-4 h-4 text-orange-600" />
                      <span className="font-medium">الشكل:</span>
                      <span>{shapeNames[location.shape] || 'دائري'}</span>
                    </div>

                    {location.working_hours_start && location.working_hours_end && (
                      <div className="flex items-center gap-2 text-gray-700">
                        <Clock className="w-4 h-4 text-orange-600" />
                        <span className="font-medium">الدوام:</span>
                        <span>{location.working_hours_start} - {location.working_hours_end}</span>
                      </div>
                    )}
                  </div>

                  {/* أيام العمل */}
                  {location.allowed_days && location.allowed_days.length > 0 && (
                    <div>
                      <p className="text-xs font-medium text-gray-600 mb-2">أيام العمل:</p>
                      <div className="flex flex-wrap gap-1">
                        {location.allowed_days.map(day => (
                          <Badge key={day} variant="outline" className="text-xs">
                            {day}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* الأزرار */}
                  <div className="flex gap-2 pt-4 border-t">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(location)}
                      className="flex-1"
                    >
                      <Edit className="w-4 h-4 ml-2" />
                      تعديل
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => {
                        if (confirm('هل أنت متأكد من حذف هذا الموقع؟')) {
                          deleteMutation.mutate(location.id);
                        }
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
