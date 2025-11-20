
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { base44 } from '@/api/base44Client';
import { 
  LayoutDashboard, 
  Users, 
  CheckSquare, 
  Calendar, 
  DollarSign, 
  LogOut,
  Menu,
  X,
  Car,
  MapPin,
  Clock,
  Wifi,
  FileText,
  Database,
  Bell
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import NotificationBell from '../components/notifications/NotificationBell';
import ThemeToggle from '@/components/ui/theme-toggle';

export default function Layout({ children, currentPageName }) {
  const [user, setUser] = useState(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    } catch (error) {
      console.error('Error loading user:', error);
      // إذا فشل تحميل المستخدم، نعيد التوجيه لتسجيل الدخول
      base44.auth.redirectToLogin();
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    base44.auth.logout();
  };

  const isAdmin = user?.role === 'admin';

  const menuItems = [
    { name: 'Dashboard', label: 'لوحة التحكم', icon: LayoutDashboard },
    { name: 'CheckInOut', label: 'تسجيل حضور', icon: CheckSquare },
    { name: 'AttendanceMap', label: 'خريطة الحضور', icon: MapPin },
    ...(isAdmin ? [{ name: 'AttendanceAnalytics', label: 'تحليلات الحضور', icon: LayoutDashboard }] : []),
    ...(isAdmin ? [{ name: 'Employees', label: 'الموظفين', icon: Users }] : []),
    ...(isAdmin ? [{ name: 'WorkLocations', label: 'مواقع العمل', icon: MapPin }] : []),
    { name: 'Tasks', label: 'المهام', icon: CheckSquare },
    { name: 'LeaveRequests', label: 'الإجازات', icon: Calendar },
    ...(isAdmin ? [{ name: 'WorkSchedules', label: 'جداول الدوام', icon: Clock }] : []),
    ...(isAdmin ? [{ name: 'Salaries', label: 'الرواتب', icon: DollarSign }] : []),
    ...(isAdmin ? [{ name: 'Reports', label: 'التقارير', icon: FileText }] : []),
    ...(isAdmin ? [{ name: 'database', label: 'قاعدة البيانات', icon: Database }] : []),
    { name: 'notifications', label: 'الإشعارات', icon: Bell },
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50">
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;600;700;800&display=swap');
          
          * {
            font-family: 'Cairo', 'Tajawal', -apple-system, BlinkMacSystemFont, sans-serif;
          }
          
          :root {
            --primary: #f97316;
            --primary-dark: #ea580c;
            --secondary: #fef3c7;
            --secondary-light: #fef9e7;
            --accent: #fb923c;
          }
          
          @keyframes fadeInUp {
            from {
              opacity: 0;
              transform: translateY(20px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          
          @keyframes slideInRight {
            from {
              opacity: 0;
              transform: translateX(-20px);
            }
            to {
              opacity: 1;
              transform: translateX(0);
            }
          }
          
          @keyframes pulse {
            0%, 100% {
              opacity: 1;
            }
            50% {
              opacity: 0.7;
            }
          }
          
          .animate-fadeInUp {
            animation: fadeInUp 0.6s ease-out;
          }
          
          .animate-slideInRight {
            animation: slideInRight 0.5s ease-out;
          }
        `}
      </style>

      {/* Header */}
      <header className="bg-white dark:bg-gray-900 shadow-md dark:shadow-gray-800 sticky top-0 z-50 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo and Title */}
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-orange-500 to-orange-700 p-2 rounded-lg shadow-lg">
                <Car className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-orange-600 to-orange-800 bg-clip-text text-transparent">صرح الإتقان</h1>
                <p className="text-xs text-orange-600 dark:text-orange-400 font-medium">نظام إدارة الموارد البشرية</p>
              </div>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-1">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentPageName === item.name;
                return (
                  <Link
                    key={item.name}
                    to={createPageUrl(item.name)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-300 ${
                      isActive
                        ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg transform scale-105'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-orange-50 dark:hover:bg-gray-800 hover:text-orange-600 dark:hover:text-orange-400'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-sm font-semibold">{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            {/* User Menu */}
            <div className="hidden md:flex items-center gap-3">
              <ThemeToggle />
              <NotificationBell user={user} />
              <Link to={createPageUrl('Profile')}>
                <div className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-orange-50 dark:hover:bg-gray-800 transition-all duration-300 cursor-pointer">
                  <div className="text-right">
                    <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{user?.full_name}</p>
                    <p className="text-xs text-orange-600 dark:text-orange-400 font-medium">
                      {isAdmin ? 'مشرف' : 'موظف'}
                    </p>
                  </div>
                  <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-orange-700 rounded-full flex items-center justify-center text-white font-bold shadow-lg">
                    {user?.full_name?.charAt(0)}
                  </div>
                </div>
              </Link>
              <Button
                onClick={handleLogout}
                variant="outline"
                size="sm"
                className="flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                <span>خروج</span>
              </Button>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              {isMenuOpen ? <X className="w-6 h-6 dark:text-gray-300" /> : <Menu className="w-6 h-6 dark:text-gray-300" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden border-t dark:border-gray-800 bg-white dark:bg-gray-900 transition-colors duration-300">
            <div className="px-4 py-3 space-y-1">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentPageName === item.name;
                return (
                  <Link
                    key={item.name}
                    to={createPageUrl(item.name)}
                    onClick={() => setIsMenuOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300 ${
                      isActive
                        ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-orange-50 dark:hover:bg-gray-800 hover:text-orange-600 dark:hover:text-orange-400'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{item.label}</span>
                  </Link>
                );
              })}
              <div className="pt-3 border-t dark:border-gray-800">
                <div className="px-4 py-2">
                  <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{user?.full_name}</p>
                  <p className="text-xs text-orange-600 dark:text-orange-400 font-medium">{isAdmin ? 'مشرف' : 'موظف'}</p>
                </div>
                <Button
                  onClick={handleLogout}
                  variant="outline"
                  className="w-full flex items-center justify-center gap-2 mt-2"
                >
                  <LogOut className="w-4 h-4" />
                  <span>تسجيل الخروج</span>
                </Button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-gray-900 border-t dark:border-gray-800 mt-12 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-sm text-gray-600 dark:text-gray-400">
            © 2024 شركة صرح الإتقان المحدودة - جميع الحقوق محفوظة
          </p>
        </div>
      </footer>
    </div>
  );
}
