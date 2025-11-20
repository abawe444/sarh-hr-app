import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Check, X, Calendar, User, Trash2 } from 'lucide-react';

export default function LeaveRequestCard({ request, isAdmin, onApprove, onReject, onDelete }) {
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectNotes, setRejectNotes] = useState('');

  const getStatusColor = (status) => {
    switch (status) {
      case 'موافق عليها':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'مرفوضة':
        return 'bg-red-100 text-red-700 border-red-200';
      case 'قيد المراجعة':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getLeaveTypeColor = (type) => {
    switch (type) {
      case 'إجازة سنوية':
        return 'bg-blue-100 text-blue-700';
      case 'إجازة مرضية':
        return 'bg-purple-100 text-purple-700';
      case 'إجازة طارئة':
        return 'bg-orange-100 text-orange-700';
      case 'إجازة بدون راتب':
        return 'bg-gray-100 text-gray-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const handleRejectClick = () => {
    setShowRejectModal(true);
  };

  const handleRejectConfirm = () => {
    onReject(request.id, rejectNotes);
    setShowRejectModal(false);
    setRejectNotes('');
  };

  return (
    <>
      <Card className="border-0 shadow-md hover:shadow-xl transition-all duration-300">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="text-lg">{request.employee_name}</CardTitle>
            <Badge className={`${getStatusColor(request.status)} border shrink-0`}>
              {request.status}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-center">
            <Badge className={`${getLeaveTypeColor(request.leave_type)} text-sm`}>
              {request.leave_type}
            </Badge>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Calendar className="w-4 h-4" />
              <span>{new Date(request.start_date).toLocaleDateString('ar-SA')}</span>
              <span>-</span>
              <span>{new Date(request.end_date).toLocaleDateString('ar-SA')}</span>
            </div>
            
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <User className="w-4 h-4" />
              <span>عدد الأيام: {request.days_count} يوم</span>
            </div>
          </div>

          {request.reason && (
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600 font-medium mb-1">السبب:</p>
              <p className="text-sm text-gray-700">{request.reason}</p>
            </div>
          )}

          {request.reviewed_by && (
            <div className="pt-2 border-t">
              <p className="text-xs text-gray-500">تمت المراجعة بواسطة: {request.reviewed_by}</p>
              {request.review_notes && (
                <p className="text-xs text-gray-600 mt-1">{request.review_notes}</p>
              )}
            </div>
          )}

          {isAdmin && request.status === 'قيد المراجعة' && (
            <div className="flex gap-2 pt-2">
              <Button
                onClick={() => onApprove(request.id)}
                className="flex-1 bg-green-600 hover:bg-green-700"
                size="sm"
              >
                <Check className="w-4 h-4 ml-1" />
                موافقة
              </Button>
              <Button
                onClick={handleRejectClick}
                variant="outline"
                className="flex-1 text-red-600 hover:bg-red-50"
                size="sm"
              >
                <X className="w-4 h-4 ml-1" />
                رفض
              </Button>
            </div>
          )}

          {!isAdmin && request.status === 'قيد المراجعة' && (
            <Button
              onClick={() => onDelete(request.id)}
              variant="outline"
              className="w-full text-red-600 hover:bg-red-50"
              size="sm"
            >
              <Trash2 className="w-4 h-4 ml-1" />
              حذف الطلب
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" dir="rtl">
          <Card className="w-full max-w-md">
            <CardHeader className="border-b">
              <CardTitle>رفض الطلب</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-2">
                <label className="text-sm font-medium">سبب الرفض (اختياري)</label>
                <Textarea
                  value={rejectNotes}
                  onChange={(e) => setRejectNotes(e.target.value)}
                  placeholder="أدخل سبب رفض الطلب"
                  rows={4}
                />
              </div>
            </CardContent>
            <div className="p-6 border-t flex gap-3">
              <Button
                variant="outline"
                onClick={() => setShowRejectModal(false)}
                className="flex-1"
              >
                إلغاء
              </Button>
              <Button
                onClick={handleRejectConfirm}
                className="flex-1 bg-red-600 hover:bg-red-700"
              >
                تأكيد الرفض
              </Button>
            </div>
          </Card>
        </div>
      )}
    </>
  );
}