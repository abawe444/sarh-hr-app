import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Edit, Trash2, Clock, X } from 'lucide-react';

export default function WorkScheduleCard({ schedule, day, isAdmin, onEdit, onDelete, isGeneral }) {
  if (!schedule) {
    return (
      <Card className="border-2 border-dashed border-gray-200 bg-gray-50">
        <CardContent className="p-4 text-center">
          <p className="font-medium text-gray-900 mb-2">{day}</p>
          <X className="w-8 h-8 text-gray-300 mx-auto mb-2" />
          <p className="text-xs text-gray-500">لا يوجد دوام</p>
        </CardContent>
      </Card>
    );
  }

  if (!schedule.is_working_day) {
    return (
      <Card className="border-0 shadow-sm bg-gray-100">
        <CardContent className="p-4">
          <p className="font-medium text-gray-900 mb-2">{day}</p>
          <Badge variant="secondary" className="bg-gray-200 text-gray-700 mb-3">
            عطلة
          </Badge>
          {isAdmin && (
            <div className="flex gap-2">
              <Button
                onClick={() => onEdit(schedule)}
                variant="outline"
                size="sm"
                className="flex-1"
              >
                <Edit className="w-3 h-3" />
              </Button>
              <Button
                onClick={() => onDelete(schedule.id)}
                variant="outline"
                size="sm"
                className="text-red-600"
              >
                <Trash2 className="w-3 h-3" />
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={`border-0 shadow-md hover:shadow-lg transition-all ${isGeneral ? 'bg-blue-50' : ''}`}>
      <CardContent className="p-4">
        <p className="font-medium text-gray-900 mb-2">{day}</p>
        <Badge className={isGeneral ? "bg-blue-600 text-white mb-3" : "bg-green-100 text-green-700 mb-3"}>
          {isGeneral ? 'عام' : 'يوم عمل'}
        </Badge>
        <div className="space-y-2 mb-3">
          <div className="flex items-center gap-2 text-sm">
            <Clock className="w-4 h-4 text-blue-600" />
            <span className="text-gray-700">
              {schedule.start_time} - {schedule.end_time}
            </span>
          </div>
          {schedule.break_start && schedule.break_end && (
            <div className="p-2 bg-amber-50 rounded text-xs">
              <p className="text-amber-800 font-medium">استراحة:</p>
              <p className="text-amber-700">{schedule.break_start} - {schedule.break_end}</p>
            </div>
          )}
          {schedule.grace_period_minutes > 0 && (
            <p className="text-xs text-gray-500">
              سماح: {schedule.grace_period_minutes} دقيقة
            </p>
          )}
        </div>
        {isAdmin && (
          <div className="flex gap-2">
            <Button
              onClick={() => onEdit(schedule)}
              variant="outline"
              size="sm"
              className="flex-1"
            >
              <Edit className="w-3 h-3 ml-1" />
              تعديل
            </Button>
            <Button
              onClick={() => onDelete(schedule.id)}
              variant="outline"
              size="sm"
              className="text-red-600"
            >
              <Trash2 className="w-3 h-3" />
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}