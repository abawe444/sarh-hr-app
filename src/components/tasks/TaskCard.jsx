import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Edit, Trash2, Calendar, User } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function TaskCard({ task, isAdmin, onEdit, onDelete, onStatusChange }) {
  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'عالية':
        return 'bg-red-100 text-red-700 border-red-200';
      case 'متوسطة':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'منخفضة':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'مكتملة':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'قيد التنفيذ':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'قيد الانتظار':
        return 'bg-gray-100 text-gray-700 border-gray-200';
      case 'ملغاة':
        return 'bg-red-100 text-red-700 border-red-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  return (
    <Card className="border-0 shadow-md hover:shadow-xl transition-all duration-300">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-lg line-clamp-2">{task.title}</CardTitle>
          <Badge className={`${getPriorityColor(task.priority)} border shrink-0`}>
            {task.priority}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {task.description && (
          <p className="text-sm text-gray-600 line-clamp-3">{task.description}</p>
        )}

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <User className="w-4 h-4" />
            <span>{task.assigned_to_name}</span>
          </div>
          
          {task.due_date && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Calendar className="w-4 h-4" />
              <span>الاستحقاق: {new Date(task.due_date).toLocaleDateString('ar-SA')}</span>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <label className="text-sm text-gray-600">الحالة:</label>
          <Select value={task.status} onValueChange={(value) => onStatusChange(task.id, value)}>
            <SelectTrigger className={`${getStatusColor(task.status)} border`}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="قيد الانتظار">قيد الانتظار</SelectItem>
              <SelectItem value="قيد التنفيذ">قيد التنفيذ</SelectItem>
              <SelectItem value="مكتملة">مكتملة</SelectItem>
              <SelectItem value="ملغاة">ملغاة</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {task.completion_date && (
          <div className="pt-2 border-t">
            <p className="text-xs text-gray-500">
              تم الإنجاز: {new Date(task.completion_date).toLocaleDateString('ar-SA')}
            </p>
          </div>
        )}

        {isAdmin && (
          <div className="flex gap-2 pt-2">
            <Button
              onClick={() => onEdit(task)}
              variant="outline"
              size="sm"
              className="flex-1"
            >
              <Edit className="w-4 h-4 ml-1" />
              تعديل
            </Button>
            <Button
              onClick={() => onDelete(task.id)}
              variant="outline"
              size="sm"
              className="text-red-600 hover:bg-red-50"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}