import { useEffect, useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { 
  FaTools, FaCalendar, FaClock, FaCheckCircle, FaSpinner 
} from 'react-icons/fa';

const EmployeeDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await api.get('/dashboard/employee');
      setDashboardData(response.data.data);
    } catch (error) {
      toast.error('Failed to load dashboard data');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <FaSpinner className="text-4xl text-primary-500 animate-spin" />
      </div>
    );
  }

  const { stats, assignedServices, todayAppointments } = dashboardData || {};

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-dark-800">Employee Dashboard</h1>
        <p className="text-dark-600 mt-1">Manage your assigned services and appointments</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="card bg-gradient-to-br from-primary-500 to-primary-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-primary-100 text-sm">Assigned Services</p>
              <p className="text-3xl font-bold mt-1">{stats?.assignedServicesCount || 0}</p>
            </div>
            <FaTools className="text-5xl text-primary-200" />
          </div>
        </div>

        <div className="card bg-gradient-to-br from-accent-500 to-accent-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-accent-100 text-sm">Today's Appointments</p>
              <p className="text-3xl font-bold mt-1">{stats?.todayAppointmentsCount || 0}</p>
            </div>
            <FaCalendar className="text-5xl text-accent-200" />
          </div>
        </div>

        <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm">Hours This Week</p>
              <p className="text-3xl font-bold mt-1">{stats?.totalHoursThisWeek || 0}</p>
            </div>
            <FaClock className="text-5xl text-green-200" />
          </div>
        </div>

        <div className="card bg-gradient-to-br from-purple-500 to-purple-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm">Completed</p>
              <p className="text-3xl font-bold mt-1">{stats?.completedServicesCount || 0}</p>
            </div>
            <FaCheckCircle className="text-5xl text-purple-200" />
          </div>
        </div>
      </div>

      {/* Services & Appointments */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-xl font-bold text-dark-800 mb-4">Assigned Services</h2>
          <div className="space-y-3">
            {assignedServices && assignedServices.length > 0 ? (
              assignedServices.map((service) => (
                <div key={service.id} className="border border-dark-200 rounded-lg p-4">
                  <h3 className="font-semibold text-dark-800">{service.title}</h3>
                  <p className="text-sm text-dark-600">
                    {service.vehicle?.make} {service.vehicle?.model}
                  </p>
                  <div className="mt-2">
                    <span className={`badge ${
                      service.priority === 'urgent' ? 'badge-danger' :
                      service.priority === 'high' ? 'badge-warning' : 'badge-info'
                    }`}>
                      {service.priority}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center py-8 text-dark-500">No assigned services</p>
            )}
          </div>
        </div>

        <div className="card">
          <h2 className="text-xl font-bold text-dark-800 mb-4">Today's Appointments</h2>
          <div className="space-y-3">
            {todayAppointments && todayAppointments.length > 0 ? (
              todayAppointments.map((appointment) => (
                <div key={appointment.id} className="border border-dark-200 rounded-lg p-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <FaClock className="text-primary-500" />
                    <span className="font-semibold">{appointment.scheduledTime}</span>
                  </div>
                  <p className="text-dark-700">
                    {appointment.vehicle?.make} {appointment.vehicle?.model}
                  </p>
                  <p className="text-sm text-dark-600">
                    Customer: {appointment.customer?.name}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-center py-8 text-dark-500">No appointments today</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeeDashboard;
