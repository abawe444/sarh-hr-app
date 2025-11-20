import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Wifi, MapPin, Edit, Trash2 } from 'lucide-react';
import NetworkForm from '../components/networks/NetworkForm';
import NetworkMapPicker from '../components/networks/NetworkMapPicker';

export default function TrustedNetworks() {
  const [showForm, setShowForm] = useState(false);
  const [showMapPicker, setShowMapPicker] = useState(false);
  const [editingNetwork, setEditingNetwork] = useState(null);
  const [pendingNetworkData, setPendingNetworkData] = useState(null);
  const queryClient = useQueryClient();

  const { data: networks = [], isLoading } = useQuery({
    queryKey: ['trustedNetworks'],
    queryFn: () => base44.entities.TrustedNetwork.list('-created_date'),
    refetchInterval: 5000, // تحديث تلقائي كل 5 ثوانٍ
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.TrustedNetwork.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['trustedNetworks']);
      setShowForm(false);
      setShowMapPicker(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.TrustedNetwork.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['trustedNetworks']);
      setShowForm(false);
      setEditingNetwork(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.TrustedNetwork.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['trustedNetworks']);
    },
  });

  const handleSubmit = async (data) => {
    try {
      if (editingNetwork?.id) {
        await updateMutation.mutateAsync({ id: editingNetwork.id, data });
      } else {
        await createMutation.mutateAsync(data);
      }
      setEditingNetwork(null);
      setPendingNetworkData(null);
    } catch (error) {
      console.error('Error saving network:', error);
      alert('حدث خطأ أثناء حفظ الشبكة: ' + (error.message || 'خطأ غير معروف'));
    }
  };

  const handleEdit = (network) => {
    setEditingNetwork(network);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('هل أنت متأكد من حذف هذه الشبكة؟')) {
      deleteMutation.mutate(id);
    }
  };

  const handleToggleStatus = (network) => {
    updateMutation.mutate({
      id: network.id,
      data: { ...network, is_active: !network.is_active },
    });
  };

  const handleCancel = () => {
    setShowForm(false);
    setShowMapPicker(false);
    setEditingNetwork(null);
    setPendingNetworkData(null);
  };

  const handleMapPickLocation = () => {
    setShowMapPicker(true);
  };
  
  const handleMapPickFromForm = () => {
    setPendingNetworkData(editingNetwork);
    setShowForm(false);
    setShowMapPicker(true);
  };

  const handleLocationSelected = (location) => {
    setShowMapPicker(false);
    setShowForm(true);
    setEditingNetwork({
      ...(pendingNetworkData || editingNetwork || {}),
      latitude: location.lat,
      longitude: location.lng,
    });
    setPendingNetworkData(null);
  };

  return (
    <div className="space-y-6" dir="rtl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">الشبكات الموثوقة</h1>
          <p className="text-gray-600 mt-1">إدارة شبكات Wi-Fi المسموح بتسجيل الحضور منها</p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={handleMapPickLocation}
            variant="outline"
            className="flex items-center gap-2"
          >
            <MapPin className="w-4 h-4" />
            <span>تحديد على الخريطة</span>
          </Button>
          <Button
            onClick={() => setShowForm(true)}
            className="bg-blue-600 hover:bg-blue-700 flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة شبكة</span>
          </Button>
        </div>
      </div>

      {/* Network Form Modal */}
      {showForm && (
        <NetworkForm
          network={editingNetwork}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          onMapPick={handleMapPickFromForm}
          isLoading={createMutation.isLoading || updateMutation.isLoading}
        />
      )}

      {/* Map Picker Modal */}
      {showMapPicker && (
        <NetworkMapPicker
          networks={networks}
          onLocationSelected={handleLocationSelected}
          onCancel={handleCancel}
        />
      )}

      {/* Networks Grid */}
      {isLoading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-600 mt-4">جاري تحميل الشبكات...</p>
        </div>
      ) : networks.length === 0 ? (
        <Card className="border-0 shadow-md">
          <CardContent className="p-12 text-center">
            <Wifi className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">لا توجد شبكات موثوقة بعد</p>
            <p className="text-sm text-gray-400">أضف شبكات Wi-Fi للسماح بتسجيل الحضور منها</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {networks.map((network) => (
            <Card key={network.id} className="border-0 shadow-md hover:shadow-xl transition-all duration-300">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`p-3 rounded-xl ${
                      network.is_active ? 'bg-green-100' : 'bg-gray-100'
                    }`}>
                      <Wifi className={`w-5 h-5 ${
                        network.is_active ? 'text-green-600' : 'text-gray-400'
                      }`} />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{network.location_name}</CardTitle>
                      <p className="text-sm text-gray-500">{network.network_name}</p>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="p-3 bg-gray-50 rounded-lg space-y-2">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <MapPin className="w-4 h-4" />
                    <span>الموقع: {network.latitude.toFixed(6)}, {network.longitude.toFixed(6)}</span>
                  </div>
                  {network.address && (
                    <p className="text-sm text-gray-600 pr-6">{network.address}</p>
                  )}
                </div>

                <div className="flex items-center justify-between pt-2">
                  <Button
                    onClick={() => handleToggleStatus(network)}
                    size="sm"
                    variant={network.is_active ? 'outline' : 'default'}
                    className={network.is_active ? 'text-orange-600' : 'bg-green-600 hover:bg-green-700'}
                  >
                    {network.is_active ? 'تعطيل' : 'تفعيل'}
                  </Button>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => handleEdit(network)}
                      variant="outline"
                      size="sm"
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      onClick={() => handleDelete(network.id)}
                      variant="outline"
                      size="sm"
                      className="text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}