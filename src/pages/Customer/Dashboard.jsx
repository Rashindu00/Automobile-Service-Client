import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { 
  FaCar, FaTools, FaCalendar, FaCheckCircle, FaSpinner,
  FaPlus, FaArrowRight, FaClock
} from 'react-icons/fa';

const CustomerDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await api.get('/dashboard/customer');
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

  const { stats, activeServices, upcomingAppointments } = dashboardData || {};

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-dark-800">Dashboard</h1>
        <p className="text-dark-600 mt-1">Welcome back! Here's what's happening with your vehicles.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="card bg-gradient-to-br from-primary-500 to-primary-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-primary-100 text-sm">My Vehicles</p>
              <p className="text-3xl font-bold mt-1">{stats?.vehiclesCount || 0}</p>
            </div>
            <FaCar className="text-5xl text-primary-200" />
          </div>
        </div>

        <div className="card bg-gradient-to-br from-accent-500 to-accent-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-accent-100 text-sm">Active Services</p>
              <p className="text-3xl font-bold mt-1">{stats?.activeServicesCount || 0}</p>
            </div>
            <FaTools className="text-5xl text-accent-200" />
          </div>
        </div>

        <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm">Completed</p>
              <p className="text-3xl font-bold mt-1">{stats?.completedServicesCount || 0}</p>
            </div>
            <FaCheckCircle className="text-5xl text-green-200" />
          </div>
        </div>

        <div className="card bg-gradient-to-br from-purple-500 to-purple-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm">Appointments</p>
              <p className="text-3xl font-bold mt-1">{stats?.upcomingAppointmentsCount || 0}</p>
            </div>
            <FaCalendar className="text-5xl text-purple-200" />
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid md:grid-cols-3 gap-4 mb-8">
        <Link to="/customer/vehicles" className="card hover:shadow-lg transition-shadow group">
          <div className="flex items-center space-x-3">
            <div className="bg-primary-100 p-3 rounded-lg group-hover:bg-primary-200 transition-colors">
              <FaCar className="text-2xl text-primary-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-dark-800">Add Vehicle</h3>
              <p className="text-sm text-dark-600">Register a new vehicle</p>
            </div>
            <FaArrowRight className="text-primary-500" />
          </div>
        </Link>

        <Link to="/customer/appointments" className="card hover:shadow-lg transition-shadow group">
          <div className="flex items-center space-x-3">
            <div className="bg-accent-100 p-3 rounded-lg group-hover:bg-accent-200 transition-colors">
              <FaCalendar className="text-2xl text-accent-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-dark-800">Book Appointment</h3>
              <p className="text-sm text-dark-600">Schedule a service</p>
            </div>
            <FaArrowRight className="text-accent-500" />
          </div>
        </Link>

        <Link to="/customer/modifications" className="card hover:shadow-lg transition-shadow group">
          <div className="flex items-center space-x-3">
            <div className="bg-green-100 p-3 rounded-lg group-hover:bg-green-200 transition-colors">
              <FaTools className="text-2xl text-green-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-dark-800">Request Mod</h3>
              <p className="text-sm text-dark-600">Custom modifications</p>
            </div>
            <FaArrowRight className="text-green-500" />
          </div>
        </Link>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Active Services */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-dark-800">Active Services</h2>
            <Link to="/customer/services" className="text-sm text-primary-600 hover:text-primary-700 font-medium">
              View All
            </Link>
          </div>

          <div className="space-y-3">
            {activeServices && activeServices.length > 0 ? (
              activeServices.map((service) => (
                <div key={service.id} className="border border-dark-200 rounded-lg p-4 hover:border-primary-300 transition-colors">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="font-semibold text-dark-800">{service.title}</h3>
                      <p className="text-sm text-dark-600">
                        {service.vehicle?.make} {service.vehicle?.model} - {service.vehicle?.licensePlate}
                      </p>
                    </div>
                    <span className={`badge ${
                      service.status === 'in-progress' ? 'badge-info' :
                      service.status === 'pending' ? 'badge-warning' : 'badge-success'
                    }`}>
                      {service.status}
                    </span>
                  </div>
                  
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="text-dark-600">Progress</span>
                      <span className="font-medium text-dark-800">{service.progressPercentage}%</span>
                    </div>
                    <div className="w-full bg-dark-200 rounded-full h-2">
                      <div 
                        className="bg-gradient-to-r from-primary-500 to-accent-500 h-2 rounded-full transition-all"
                        style={{ width: `${service.progressPercentage}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-dark-500">
                <FaTools className="text-4xl mx-auto mb-2 opacity-50" />
                <p>No active services</p>
              </div>
            )}
          </div>
        </div>

        {/* Upcoming Appointments */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-dark-800">Upcoming Appointments</h2>
            <Link to="/customer/appointments" className="text-sm text-primary-600 hover:text-primary-700 font-medium">
              View All
            </Link>
          </div>

          <div className="space-y-3">
            {upcomingAppointments && upcomingAppointments.length > 0 ? (
              upcomingAppointments.map((appointment) => (
                <div key={appointment.id} className="border border-dark-200 rounded-lg p-4 hover:border-primary-300 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <FaCalendar className="text-primary-500" />
                        <span className="font-semibold text-dark-800">
                          {new Date(appointment.scheduledDate).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex items-center space-x-2 text-sm text-dark-600 mb-2">
                        <FaClock className="text-dark-400" />
                        <span>{appointment.scheduledTime}</span>
                      </div>
                      <p className="text-sm text-dark-700">
                        {appointment.vehicle?.make} {appointment.vehicle?.model}
                      </p>
                      <p className="text-xs text-dark-500 capitalize">
                        {appointment.serviceType.replace(/-/g, ' ')}
                      </p>
                    </div>
                    <span className="badge badge-primary">
                      {appointment.status}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-dark-500">
                <FaCalendar className="text-4xl mx-auto mb-2 opacity-50" />
                <p>No upcoming appointments</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerDashboard;
