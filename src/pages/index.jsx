import React, { Suspense, lazy } from 'react';
import Layout from "./Layout.jsx";
import { BrowserRouter as Router, Route, Routes, useLocation, Navigate } from 'react-router-dom';
import { AuthProvider, ProtectedRoute } from '@/contexts/AuthContext';
import { Loading } from '@/components/ui/loading';
import ErrorBoundary from '@/components/ErrorBoundary';

// Lazy loaded pages (code splitting per route)
const Dashboard = lazy(() => import('./Dashboard'));
const Employees = lazy(() => import('./Employees'));
const Tasks = lazy(() => import('./Tasks'));
const LeaveRequests = lazy(() => import('./LeaveRequests'));
const Salaries = lazy(() => import('./Salaries'));
const Profile = lazy(() => import('./Profile'));
const AttendanceMap = lazy(() => import('./AttendanceMapSimple'));
const WorkSchedules = lazy(() => import('./WorkSchedules'));
const WorkLocations = lazy(() => import('./WorkLocations'));
const CheckInOut = lazy(() => import('./CheckInOut'));
const AttendanceAnalytics = lazy(() => import('./AttendanceAnalytics'));
const Reports = lazy(() => import('./Reports'));
const DatabaseManagement = lazy(() => import('./DatabaseManagement'));
const Notifications = lazy(() => import('./Notifications'));

const PAGES = {
    
    Dashboard: Dashboard,
    
    Employees: Employees,
    
    Tasks: Tasks,
    
    LeaveRequests: LeaveRequests,
    
    Salaries: Salaries,
    
    Profile: Profile,
    
    AttendanceMap: AttendanceMap,
    
    WorkSchedules: WorkSchedules,
    
    WorkLocations: WorkLocations,
    
    CheckInOut: CheckInOut,
    
    AttendanceAnalytics: AttendanceAnalytics,
    
    Reports: Reports,
    
    DatabaseManagement: DatabaseManagement,
    
    Notifications: Notifications,
    
}

function _getCurrentPage(url) {
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }
    let urlLastPart = url.split('/').pop();
    if (urlLastPart.includes('?')) {
        urlLastPart = urlLastPart.split('?')[0];
    }

    const pageName = Object.keys(PAGES).find(page => page.toLowerCase() === urlLastPart.toLowerCase());
    return pageName || Object.keys(PAGES)[0];
}

// Create a wrapper component that uses useLocation inside the Router context
function PagesContent() {
    const location = useLocation();
    const currentPage = _getCurrentPage(location.pathname);
    
    return (
        <AuthProvider>
            <Layout currentPageName={currentPage}>
                <ErrorBoundary>
                    <Suspense fallback={<Loading fullScreen text="جاري تحميل الصفحة..." />}>
                        <Routes>
                            <Route path="/" element={<Dashboard />} />
                            <Route path="/Dashboard" element={<Dashboard />} />
                            
                            {/* صفحات المشتركة بين الأدمن والموظف */}
                            <Route path="/Profile" element={<Profile />} />
                            <Route path="/CheckInOut" element={<CheckInOut />} />
                            <Route path="/AttendanceMap" element={<AttendanceMap />} />
                            <Route path="/Tasks" element={<Tasks />} />
                            <Route path="/LeaveRequests" element={<LeaveRequests />} />
                            
                            {/* صفحات خاصة بالأدمن فقط */}
                            <Route 
                                path="/Employees" 
                                element={
                                    <ProtectedRoute requiredRole="admin">
                                        <Employees />
                                    </ProtectedRoute>
                                } 
                            />
                            <Route 
                                path="/Salaries" 
                                element={
                                    <ProtectedRoute requiredRole="admin">
                                        <Salaries />
                                    </ProtectedRoute>
                                } 
                            />
                            <Route 
                                path="/WorkSchedules" 
                                element={
                                    <ProtectedRoute requiredRole="admin">
                                        <WorkSchedules />
                                    </ProtectedRoute>
                                } 
                            />
                            <Route 
                                path="/WorkLocations" 
                                element={
                                    <ProtectedRoute requiredRole="admin">
                                        <WorkLocations />
                                    </ProtectedRoute>
                                } 
                            />
                            <Route 
                                path="/AttendanceAnalytics" 
                                element={
                                    <ProtectedRoute requiredRole="admin">
                                        <AttendanceAnalytics />
                                    </ProtectedRoute>
                                } 
                            />
                            <Route 
                                path="/Reports" 
                                element={
                                    <ProtectedRoute requiredRole="admin">
                                        <Reports />
                                    </ProtectedRoute>
                                } 
                            />
                            <Route 
                                path="/notifications" 
                                element={
                                    <ProtectedRoute>
                                        <Notifications />
                                    </ProtectedRoute>
                                } 
                            />
                            <Route 
                                path="/database" 
                                element={
                                    <ProtectedRoute requiredRole="admin">
                                        <DatabaseManagement />
                                    </ProtectedRoute>
                                } 
                            />
                            
                            {/* صفحة 404 */}
                            <Route path="*" element={<Navigate to="/" replace />} />
                        </Routes>
                    </Suspense>
                </ErrorBoundary>
            </Layout>
        </AuthProvider>
    );
}

export default function Pages() {
    return (
        <Router>
            <PagesContent />
        </Router>
    );
}