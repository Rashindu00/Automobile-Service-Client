import { useEffect, useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { 
  FaUsers, FaCar, FaTools, FaDollarSign, FaUserTie,
  FaSpinner, FaChartLine, FaClipboardList, FaCalendar, FaWrench
} from 'react-icons/fa';
import { Link } from 'react-router-dom';

const AdminDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await api.get('/dashboard/admin');
      setDashboardData(response.data.data);
    } catch (error) {
      toast.error('Failed to load dashboard data');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'badge-warning',
      'in-progress': 'badge-primary',
      completed: 'badge-success',
      'on-hold': 'badge-secondary',
      cancelled: 'badge-danger'
    };
    return colors[status] || 'badge-secondary';
  };

  const getPriorityColor = (priority) => {
    const colors = {
      urgent: 'badge-danger',
      high: 'badge-warning',
      medium: 'badge-info',
      low: 'badge-secondary'
    };
    return colors[priority] || 'badge-secondary';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <FaSpinner className="text-4xl text-primary-500 animate-spin" />
      </div>
    );
  }

  const { stats, recentServices } = dashboardData || {};

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-dark-800">Admin Dashboard</h1>
        <p className="text-dark-600 mt-1">System overview and management</p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
        {/* Total Customers */}
        <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-blue-100 text-sm font-medium">Customers</p>
              <h3 className="text-3xl font-bold">{stats?.totalCustomers || 0}</h3>
            </div>
            <div className="bg-white bg-opacity-20 p-3 rounded-lg">
              <FaUsers className="text-2xl" />
            </div>
          </div>
          <Link to="/admin/users?role=customer" className="text-blue-100 text-sm hover:text-white">
            View all →
          </Link>
        </div>

        {/* Total Employees */}
        <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-green-100 text-sm font-medium">Employees</p>
              <h3 className="text-3xl font-bold">{stats?.totalEmployees || 0}</h3>
            </div>
            <div className="bg-white bg-opacity-20 p-3 rounded-lg">
              <FaUserTie className="text-2xl" />
            </div>
          </div>
          <Link to="/admin/users?role=employee" className="text-green-100 text-sm hover:text-white">
            View all →
          </Link>
        </div>

        {/* Total Vehicles */}
        <div className="card bg-gradient-to-br from-purple-500 to-purple-600 text-white">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-purple-100 text-sm font-medium">Vehicles</p>
              <h3 className="text-3xl font-bold">{stats?.totalVehicles || 0}</h3>
            </div>
            <div className="bg-white bg-opacity-20 p-3 rounded-lg">
              <FaCar className="text-2xl" />
            </div>
          </div>
          <p className="text-purple-100 text-sm">Registered</p>
        </div>

        {/* Active Services */}
        <div className="card bg-gradient-to-br from-orange-500 to-orange-600 text-white">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-orange-100 text-sm font-medium">Active Services</p>
              <h3 className="text-3xl font-bold">{stats?.activeServices || 0}</h3>
            </div>
            <div className="bg-white bg-opacity-20 p-3 rounded-lg">
              <FaTools className="text-2xl" />
            </div>
          </div>
          <Link to="/admin/services" className="text-orange-100 text-sm hover:text-white">
            Manage →
          </Link>
        </div>

        {/* Total Revenue */}
        <div className="card bg-gradient-to-br from-emerald-500 to-emerald-600 text-white">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-emerald-100 text-sm font-medium">Total Revenue</p>
              <h3 className="text-2xl font-bold">${parseFloat(stats?.totalRevenue || 0).toLocaleString()}</h3>
            </div>
            <div className="bg-white bg-opacity-20 p-3 rounded-lg">
              <FaDollarSign className="text-2xl" />
            </div>
          </div>
          <Link to="/admin/analytics" className="text-emerald-100 text-sm hover:text-white">
            View reports →
          </Link>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <Link 
          to="/admin/users" 
          className="card hover:shadow-lg transition-shadow cursor-pointer border-2 border-transparent hover:border-primary-500"
        >
          <div className="flex items-center space-x-3">
            <div className="bg-primary-100 p-3 rounded-lg">
              <FaUsers className="text-2xl text-primary-600" />
            </div>
            <div>
              <h3 className="font-bold text-dark-800">User Management</h3>
              <p className="text-sm text-dark-600">Manage users & roles</p>
            </div>
          </div>
        </Link>

        <Link 
          to="/admin/services" 
          className="card hover:shadow-lg transition-shadow cursor-pointer border-2 border-transparent hover:border-accent-500"
        >
          <div className="flex items-center space-x-3">
            <div className="bg-accent-100 p-3 rounded-lg">
              <FaClipboardList className="text-2xl text-accent-600" />
            </div>
            <div>
              <h3 className="font-bold text-dark-800">Service Assignment</h3>
              <p className="text-sm text-dark-600">Assign to employees</p>
            </div>
          </div>
        </Link>

        <Link 
          to="/admin/appointments" 
          className="card hover:shadow-lg transition-shadow cursor-pointer border-2 border-transparent hover:border-purple-500"
        >
          <div className="flex items-center space-x-3">
            <div className="bg-purple-100 p-3 rounded-lg">
              <FaCalendar className="text-2xl text-purple-600" />
            </div>
            <div>
              <h3 className="font-bold text-dark-800">Appointments</h3>
              <p className="text-sm text-dark-600">View all bookings</p>
            </div>
          </div>
        </Link>

        <Link 
          to="/admin/modifications" 
          className="card hover:shadow-lg transition-shadow cursor-pointer border-2 border-transparent hover:border-orange-500"
        >
          <div className="flex items-center space-x-3">
            <div className="bg-orange-100 p-3 rounded-lg">
              <FaWrench className="text-2xl text-orange-600" />
            </div>
            <div>
              <h3 className="font-bold text-dark-800">Modifications</h3>
              <p className="text-sm text-dark-600">Review requests</p>
            </div>
          </div>
        </Link>

        <Link 
          to="/admin/analytics" 
          className="card hover:shadow-lg transition-shadow cursor-pointer border-2 border-transparent hover:border-green-500"
        >
          <div className="flex items-center space-x-3">
            <div className="bg-green-100 p-3 rounded-lg">
              <FaChartLine className="text-2xl text-green-600" />
            </div>
            <div>
              <h3 className="font-bold text-dark-800">Analytics</h3>
              <p className="text-sm text-dark-600">View reports & charts</p>
            </div>
          </div>
        </Link>
      </div>

      {/* Recent Services */}
      <div className="card">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-dark-800">Recent Services</h2>
          <Link to="/admin/services" className="text-primary-600 hover:text-primary-700 text-sm font-medium">
            View All →
          </Link>
        </div>

        {recentServices && recentServices.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-dark-100">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-dark-700 uppercase tracking-wider">
                    Vehicle
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-dark-700 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-dark-700 uppercase tracking-wider">
                    Service Type
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-dark-700 uppercase tracking-wider">
                    Assigned To
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-dark-700 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-dark-700 uppercase tracking-wider">
                    Priority
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-dark-700 uppercase tracking-wider">
                    Cost
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-dark-200">
                {recentServices.map((service) => (
                  <tr key={service.id} className="hover:bg-dark-50">
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-dark-800">
                      {service.vehicle?.make} {service.vehicle?.model}
                      <div className="text-xs text-dark-500">{service.vehicle?.licensePlate}</div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-dark-800">
                      {service.customer?.name}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-dark-700 capitalize">
                      {service.serviceType.replace('-', ' ')}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-dark-700">
                      {service.assignedEmployee?.name || (
                        <span className="text-dark-400 italic">Unassigned</span>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`badge ${getStatusColor(service.status)}`}>
                        {service.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`badge ${getPriorityColor(service.priority)}`}>
                        {service.priority}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-dark-800 font-medium">
                      ${parseFloat(service.costTotal || 0).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12">
            <FaTools className="text-6xl text-dark-300 mx-auto mb-4" />
            <p className="text-dark-600">No recent services</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;