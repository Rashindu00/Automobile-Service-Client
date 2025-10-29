import { useEffect, useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { 
  FaChartLine, FaChartPie, FaUsers, FaCar, FaTools, 
  FaDollarSign, FaCalendar, FaSpinner, FaDownload,
  FaTrophy, FaClock
} from 'react-icons/fa';

const Analytics = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalCustomers: 0,
    totalEmployees: 0,
    totalVehicles: 0,
    activeServices: 0
  });
  const [services, setServices] = useState([]);
  const [timeLogs, setTimeLogs] = useState([]);
  const [dateRange, setDateRange] = useState('month');

  useEffect(() => {
    fetchAnalytics();
  }, [dateRange]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      
      const [dashboardRes, servicesRes, timeLogsRes] = await Promise.all([
        api.get('/dashboard/admin'),
        api.get('/services'),
        api.get('/timelogs')
      ]);

      setStats(dashboardRes.data.data);
      setServices(servicesRes.data.data);
      setTimeLogs(timeLogsRes.data.data);
    } catch (error) {
      toast.error('Failed to load analytics');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // Service Status Distribution
  const getServiceStatusData = () => {
    const statusCount = services.reduce((acc, service) => {
      acc[service.status] = (acc[service.status] || 0) + 1;
      return acc;
    }, {});

    return Object.entries(statusCount).map(([status, count]) => ({
      status,
      count,
      percentage: ((count / services.length) * 100).toFixed(1)
    }));
  };

  // Service Type Distribution
  const getServiceTypeData = () => {
    const typeCount = services.reduce((acc, service) => {
      acc[service.serviceType] = (acc[service.serviceType] || 0) + 1;
      return acc;
    }, {});

    return Object.entries(typeCount)
      .map(([type, count]) => ({
        type,
        count,
        percentage: ((count / services.length) * 100).toFixed(1)
      }))
      .sort((a, b) => b.count - a.count);
  };

  // Revenue by Month
  const getRevenueByMonth = () => {
    const now = new Date();
    const months = [];
    
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({
        month: date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
        revenue: 0
      });
    }

    services.forEach(service => {
      if (service.status === 'completed' && service.totalCost) {
        const serviceDate = new Date(service.completedAt || service.createdAt);
        const monthKey = serviceDate.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
        const monthData = months.find(m => m.month === monthKey);
        if (monthData) {
          monthData.revenue += parseFloat(service.totalCost);
        }
      }
    });

    return months;
  };

  // Top Employees by Revenue
  const getTopEmployees = () => {
    const employeeRevenue = {};

    services.forEach(service => {
      if (service.status === 'completed' && service.assignedEmployee && service.totalCost) {
        const empId = service.assignedEmployee.id;
        if (!employeeRevenue[empId]) {
          employeeRevenue[empId] = {
            name: service.assignedEmployee.name,
            specialization: service.assignedEmployee.specialization,
            revenue: 0,
            servicesCompleted: 0
          };
        }
        employeeRevenue[empId].revenue += parseFloat(service.totalCost);
        employeeRevenue[empId].servicesCompleted += 1;
      }
    });

    return Object.values(employeeRevenue)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
  };

  // Top Customers by Spending
  const getTopCustomers = () => {
    const customerSpending = {};

    services.forEach(service => {
      if (service.status === 'completed' && service.customer && service.totalCost) {
        const custId = service.customer.id;
        if (!customerSpending[custId]) {
          customerSpending[custId] = {
            name: service.customer.name,
            email: service.customer.email,
            totalSpent: 0,
            servicesCount: 0
          };
        }
        customerSpending[custId].totalSpent += parseFloat(service.totalCost);
        customerSpending[custId].servicesCount += 1;
      }
    });

    return Object.values(customerSpending)
      .sort((a, b) => b.totalSpent - a.totalSpent)
      .slice(0, 5);
  };

  // Average Service Completion Time
  const getAverageCompletionTime = () => {
    const completedServices = services.filter(s => s.status === 'completed' && s.completedAt);
    
    if (completedServices.length === 0) return 0;

    const totalHours = completedServices.reduce((sum, service) => {
      const created = new Date(service.createdAt);
      const completed = new Date(service.completedAt);
      const hours = (completed - created) / (1000 * 60 * 60);
      return sum + hours;
    }, 0);

    return (totalHours / completedServices.length).toFixed(1);
  };

  const statusColors = {
    pending: 'bg-yellow-500',
    'in-progress': 'bg-blue-500',
    completed: 'bg-green-500',
    'on-hold': 'bg-gray-500',
    cancelled: 'bg-red-500'
  };

  const handleExportReport = () => {
    toast.success('Report export feature coming soon!');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <FaSpinner className="text-4xl text-primary-500 animate-spin" />
      </div>
    );
  }

  const statusData = getServiceStatusData();
  const typeData = getServiceTypeData();
  const revenueData = getRevenueByMonth();
  const topEmployees = getTopEmployees();
  const topCustomers = getTopCustomers();
  const avgCompletionTime = getAverageCompletionTime();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-dark-800">Analytics & Reports</h1>
          <p className="text-dark-600 mt-1">Business insights and performance metrics</p>
        </div>
        <button
          onClick={handleExportReport}
          className="btn-primary flex items-center space-x-2"
        >
          <FaDownload />
          <span>Export Report</span>
        </button>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
        <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Total Revenue</p>
              <p className="text-2xl font-bold mt-1">${parseFloat(stats.totalRevenue).toFixed(2)}</p>
            </div>
            <FaDollarSign className="text-4xl opacity-80" />
          </div>
        </div>

        <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Total Customers</p>
              <p className="text-2xl font-bold mt-1">{stats.totalCustomers}</p>
            </div>
            <FaUsers className="text-4xl opacity-80" />
          </div>
        </div>

        <div className="card bg-gradient-to-br from-purple-500 to-purple-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Total Vehicles</p>
              <p className="text-2xl font-bold mt-1">{stats.totalVehicles}</p>
            </div>
            <FaCar className="text-4xl opacity-80" />
          </div>
        </div>

        <div className="card bg-gradient-to-br from-orange-500 to-orange-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Active Services</p>
              <p className="text-2xl font-bold mt-1">{stats.activeServices}</p>
            </div>
            <FaTools className="text-4xl opacity-80" />
          </div>
        </div>

        <div className="card bg-gradient-to-br from-teal-500 to-teal-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Avg. Time (hrs)</p>
              <p className="text-2xl font-bold mt-1">{avgCompletionTime}</p>
            </div>
            <FaClock className="text-4xl opacity-80" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Revenue Trend */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-dark-800 flex items-center space-x-2">
              <FaChartLine className="text-primary-500" />
              <span>Revenue Trend (Last 6 Months)</span>
            </h2>
          </div>
          
          <div className="space-y-3">
            {revenueData.map((data, index) => (
              <div key={index}>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-medium text-dark-700">{data.month}</span>
                  <span className="text-sm font-bold text-primary-600">
                    ${data.revenue.toFixed(2)}
                  </span>
                </div>
                <div className="w-full bg-dark-200 rounded-full h-2">
                  <div
                    className="bg-primary-500 h-2 rounded-full transition-all duration-500"
                    style={{ 
                      width: `${Math.min(100, (data.revenue / Math.max(...revenueData.map(d => d.revenue))) * 100)}%` 
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Service Status Distribution */}
        <div className="card">
          <h2 className="text-xl font-bold text-dark-800 mb-4 flex items-center space-x-2">
            <FaChartPie className="text-secondary-500" />
            <span>Service Status Distribution</span>
          </h2>
          
          <div className="space-y-3">
            {statusData.map((data, index) => (
              <div key={index}>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-medium text-dark-700 capitalize">{data.status}</span>
                  <span className="text-sm font-bold text-dark-800">
                    {data.count} ({data.percentage}%)
                  </span>
                </div>
                <div className="w-full bg-dark-200 rounded-full h-2">
                  <div
                    className={`${statusColors[data.status]} h-2 rounded-full transition-all duration-500`}
                    style={{ width: `${data.percentage}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Service Types */}
      <div className="card mb-6">
        <h2 className="text-xl font-bold text-dark-800 mb-4">Service Type Distribution</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {typeData.slice(0, 8).map((data, index) => (
            <div key={index} className="bg-dark-50 rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-primary-600">{data.count}</p>
              <p className="text-sm text-dark-600 capitalize mt-1">{data.type.replace('-', ' ')}</p>
              <p className="text-xs text-dark-500">{data.percentage}%</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Employees */}
        <div className="card">
          <h2 className="text-xl font-bold text-dark-800 mb-4 flex items-center space-x-2">
            <FaTrophy className="text-yellow-500" />
            <span>Top Performing Employees</span>
          </h2>
          
          {topEmployees.length > 0 ? (
            <div className="space-y-3">
              {topEmployees.map((employee, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-dark-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-white ${
                      index === 0 ? 'bg-yellow-500' : 
                      index === 1 ? 'bg-gray-400' : 
                      index === 2 ? 'bg-orange-600' : 'bg-blue-500'
                    }`}>
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium text-dark-800">{employee.name}</p>
                      <p className="text-xs text-dark-500 capitalize">{employee.specialization}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-green-600">${employee.revenue.toFixed(2)}</p>
                    <p className="text-xs text-dark-500">{employee.servicesCompleted} services</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-dark-500 py-8">No data available</p>
          )}
        </div>

        {/* Top Customers */}
        <div className="card">
          <h2 className="text-xl font-bold text-dark-800 mb-4 flex items-center space-x-2">
            <FaTrophy className="text-blue-500" />
            <span>Top Customers by Spending</span>
          </h2>
          
          {topCustomers.length > 0 ? (
            <div className="space-y-3">
              {topCustomers.map((customer, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-dark-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-white ${
                      index === 0 ? 'bg-yellow-500' : 
                      index === 1 ? 'bg-gray-400' : 
                      index === 2 ? 'bg-orange-600' : 'bg-blue-500'
                    }`}>
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium text-dark-800">{customer.name}</p>
                      <p className="text-xs text-dark-500">{customer.email}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-green-600">${customer.totalSpent.toFixed(2)}</p>
                    <p className="text-xs text-dark-500">{customer.servicesCount} services</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-dark-500 py-8">No data available</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Analytics;