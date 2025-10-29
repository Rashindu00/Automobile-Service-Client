import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuthStore } from './store/authStore';
import { useEffect } from 'react';
import socketService from './services/socket';

// Pages
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import CustomerDashboard from './pages/Customer/Dashboard';
import EmployeeDashboard from './pages/Employee/Dashboard';
import VehicleList from './pages/Customer/VehicleList';
import ServiceList from './pages/Customer/ServiceList';
import AppointmentBooking from './pages/Customer/AppointmentBooking';
import ModificationRequest from './pages/Customer/ModificationRequest';
import TimeLogging from './pages/Employee/TimeLogging';
import AdminDashboard from './pages/Admin/Dashboard';
import UserManagement from './pages/Admin/UserManagement';
import ServiceAssignment from './pages/Admin/ServiceAssignment';
import Analytics from './pages/Admin/Analytics';
import Appointments from './pages/Admin/Appointments';
import AdminModifications from './pages/Admin/Modifications';
import Landing from './pages/Landing';

// Components
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';

function App() {
  const { user } = useAuthStore();

  // Initialize Socket.io connection when user logs in
  useEffect(() => {
    if (user) {
      socketService.connect(user.id, user.role);
    } else {
      socketService.disconnect();
    }

    // Cleanup on unmount
    return () => {
      socketService.disconnect();
    };
  }, [user]);

  return (
    <Router>
      <div className="min-h-screen bg-dark-50">
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: '#fff',
              color: '#1e293b',
            },
            success: {
              iconTheme: {
                primary: '#10b981',
                secondary: '#fff',
              },
            },
            error: {
              iconTheme: {
                primary: '#ef4444',
                secondary: '#fff',
              },
            },
          }}
        />
        
        {user && <Navbar />}
        
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={user ? <Navigate to={`/${user.role}/dashboard`} /> : <Landing />} />
          <Route path="/login" element={!user ? <Login /> : <Navigate to={`/${user.role}/dashboard`} />} />
          <Route path="/register" element={!user ? <Register /> : <Navigate to={`/${user.role}/dashboard`} />} />

          {/* Customer Routes */}
          <Route path="/customer/dashboard" element={
            <ProtectedRoute role="customer">
              <CustomerDashboard />
            </ProtectedRoute>
          } />
          <Route path="/customer/vehicles" element={
            <ProtectedRoute role="customer">
              <VehicleList />
            </ProtectedRoute>
          } />
          <Route path="/customer/services" element={
            <ProtectedRoute role="customer">
              <ServiceList />
            </ProtectedRoute>
          } />
          <Route path="/customer/appointments" element={
            <ProtectedRoute role="customer">
              <AppointmentBooking />
            </ProtectedRoute>
          } />
          <Route path="/customer/modifications" element={
            <ProtectedRoute role="customer">
              <ModificationRequest />
            </ProtectedRoute>
          } />

          {/* Employee Routes */}
          <Route path="/employee/dashboard" element={
            <ProtectedRoute role="employee">
              <EmployeeDashboard />
            </ProtectedRoute>
          } />
          <Route path="/employee/services" element={
            <ProtectedRoute role="employee">
              <ServiceList />
            </ProtectedRoute>
          } />
          <Route path="/employee/time-logging" element={
            <ProtectedRoute role="employee">
              <TimeLogging />
            </ProtectedRoute>
          } />

          {/* Admin Routes */}
          <Route path="/admin/dashboard" element={
            <ProtectedRoute role="admin">
              <AdminDashboard />
            </ProtectedRoute>
          } />
          <Route path="/admin/users" element={
            <ProtectedRoute role="admin">
              <UserManagement />
            </ProtectedRoute>
          } />
          <Route path="/admin/services" element={
            <ProtectedRoute role="admin">
              <ServiceAssignment />
            </ProtectedRoute>
          } />
          <Route path="/admin/appointments" element={
            <ProtectedRoute role="admin">
              <Appointments />
            </ProtectedRoute>
          } />
          <Route path="/admin/modifications" element={
            <ProtectedRoute role="admin">
              <AdminModifications />
            </ProtectedRoute>
          } />
          <Route path="/admin/analytics" element={
            <ProtectedRoute role="admin">
              <Analytics />
            </ProtectedRoute>
          } />

          {/* Catch all */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
