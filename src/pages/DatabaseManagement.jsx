import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Database, 
  Download, 
  Upload, 
  Trash2, 
  RefreshCw, 
  CheckCircle, 
  AlertCircle,
  Info,
  Users,
  Briefcase,
  Calendar,
  FileText,
  DollarSign,
  MapPin,
  Bell,
  Clock
} from 'lucide-react';
import { localDB } from '@/db/localDB';
import { generateCarRepairDemoData } from '@/utils/demoDataGenerator';
// تصحيح مسار useToast إلى مكانه الصحيح داخل مجلد ui
import { useToast } from '@/components/ui/use-toast';

export default function DatabaseManagement() {
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  // تحميل إحصائيات قاعدة البيانات
  const loadStats = async () => {
    try {
      const [employees, tasks, leaveRequests, salaries, schedules, attendance, networks, notifications] = await Promise.all([
        localDB.entities.Employee.list(),
        localDB.entities.Task.list(),
        localDB.entities.LeaveRequest.list(),
        localDB.entities.SalaryRecord.list(),
        localDB.entities.WorkSchedule.list(),
        localDB.entities.Attendance.list(),
        localDB.entities.TrustedNetwork.list(),
        localDB.entities.Notification.list(),
      ]);

      setStats({
        employees: employees.length,
        tasks: tasks.length,
        leaveRequests: leaveRequests.length,
        salaries: salaries.length,
        schedules: schedules.length,
        attendance: attendance.length,
        trustedNetworks: networks.length,
        notifications: notifications.length,
      });

      let totalSize = 0;
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith('entity_')) {
          totalSize += localStorage.getItem(key).length;
        }
      });
      setStats(prev => ({ ...prev, totalSize: (totalSize / 1024).toFixed(2) }));
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  // تصدير قاعدة البيانات كـ JSON
  const exportDatabase = () => {
    try {
      setLoading(true);
      const database = {};
      
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith('entity_')) {
          database[key] = JSON.parse(localStorage.getItem(key));
        }
      });

      const dataStr = JSON.stringify(database, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `sarh-hr-backup-${new Date().toISOString().split('T')[0]}.json`;
      link.click();
      URL.revokeObjectURL(url);

      toast({
        title: "✅ نجح التصدير",
        description: "تم تصدير قاعدة البيانات بنجاح",
      });
    } catch (error) {
      toast({
        title: "❌ فشل التصدير",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // استيراد قاعدة البيانات من JSON
  const importDatabase = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        setLoading(true);
        const database = JSON.parse(e.target.result);
        
        Object.keys(database).forEach(key => {
          localStorage.setItem(key, JSON.stringify(database[key]));
        });

        loadStats();
        toast({
          title: "✅ نجح الاستيراد",
          description: "تم استيراد قاعدة البيانات بنجاح",
        });
        
        // إعادة تحميل الصفحة لتحديث البيانات
        setTimeout(() => window.location.reload(), 1000);
      } catch (error) {
        toast({
          title: "❌ فشل الاستيراد",
          description: "ملف غير صالح",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };
    reader.readAsText(file);
  };

  // حذف كل البيانات
  const clearAllData = () => {
    if (!window.confirm('⚠️ هل أنت متأكد من حذف جميع البيانات؟ هذا الإجراء لا يمكن التراجع عنه!')) {
      return;
    }

    try {
      setLoading(true);
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith('entity_')) {
          localStorage.removeItem(key);
        }
      });

      loadStats();
      toast({
        title: "✅ تم الحذف",
        description: "تم حذف جميع البيانات بنجاح",
      });
    } catch (error) {
      toast({
        title: "❌ فشل الحذف",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // حذف جدول محدد
  const clearTable = (entityName) => {
    if (!window.confirm(`هل أنت متأكد من حذف جميع بيانات ${getTableLabel(entityName)}؟`)) {
      return;
    }

    try {
      setLoading(true);
      localStorage.removeItem(`entity_${entityName}`);
      loadStats();
      toast({
        title: "✅ تم الحذف",
        description: `تم حذف جميع بيانات ${getTableLabel(entityName)}`,
      });
    } catch (error) {
      toast({
        title: "❌ فشل الحذف",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // إعادة تعيين البيانات التجريبية
  const resetToSampleData = () => {
    if (!window.confirm('هل تريد إعادة تحميل البيانات التجريبية؟ سيتم حذف البيانات الحالية.')) {
      return;
    }

    try {
      setLoading(true);
      // حذف البيانات الحالية
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith('entity_')) {
          localStorage.removeItem(key);
        }
      });

      // إعادة تحميل الصفحة لتحميل البيانات التجريبية
      window.location.reload();
    } catch (error) {
      toast({
        title: "❌ فشل إعادة التعيين",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // توليد بيانات ورشة صيانة (15 فني)
  const generateCarRepairData = async () => {
    if (!window.confirm('هل تريد توليد بيانات تجريبية لورشة صيانة (15 فني)؟ سيتم إضافة البيانات إلى القاعدة الحالية.')) {
      return;
    }

    try {
      setLoading(true);
      const count = await generateCarRepairDemoData();
      
      loadStats();
      toast({
        title: "✅ تم التوليد بنجاح",
        description: `تم إضافة ${count} موظف وبياناتهم للشهرين الماضيين`,
      });
      
      // تحديث الصفحة بعد ثانية
      setTimeout(() => window.location.reload(), 1500);
    } catch (error) {
      console.error(error);
      toast({
        title: "❌ فشل التوليد",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getTableLabel = (tableName) => {
    const labels = {
      Employee: 'الموظفين',
      Task: 'المهام',
      LeaveRequest: 'طلبات الإجازة',
      SalaryRecord: 'سجلات الرواتب',
      WorkSchedule: 'جداول العمل',
      Attendance: 'الحضور والانصراف',
      TrustedNetwork: 'مواقع العمل',
      Notification: 'الإشعارات',
    };
    return labels[tableName] || tableName;
  };

  const getTableIcon = (tableName) => {
    const icons = {
      Employee: Users,
      Task: Briefcase,
      LeaveRequest: Calendar,
      SalaryRecord: DollarSign,
      WorkSchedule: Clock,
      Attendance: CheckCircle,
      TrustedNetwork: MapPin,
      Notification: Bell,
    };
    const Icon = icons[tableName] || Database;
    return <Icon className="w-5 h-5" />;
  };

  const tables = [
    { name: 'Employee', count: stats.employees || 0 },
    { name: 'Task', count: stats.tasks || 0 },
    { name: 'LeaveRequest', count: stats.leaveRequests || 0 },
    { name: 'SalaryRecord', count: stats.salaries || 0 },
    { name: 'WorkSchedule', count: stats.schedules || 0 },
    { name: 'Attendance', count: stats.attendance || 0 },
    { name: 'TrustedNetwork', count: stats.trustedNetworks || 0 },
    { name: 'Notification', count: stats.notifications || 0 },
  ];

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto" dir="rtl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold dark:text-white">إدارة قاعدة البيانات</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            إدارة وصيانة قاعدة بيانات التطبيق المحلية
          </p>
        </div>
        <Button onClick={loadStats} variant="outline" size="icon">
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </Button>
      </div>

      {/* معلومات عامة */}
      <Alert className="dark:bg-blue-900/20 dark:border-blue-700">
        <Info className="h-4 w-4" />
        <AlertDescription className="dark:text-blue-200">
          قاعدة البيانات المحلية تستخدم LocalStorage في المتصفح. الحد الأقصى للتخزين عادة 5-10 ميجابايت.
          الحجم الحالي: <strong>{stats.totalSize} كيلوبايت</strong>
        </AlertDescription>
      </Alert>

      {/* إحصائيات سريعة */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="dark:bg-gray-800 dark:border-gray-700">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">إجمالي الجداول</p>
                <p className="text-2xl font-bold dark:text-white">{tables.length}</p>
              </div>
              <Database className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="dark:bg-gray-800 dark:border-gray-700">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">إجمالي السجلات</p>
                <p className="text-2xl font-bold dark:text-white">
                  {Object.values(stats).reduce((acc, val) => typeof val === 'number' ? acc + val : acc, 0) - (stats.totalSize || 0)}
                </p>
              </div>
              <FileText className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="dark:bg-gray-800 dark:border-gray-700">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">حجم البيانات</p>
                <p className="text-2xl font-bold dark:text-white">{stats.totalSize} KB</p>
              </div>
              <Info className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="dark:bg-gray-800 dark:border-gray-700">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">الموظفين</p>
                <p className="text-2xl font-bold dark:text-white">{stats.employees || 0}</p>
              </div>
              <Users className="w-8 h-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* إجراءات قاعدة البيانات */}
      <Card className="dark:bg-gray-800 dark:border-gray-700">
        <CardHeader>
          <CardTitle className="dark:text-white">إجراءات قاعدة البيانات</CardTitle>
          <CardDescription className="dark:text-gray-400">
            تصدير، استيراد، أو إعادة تعيين البيانات
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button 
              onClick={exportDatabase} 
              disabled={loading}
              className="w-full"
              variant="outline"
            >
              <Download className="w-4 h-4 ml-2" />
              تصدير قاعدة البيانات (JSON)
            </Button>

            <Button 
              onClick={() => document.getElementById('import-file').click()} 
              disabled={loading}
              className="w-full"
              variant="outline"
            >
              <Upload className="w-4 h-4 ml-2" />
              استيراد قاعدة البيانات
            </Button>
            <input 
              id="import-file" 
              type="file" 
              accept=".json" 
              onChange={importDatabase} 
              className="hidden" 
            />

            <Button 
              onClick={resetToSampleData} 
              disabled={loading}
              className="w-full"
              variant="outline"
            >
              <RefreshCw className="w-4 h-4 ml-2" />
              إعادة تحميل البيانات التجريبية
            </Button>

            <Button 
              onClick={generateCarRepairData} 
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Database className="w-4 h-4 ml-2" />
              توليد بيانات ورشة صيانة (15 فني)
            </Button>

            <Button 
              onClick={clearAllData} 
              disabled={loading}
              className="w-full"
              variant="destructive"
            >
              <Trash2 className="w-4 h-4 ml-2" />
              حذف جميع البيانات
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* الجداول */}
      <Card className="dark:bg-gray-800 dark:border-gray-700">
        <CardHeader>
          <CardTitle className="dark:text-white">جداول قاعدة البيانات</CardTitle>
          <CardDescription className="dark:text-gray-400">
            عرض وإدارة الجداول الفردية
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {tables.map(table => (
              <div 
                key={table.name}
                className="flex items-center justify-between p-4 border rounded-lg dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gray-100 dark:bg-gray-700 rounded">
                    {getTableIcon(table.name)}
                  </div>
                  <div>
                    <h3 className="font-semibold dark:text-white">
                      {getTableLabel(table.name)}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {table.count} سجل
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={table.count > 0 ? "default" : "secondary"}>
                    {table.count > 0 ? 'يحتوي على بيانات' : 'فارغ'}
                  </Badge>
                  {table.count > 0 && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => clearTable(table.name)}
                      disabled={loading}
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
