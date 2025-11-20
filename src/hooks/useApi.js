import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44, handleApiError } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';

/**
 * Hook لجلب الموظفين
 */
export const useEmployees = (options = {}) => {
  return useQuery({
    queryKey: ['employees'],
    queryFn: () => base44.entities.Employee.list(),
    ...options,
  });
};

/**
 * Hook لجلب المهام
 */
export const useTasks = (filters = {}, options = {}) => {
  return useQuery({
    queryKey: ['tasks', filters],
    queryFn: () => {
      if (Object.keys(filters).length > 0) {
        return base44.entities.Task.filter(filters);
      }
      return base44.entities.Task.list();
    },
    ...options,
  });
};

/**
 * Hook لجلب طلبات الإجازة
 */
export const useLeaveRequests = (filters = {}, options = {}) => {
  return useQuery({
    queryKey: ['leaveRequests', filters],
    queryFn: () => {
      if (Object.keys(filters).length > 0) {
        return base44.entities.LeaveRequest.filter(filters);
      }
      return base44.entities.LeaveRequest.list();
    },
    ...options,
  });
};

/**
 * Hook لجلب سجلات الرواتب
 */
export const useSalaries = (filters = {}, options = {}) => {
  return useQuery({
    queryKey: ['salaries', filters],
    queryFn: () => {
      if (Object.keys(filters).length > 0) {
        return base44.entities.SalaryRecord.filter(filters);
      }
      return base44.entities.SalaryRecord.list();
    },
    ...options,
  });
};

/**
 * Hook لجلب سجلات الحضور
 */
export const useAttendance = (filters = {}, options = {}) => {
  return useQuery({
    queryKey: ['attendance', filters],
    queryFn: () => {
      if (Object.keys(filters).length > 0) {
        return base44.entities.Attendance.filter(filters);
      }
      return base44.entities.Attendance.list();
    },
    ...options,
  });
};

/**
 * Hook لإنشاء موظف جديد
 */
export const useCreateEmployee = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (data) => base44.entities.Employee.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['employees']);
      toast({
        title: 'تم بنجاح',
        description: 'تم إضافة الموظف بنجاح',
      });
    },
    onError: (error) => {
      const message = handleApiError(error, 'إضافة موظف');
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: message,
      });
    },
  });
};

/**
 * Hook لتحديث موظف
 */
export const useUpdateEmployee = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({ id, data }) => base44.entities.Employee.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['employees']);
      toast({
        title: 'تم بنجاح',
        description: 'تم تحديث بيانات الموظف بنجاح',
      });
    },
    onError: (error) => {
      const message = handleApiError(error, 'تحديث موظف');
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: message,
      });
    },
  });
};

/**
 * Hook لحذف موظف
 */
export const useDeleteEmployee = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (id) => base44.entities.Employee.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['employees']);
      toast({
        title: 'تم بنجاح',
        description: 'تم حذف الموظف بنجاح',
      });
    },
    onError: (error) => {
      const message = handleApiError(error, 'حذف موظف');
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: message,
      });
    },
  });
};

/**
 * Hook لإنشاء مهمة جديدة
 */
export const useCreateTask = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (data) => base44.entities.Task.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['tasks']);
      toast({
        title: 'تم بنجاح',
        description: 'تم إضافة المهمة بنجاح',
      });
    },
    onError: (error) => {
      const message = handleApiError(error, 'إضافة مهمة');
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: message,
      });
    },
  });
};

/**
 * Hook لتحديث مهمة
 */
export const useUpdateTask = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({ id, data }) => base44.entities.Task.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['tasks']);
      toast({
        title: 'تم بنجاح',
        description: 'تم تحديث المهمة بنجاح',
      });
    },
    onError: (error) => {
      const message = handleApiError(error, 'تحديث مهمة');
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: message,
      });
    },
  });
};

/**
 * Hook لإنشاء طلب إجازة
 */
export const useCreateLeaveRequest = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (data) => base44.entities.LeaveRequest.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['leaveRequests']);
      toast({
        title: 'تم بنجاح',
        description: 'تم إرسال طلب الإجازة بنجاح',
      });
    },
    onError: (error) => {
      const message = handleApiError(error, 'إرسال طلب إجازة');
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: message,
      });
    },
  });
};

/**
 * Hook لتحديث حالة طلب الإجازة
 */
export const useUpdateLeaveRequest = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({ id, data }) => base44.entities.LeaveRequest.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries(['leaveRequests']);
      const status = variables.data.status;
      const message = status === 'موافق عليها' 
        ? 'تمت الموافقة على الطلب' 
        : status === 'مرفوضة'
        ? 'تم رفض الطلب'
        : 'تم تحديث الطلب';
      
      toast({
        title: 'تم بنجاح',
        description: message,
      });
    },
    onError: (error) => {
      const message = handleApiError(error, 'تحديث طلب إجازة');
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: message,
      });
    },
  });
};

/**
 * Hook لتسجيل الحضور
 */
export const useCheckIn = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (data) => base44.entities.Attendance.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['attendance']);
      queryClient.invalidateQueries(['myTodayAttendance']);
      toast({
        title: 'تم تسجيل الحضور',
        description: 'تم تسجيل حضورك بنجاح',
      });
    },
    onError: (error) => {
      const message = handleApiError(error, 'تسجيل الحضور');
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: message,
      });
    },
  });
};

/**
 * Hook لتسجيل الانصراف
 */
export const useCheckOut = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({ id, data }) => base44.entities.Attendance.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['attendance']);
      queryClient.invalidateQueries(['myTodayAttendance']);
      toast({
        title: 'تم تسجيل الانصراف',
        description: 'تم تسجيل انصرافك بنجاح',
      });
    },
    onError: (error) => {
      const message = handleApiError(error, 'تسجيل الانصراف');
      toast({
        variant: 'destructive',
        title: 'خطأ',
        description: message,
      });
    },
  });
};
