import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Trash2, CheckCircle, Bell, Eye, EyeOff, Plus } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { Input } from '@/components/ui/input';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { notifyAllEmployees } from '@/utils/notifications';

export default function Notifications() {
  // فلاتر
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [readFilter, setReadFilter] = useState('all');
  const [showBroadcastForm, setShowBroadcastForm] = useState(false);
  const [broadcastData, setBroadcastData] = useState({ title: '', message: '', type: 'info' });
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ['notifications_all'],
    queryFn: () => base44.entities.Notification.list('-created_at'),
    refetchInterval: 30000,
  });

  const markAllReadMutation = useMutation({
    mutationFn: async () => {
      const unread = notifications.filter(n => !n.is_read);
      for (const n of unread) {
        await base44.entities.Notification.update(n.id, { is_read: true });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['notifications_all']);
      toast({ title: 'تم التحديث', description: 'تم تعليم جميع الإشعارات كمقروءة.' });
    }
  });

  const toggleReadMutation = useMutation({
    mutationFn: ({ id, is_read }) => base44.entities.Notification.update(id, { is_read }),
    onSuccess: () => queryClient.invalidateQueries(['notifications_all'])
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Notification.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['notifications_all']);
      toast({ title: 'تم الحذف', description: 'تم حذف الإشعار.' });
    }
  });

  const clearAllMutation = useMutation({
    mutationFn: async () => {
      for (const n of notifications) {
        await base44.entities.Notification.delete(n.id);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['notifications_all']);
      toast({ title: 'تم التنظيف', description: 'تم حذف جميع الإشعارات.' });
    }
  });

  const unreadCount = notifications.filter(n => !n.is_read).length;

  // تطبيق الفلاتر
  const filtered = notifications.filter(n => {
    if (searchTerm) {
      const t = searchTerm.toLowerCase();
      if (!((n.title || '').toLowerCase().includes(t) || (n.message || '').toLowerCase().includes(t))) return false;
    }
    if (typeFilter !== 'all' && n.type !== typeFilter) return false;
    if (readFilter === 'read' && !n.is_read) return false;
    if (readFilter === 'unread' && n.is_read) return false;
    return true;
  });

  const iconForType = (type) => {
    const map = {
      success: '✅',
      warning: '⚠️',
      error: '❌',
      info: 'ℹ️',
    };
    return map[type] || '🔔';
  };

  const typeColor = (type) => {
    switch (type) {
      case 'success': return 'border-green-300 bg-green-50 dark:bg-green-900/20';
      case 'warning': return 'border-yellow-300 bg-yellow-50 dark:bg-yellow-900/20';
      case 'error': return 'border-red-300 bg-red-50 dark:bg-red-900/20';
      case 'info':
      default: return 'border-blue-300 bg-blue-50 dark:bg-blue-900/20';
    }
  };

  const handleBroadcastSubmit = async (e) => {
    e.preventDefault();
    if (!broadcastData.title || !broadcastData.message) return;
    await notifyAllEmployees(broadcastData);
    setBroadcastData({ title: '', message: '', type: 'info' });
    setShowBroadcastForm(false);
    queryClient.invalidateQueries(['notifications_all']);
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6" dir="rtl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold dark:text-white flex items-center gap-2"><Bell className="w-7 h-7" /> الإشعارات</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">إدارة جميع الإشعارات في النظام المحلي.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" disabled={unreadCount === 0 || markAllReadMutation.isLoading} onClick={() => markAllReadMutation.mutate()}>
            <CheckCircle className="w-4 h-4 ml-1" /> تعليم الكل كمقروء
          </Button>
          <Button variant="outline" disabled={notifications.length === 0 || clearAllMutation.isLoading} onClick={() => clearAllMutation.mutate()}>
            <Trash2 className="w-4 h-4 ml-1" /> حذف الكل
          </Button>
          <Button variant="default" onClick={() => setShowBroadcastForm(v => !v)}>
            <Plus className="w-4 h-4 ml-1" /> إشعار عام
          </Button>
        </div>
      </div>

      {showBroadcastForm && (
        <Card className="dark:bg-gray-800 dark:border-gray-700">
          <CardHeader>
            <CardTitle className="text-lg">إنشاء إشعار عام</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleBroadcastSubmit} className="space-y-4">
              <Input
                placeholder="العنوان"
                value={broadcastData.title}
                onChange={e => setBroadcastData(d => ({ ...d, title: e.target.value }))}
                required
              />
              <Input
                placeholder="الرسالة"
                value={broadcastData.message}
                onChange={e => setBroadcastData(d => ({ ...d, message: e.target.value }))}
                required
              />
              <Select value={broadcastData.type} onValueChange={val => setBroadcastData(d => ({ ...d, type: val }))}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="النوع" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="info">معلومة</SelectItem>
                  <SelectItem value="success">نجاح</SelectItem>
                  <SelectItem value="warning">تحذير</SelectItem>
                  <SelectItem value="error">خطأ</SelectItem>
                </SelectContent>
              </Select>
              <div className="flex gap-2 justify-end">
                <Button type="button" variant="ghost" onClick={() => setShowBroadcastForm(false)}>إلغاء</Button>
                <Button type="submit">إرسال</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* فلاتر البحث */}
      <Card className="dark:bg-gray-800 dark:border-gray-700">
        <CardContent className="py-4 flex flex-col md:flex-row gap-4">
          <Input
            placeholder="بحث عن عنوان أو رسالة"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="md:flex-1"
          />
          <Select value={typeFilter} onValueChange={val => setTypeFilter(val)}>
            <SelectTrigger className="w-full md:w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">كل الأنواع</SelectItem>
              <SelectItem value="info">معلومة</SelectItem>
              <SelectItem value="success">نجاح</SelectItem>
              <SelectItem value="warning">تحذير</SelectItem>
              <SelectItem value="error">خطأ</SelectItem>
            </SelectContent>
          </Select>
          <Select value={readFilter} onValueChange={val => setReadFilter(val)}>
            <SelectTrigger className="w-full md:w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">الكل</SelectItem>
              <SelectItem value="unread">غير مقروء</SelectItem>
              <SelectItem value="read">مقروء</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={() => { setSearchTerm(''); setTypeFilter('all'); setReadFilter('all'); }}>إعادة تعيين</Button>
        </CardContent>
      </Card>

      <Card className="dark:bg-gray-800 dark:border-gray-700">
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle className="text-lg">الإشعارات ({notifications.length})</CardTitle>
          <Badge variant={unreadCount ? 'default' : 'secondary'}>{unreadCount} غير مقروء</Badge>
        </CardHeader>
        <CardContent className="space-y-3 max-h-[70vh] overflow-y-auto">
          {isLoading && <p className="text-sm text-gray-500">جار التحميل...</p>}
          {!isLoading && filtered.length === 0 && (
            <div className="text-center py-16 text-gray-500">
              <Bell className="w-12 h-12 mx-auto mb-2 text-gray-400" />
              لا توجد إشعارات حالياً
            </div>
          )}
          {filtered.map(n => (
            <div key={n.id} className={`border rounded-lg p-4 flex items-start gap-4 dark:border-gray-700 ${typeColor(n.type)} ${!n.is_read ? 'ring-1 ring-blue-300 dark:ring-blue-600' : ''}`}> 
              <div className="text-2xl">{iconForType(n.type)}</div>
              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-sm dark:text-white">{n.title || 'إشعار'}</h3>
                  {!n.is_read && <Badge variant="outline">جديد</Badge>}
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">{n.message}</p>
                <p className="text-[11px] text-gray-400">{new Date(n.created_at || n.created_date || Date.now()).toLocaleString('ar-SA')}</p>
              </div>
              <div className="flex flex-col gap-2">
                <Button size="sm" variant="ghost" onClick={() => toggleReadMutation.mutate({ id: n.id, is_read: !n.is_read })}>
                  {n.is_read ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </Button>
                <Button size="sm" variant="ghost" onClick={() => deleteMutation.mutate(n.id)}>
                  <Trash2 className="w-4 h-4 text-red-600" />
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}