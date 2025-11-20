import React, { createContext, useContext, useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Loading } from '@/components/ui/loading';

/**
 * Context لإدارة المصادقة والمستخدم
 */
const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

/**
 * AuthProvider - مزود سياق المصادقة
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      setLoading(true);
      setError(null);
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    } catch (error) {
      console.error('Error loading user:', error);
      setError(error);
      // إعادة التوجيه لتسجيل الدخول في حالة الفشل
      if (error.status === 401) {
        base44.auth.redirectToLogin();
      }
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await base44.auth.logout();
      setUser(null);
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const hasRole = (role) => {
    return user?.role === role;
  };

  const hasPermission = (permission) => {
    // يمكن توسيع هذا ليشمل نظام صلاحيات أكثر تعقيداً
    if (user?.role === 'admin') return true;
    return user?.permissions?.includes(permission) || false;
  };

  const value = {
    user,
    loading,
    error,
    isAdmin: user?.role === 'admin',
    isEmployee: user?.role === 'employee',
    loadUser,
    logout,
    hasRole,
    hasPermission,
  };

  if (loading) {
    return <Loading fullScreen text="جاري التحقق من صلاحيات الدخول..." />;
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

/**
 * مكون لحماية المسارات بناءً على الصلاحيات
 */
export const ProtectedRoute = ({ 
  children, 
  requiredRole, 
  requiredPermission,
  fallback 
}) => {
  const { user, hasRole, hasPermission } = useAuth();

  // التحقق من الدور المطلوب
  if (requiredRole && !hasRole(requiredRole)) {
    return fallback || (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 to-yellow-50" dir="rtl">
        <div className="text-center max-w-md">
          <div className="text-6xl mb-4">🔒</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">غير مصرح</h2>
          <p className="text-gray-600">
            ليس لديك الصلاحيات اللازمة للوصول إلى هذه الصفحة.
          </p>
        </div>
      </div>
    );
  }

  // التحقق من الإذن المطلوب
  if (requiredPermission && !hasPermission(requiredPermission)) {
    return fallback || (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 to-yellow-50" dir="rtl">
        <div className="text-center max-w-md">
          <div className="text-6xl mb-4">🔒</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">غير مصرح</h2>
          <p className="text-gray-600">
            ليس لديك الصلاحيات اللازمة لعرض هذا المحتوى.
          </p>
        </div>
      </div>
    );
  }

  return children;
};

/**
 * مكون لعرض/إخفاء المحتوى بناءً على الصلاحيات
 */
export const Can = ({ 
  role, 
  permission, 
  children, 
  fallback = null 
}) => {
  const { hasRole, hasPermission } = useAuth();

  const canView = 
    (!role || hasRole(role)) && 
    (!permission || hasPermission(permission));

  return canView ? children : fallback;
};

export default AuthProvider;
