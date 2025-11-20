import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Calendar, Clock, Check, X } from 'lucide-react';
import { notifyLeaveRequestStatus } from '@/utils/notifications';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import LeaveRequestForm from '../components/leaves/LeaveRequestForm';
import LeaveRequestCard from '../components/leaves/LeaveRequestCard';

export default function LeaveRequests() {
  const [user, setUser] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [statusFilter, setStatusFilter] = useState('الكل');
  const queryClient = useQueryClient();

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    } catch (error) {
      console.error('Error loading user:', error);
    }
  };

  const isAdmin = user?.role === 'admin';

  const { data: leaveRequests = [], isLoading } = useQuery({
    queryKey: ['leaveRequests'],
    queryFn: () => base44.entities.LeaveRequest.list('-created_date'),
  });

  const { data: employees = [] } = useQuery({
    queryKey: ['employees'],
    queryFn: () => base44.entities.Employee.list(),
  });

  const createMutation = useMutation({
    mutationFn: async (data) => {
      const created = await base44.entities.LeaveRequest.create(data);
      // إشعار للموظف بأن الطلب قيد المراجعة
      if (created.employee_id) {
        await notifyLeaveRequestStatus(created);
      }
      return created;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['leaveRequests']);
      setShowForm(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      const updated = await base44.entities.LeaveRequest.update(id, data);
      if (updated.employee_id) {
        await notifyLeaveRequestStatus(updated);
      }
      return updated;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['leaveRequests']);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.LeaveRequest.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['leaveRequests']);
    },
  });

  const myLeaveRequests = isAdmin ? leaveRequests : leaveRequests.filter(lr => lr.employee_id === user?.employee_id);

  const filteredRequests = statusFilter === 'الكل' 
    ? myLeaveRequests 
    : myLeaveRequests.filter(lr => lr.status === statusFilter);

  const statusCounts = {
    'الكل': myLeaveRequests.length,
    'قيد المراجعة': myLeaveRequests.filter(lr => lr.status === 'قيد المراجعة').length,
    'موافق عليها': myLeaveRequests.filter(lr => lr.status === 'موافق عليها').length,
    'مرفوضة': myLeaveRequests.filter(lr => lr.status === 'مرفوضة').length,
  };

  const handleSubmit = (data) => {
    createMutation.mutate(data);
  };

  const handleApprove = (id) => {
    const request = leaveRequests.find(lr => lr.id === id);
    if (request) {
      updateMutation.mutate({
        id,
        data: {
          ...request,
          status: 'موافق عليها',
          reviewed_by: user?.full_name,
          review_notes: 'تمت الموافقة',
        },
      });
    }
  };

  const handleReject = (id, notes) => {
    const request = leaveRequests.find(lr => lr.id === id);
    if (request) {
      updateMutation.mutate({
        id,
        data: {
          ...request,
          status: 'مرفوضة',
          reviewed_by: user?.full_name,
          review_notes: notes || 'تم الرفض',
        },
      });
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('هل أنت متأكد من حذف هذا الطلب؟')) {
      deleteMutation.mutate(id);
    }
  };

  const handleCancel = () => {
    setShowForm(false);
  };

  return (
    <div className="space-y-6" dir="rtl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">طلبات الإجازات</h1>
          <p className="text-gray-600 mt-1">
            {isAdmin ? 'إدارة ومراجعة طلبات الإجازات' : 'طلبات إجازتي'}
          </p>
        </div>
        <Button
          onClick={() => setShowForm(true)}
          className="bg-blue-600 hover:bg-blue-700 flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>طلب إجازة جديد</span>
        </Button>
      </div>

      {/* Leave Request Form Modal */}
      {showForm && (
        <LeaveRequestForm
          user={user}
          employees={employees}
          isAdmin={isAdmin}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          isLoading={createMutation.isLoading}
        />
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border-0 shadow-md">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">إجمالي الطلبات</p>
                <p className="text-2xl font-bold text-gray-900">{statusCounts['الكل']}</p>
              </div>
              <Calendar className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">قيد المراجعة</p>
                <p className="text-2xl font-bold text-gray-900">{statusCounts['قيد المراجعة']}</p>
              </div>
              <Clock className="w-8 h-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">موافق عليها</p>
                <p className="text-2xl font-bold text-gray-900">{statusCounts['موافق عليها']}</p>
              </div>
              <Check className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">مرفوضة</p>
                <p className="text-2xl font-bold text-gray-900">{statusCounts['مرفوضة']}</p>
              </div>
              <X className="w-8 h-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter Tabs */}
      <Card className="border-0 shadow-md">
        <CardContent className="p-4">
          <Tabs value={statusFilter} onValueChange={setStatusFilter}>
            <TabsList className="w-full grid grid-cols-4 bg-gray-100">
              <TabsTrigger value="الكل">الكل</TabsTrigger>
              <TabsTrigger value="قيد المراجعة">قيد المراجعة</TabsTrigger>
              <TabsTrigger value="موافق عليها">موافق عليها</TabsTrigger>
              <TabsTrigger value="مرفوضة">مرفوضة</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardContent>
      </Card>

      {/* Leave Requests List */}
      {isLoading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-600 mt-4">جاري تحميل الطلبات...</p>
        </div>
      ) : filteredRequests.length === 0 ? (
        <Card className="border-0 shadow-md">
          <CardContent className="p-12 text-center">
            <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">لا توجد طلبات إجازة في هذه الحالة</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRequests.map((request) => (
            <LeaveRequestCard
              key={request.id}
              request={request}
              isAdmin={isAdmin}
              onApprove={handleApprove}
              onReject={handleReject}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}