import { useEffect, useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { 
  FaTools, FaUserTie, FaSearch, FaEdit, FaCheckCircle,
  FaSpinner, FaCar, FaUser, FaClock
} from 'react-icons/fa';

const ServiceAssignment = () => {
  const [services, setServices] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterAssignment, setFilterAssignment] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedService, setSelectedService] = useState(null);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assignedEmployeeId, setAssignedEmployeeId] = useState('');

  useEffect(() => {
    fetchData();
  }, [filterStatus, filterAssignment]);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Fetch all services (admin can see all)
      let serviceUrl = '/services';
      if (filterStatus !== 'all') {
        serviceUrl += `?status=${filterStatus}`;
      }
      
      const [servicesRes, employeesRes] = await Promise.all([
        api.get(serviceUrl),
        api.get('/users/employees')
      ]);

      let servicesData = servicesRes.data.data;

      // Filter by assignment status
      if (filterAssignment === 'assigned') {
        servicesData = servicesData.filter(s => s.assignedEmployeeId);
      } else if (filterAssignment === 'unassigned') {
        servicesData = servicesData.filter(s => !s.assignedEmployeeId);
      }

      setServices(servicesData);
      setEmployees(employeesRes.data.data);
    } catch (error) {
      toast.error('Failed to load data');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleAssignService = (service) => {
    setSelectedService(service);
    setAssignedEmployeeId(service.assignedEmployeeId || '');
    setShowAssignModal(true);
  };

  const handleSubmitAssignment = async (e) => {
    e.preventDefault();

    if (!assignedEmployeeId) {
      toast.error('Please select an employee');
      return;
    }

    try {
      await api.put(`/services/${selectedService.id}`, {
        assignedEmployeeId
      });
      
      toast.success('Service assigned successfully!');
      setShowAssignModal(false);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to assign service');
      console.error(error);
    }
  };

  const filteredServices = services.filter(service => {
    const matchesSearch = 
      service.vehicle?.make?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      service.vehicle?.model?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      service.vehicle?.licensePlate?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      service.customer?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      service.serviceType?.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesSearch;
  });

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

  const getEmployeeWorkload = (employeeId) => {
    return services.filter(s => 
      s.assignedEmployeeId === employeeId && 
      (s.status === 'pending' || s.status === 'in-progress')
    ).length;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <FaSpinner className="text-4xl text-primary-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-dark-800">Service Assignment</h1>
        <p className="text-dark-600 mt-1">Assign services to employees</p>
      </div>

      {/* Employee Workload Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        {employees.slice(0, 4).map((employee) => {
          const workload = getEmployeeWorkload(employee.id);
          return (
            <div key={employee.id} className="card bg-gradient-to-br from-blue-50 to-blue-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-dark-600">{employee.name}</p>
                  <p className="text-xs text-dark-500 capitalize">{employee.specialization}</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-primary-600">{workload}</p>
                  <p className="text-xs text-dark-500">Active</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div className="card mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-dark-700 mb-1">
              Search Services
            </label>
            <div className="relative">
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-dark-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by vehicle, customer..."
                className="input-field pl-10"
              />
            </div>
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-sm font-medium text-dark-700 mb-1">
              Filter by Status
            </label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="input-field"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="on-hold">On Hold</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          {/* Assignment Filter */}
          <div>
            <label className="block text-sm font-medium text-dark-700 mb-1">
              Assignment Status
            </label>
            <select
              value={filterAssignment}
              onChange={(e) => setFilterAssignment(e.target.value)}
              className="input-field"
            >
              <option value="all">All Services</option>
              <option value="assigned">Assigned</option>
              <option value="unassigned">Unassigned</option>
            </select>
          </div>
        </div>

        <div className="mt-4 text-sm text-dark-600">
          Showing {filteredServices.length} of {services.length} services
        </div>
      </div>

      {/* Services Table */}
      <div className="card">
        {filteredServices.length > 0 ? (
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
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-dark-700 uppercase tracking-wider">
                    Priority
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-dark-700 uppercase tracking-wider">
                    Assigned To
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-dark-700 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-dark-200">
                {filteredServices.map((service) => (
                  <tr key={service.id} className="hover:bg-dark-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center space-x-2">
                        <FaCar className="text-primary-500" />
                        <div>
                          <div className="text-sm font-medium text-dark-800">
                            {service.vehicle?.make} {service.vehicle?.model}
                          </div>
                          <div className="text-xs text-dark-500">{service.vehicle?.licensePlate}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center space-x-2">
                        <FaUser className="text-dark-400 text-xs" />
                        <span className="text-sm text-dark-800">{service.customer?.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-dark-700 capitalize">
                      {service.serviceType.replace('-', ' ')}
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
                    <td className="px-4 py-3 text-sm text-dark-700">
                      {service.assignedEmployee ? (
                        <div className="flex items-center space-x-2">
                          <FaUserTie className="text-primary-500" />
                          <div>
                            <div className="font-medium">{service.assignedEmployee.name}</div>
                            <div className="text-xs text-dark-500 capitalize">
                              {service.assignedEmployee.specialization}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <span className="text-red-500 italic font-medium">Unassigned</span>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm">
                      <button
                        onClick={() => handleAssignService(service)}
                        className="btn-primary text-sm py-1 px-3 flex items-center space-x-1"
                      >
                        <FaEdit className="text-xs" />
                        <span>{service.assignedEmployee ? 'Reassign' : 'Assign'}</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12">
            <FaTools className="text-6xl text-dark-300 mx-auto mb-4" />
            <p className="text-dark-600">No services found</p>
          </div>
        )}
      </div>

      {/* Assign Modal */}
      {showAssignModal && selectedService && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full">
            <div className="bg-white border-b border-dark-200 px-6 py-4 flex justify-between items-center rounded-t-lg">
              <h2 className="text-2xl font-bold text-dark-800">Assign Service</h2>
              <button
                onClick={() => setShowAssignModal(false)}
                className="text-dark-500 hover:text-dark-700 text-3xl"
              >
                ×
              </button>
            </div>

            <div className="p-6">
              {/* Service Info */}
              <div className="bg-dark-50 p-4 rounded-lg mb-6">
                <h3 className="font-bold text-dark-800 mb-2">Service Details</h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-dark-600">Vehicle:</span>
                    <span className="ml-2 font-medium text-dark-800">
                      {selectedService.vehicle?.make} {selectedService.vehicle?.model}
                    </span>
                  </div>
                  <div>
                    <span className="text-dark-600">Customer:</span>
                    <span className="ml-2 font-medium text-dark-800">
                      {selectedService.customer?.name}
                    </span>
                  </div>
                  <div>
                    <span className="text-dark-600">Service Type:</span>
                    <span className="ml-2 font-medium text-dark-800 capitalize">
                      {selectedService.serviceType.replace('-', ' ')}
                    </span>
                  </div>
                  <div>
                    <span className="text-dark-600">Priority:</span>
                    <span className={`ml-2 badge ${getPriorityColor(selectedService.priority)}`}>
                      {selectedService.priority}
                    </span>
                  </div>
                </div>
              </div>

              {/* Assignment Form */}
              <form onSubmit={handleSubmitAssignment}>
                <div className="mb-6">
                  <label className="block text-sm font-medium text-dark-700 mb-2">
                    Select Employee *
                  </label>
                  <select
                    value={assignedEmployeeId}
                    onChange={(e) => setAssignedEmployeeId(e.target.value)}
                    required
                    className="input-field"
                  >
                    <option value="">Choose an employee...</option>
                    {employees.map((employee) => {
                      const workload = getEmployeeWorkload(employee.id);
                      return (
                        <option key={employee.id} value={employee.id}>
                          {employee.name} - {employee.specialization} (Current workload: {workload})
                        </option>
                      );
                    })}
                  </select>
                </div>

                {/* Employee Details */}
                {assignedEmployeeId && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                    {(() => {
                      const selectedEmployee = employees.find(e => e.id === assignedEmployeeId);
                      const workload = getEmployeeWorkload(assignedEmployeeId);
                      return (
                        <div>
                          <p className="text-sm font-medium text-blue-900 mb-2">Selected Employee Info:</p>
                          <div className="grid grid-cols-2 gap-2 text-sm text-blue-800">
                            <div>Name: {selectedEmployee?.name}</div>
                            <div>Specialization: {selectedEmployee?.specialization}</div>
                            <div>Current Workload: {workload} active service(s)</div>
                            <div>Hourly Rate: ${parseFloat(selectedEmployee?.hourlyRate || 0).toFixed(2)}</div>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                )}

                <div className="flex space-x-3">
                  <button
                    type="button"
                    onClick={() => setShowAssignModal(false)}
                    className="flex-1 btn-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 btn-primary flex items-center justify-center space-x-2"
                  >
                    <FaCheckCircle />
                    <span>Assign Service</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ServiceAssignment;