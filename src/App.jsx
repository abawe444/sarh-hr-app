import './App.css'
import Pages from "@/pages/index.jsx"
import { Toaster } from "@/components/ui/toaster"
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Suspense, useEffect } from 'react'
import ErrorBoundary from './components/ErrorBoundary'
import { initializeSampleData } from './db/sampleData'
import { ThemeProvider } from './contexts/ThemeContext'

// إعداد Query Client مع معالجة أفضل للأخطاء
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 دقائق
      cacheTime: 10 * 60 * 1000, // 10 دقائق
      onError: (error) => {
        console.error('خطأ في جلب البيانات:', error);
      },
    },
    mutations: {
      retry: 1,
      onError: (error) => {
        console.error('خطأ في تحديث البيانات:', error);
      },
    },
  },
});

function App() {
  // تهيئة البيانات التجريبية عند أول تحميل
  useEffect(() => {
    initializeSampleData();
  }, []);

  return (
    <ErrorBoundary>
      <ThemeProvider>
        <QueryClientProvider client={queryClient}>
          <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 to-yellow-50 dark:from-gray-900 dark:to-gray-800">
              <div className="text-center">
                <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-orange-600 mx-auto mb-4"></div>
                <p className="text-gray-600 dark:text-gray-300 text-lg font-medium">جاري تحميل التطبيق...</p>
              </div>
            </div>
          }>
            <Pages />
            <Toaster />
          </Suspense>
        </QueryClientProvider>
      </ThemeProvider>
    </ErrorBoundary>
  )
}

export default App 