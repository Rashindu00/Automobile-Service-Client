import { useEffect, useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { 
  FaCalendar, FaSearch, FaSpinner, FaCar, FaUser,
  FaClock, FaCheckCircle, FaTimesCircle, FaEdit, FaUserTie
} from 'react-icons/fa';

const Appointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [assignedEmployeeId, setAssignedEmployeeId] = useState('');

  useEffect(() => {
    fetchAppointments();
    fetchEmployees();
  }, [filterStatus]);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      
      let url = '/appointments';
      if (filterStatus !== 'all') {
        url += `?status=${filterStatus}`;
      }
      
      const response = await api.get(url);
      setAppointments(response.data.data);
    } catch (error) {
      toast.error('Failed to load appointments');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployees = async () => {
    try {
      const response = await api.get('/users/employees');
      setEmployees(response.data.data);
    } catch (error) {
      console.error('Failed to load employees:', error);
    }
  };

  const handleAssignEmployee = (appointment) => {
    setSelectedAppointment(appointment);
    setAssignedEmployeeId(appointment.assignedEmployeeId || '');
    setShowAssignModal(true);
  };

  const handleSubmitAssignment = async (e) => {
    e.preventDefault();

    try {
      await api.patch(`/appointments/${selectedAppointment.id}/status`, {
        assignedEmployeeId: assignedEmployeeId || null
      });
      
      toast.success('Employee assigned successfully!');
      setShowAssignModal(false);
      fetchAppointments();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to assign employee');
      console.error(error);
    }
  };

  const handleUpdateStatus = async (appointmentId, newStatus) => {
    try {
      await api.patch(`/appointments/${appointmentId}/status`, {
        status: newStatus
      });
      
      toast.success('Appointment status updated successfully!');
      fetchAppointments();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update status');
      console.error(error);
    }
  };

  const filteredAppointments = appointments.filter(appointment => {
    const matchesSearch = 
      appointment.customer?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      appointment.vehicle?.make?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      appointment.vehicle?.model?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      appointment.vehicle?.licensePlate?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = filterType === 'all' || appointment.serviceType === filterType;
    
    return matchesSearch && matchesType;
  });

  const getStatusColor = (status) => {
    const colors = {
      scheduled: 'badge-primary',
      confirmed: 'badge-success',
      completed: 'badge-success',
      cancelled: 'badge-danger'
    };
    return colors[status] || 'badge-secondary';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTime = (timeString) => {
    return timeString ? timeString.substring(0, 5) : 'N/A';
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
        <h1 className="text-3xl font-bold text-dark-800">Appointments Management</h1>
        <p className="text-dark-600 mt-1">View and manage all customer appointments</p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="card bg-gradient-to-br from-blue-50 to-blue-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-dark-600">Total</p>
              <p className="text-2xl font-bold text-primary-600">{appointments.length}</p>
            </div>
            <FaCalendar className="text-3xl text-primary-500 opacity-70" />
          </div>
        </div>

        <div className="card bg-gradient-to-br from-green-50 to-green-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-dark-600">Confirmed</p>
              <p className="text-2xl font-bold text-green-600">
                {appointments.filter(a => a.status === 'confirmed').length}
              </p>
            </div>
            <FaCheckCircle className="text-3xl text-green-500 opacity-70" />
          </div>
        </div>

        <div className="card bg-gradient-to-br from-yellow-50 to-yellow-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-dark-600">Scheduled</p>
              <p className="text-2xl font-bold text-yellow-600">
                {appointments.filter(a => a.status === 'scheduled').length}
              </p>
            </div>
            <FaClock className="text-3xl text-yellow-500 opacity-70" />
          </div>
        </div>

        <div className="card bg-gradient-to-br from-red-50 to-red-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-dark-600">Cancelled</p>
              <p className="text-2xl font-bold text-red-600">
                {appointments.filter(a => a.status === 'cancelled').length}
              </p>
            </div>
            <FaTimesCircle className="text-3xl text-red-500 opacity-70" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search */}
          <div>
            <label className="block text-sm font-medium text-dark-700 mb-1">
              Search
            </label>
            <div className="relative">
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-dark-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by customer, vehicle..."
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
              <option value="scheduled">Scheduled</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          {/* Service Type Filter */}
          <div>
            <label className="block text-sm font-medium text-dark-700 mb-1">
              Filter by Type
            </label>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="input-field"
            >
              <option value="all">All Types</option>
              <option value="maintenance">Maintenance</option>
              <option value="repair">Repair</option>
              <option value="inspection">Inspection</option>
              <option value="oil-change">Oil Change</option>
              <option value="tire-service">Tire Service</option>
              <option value="brake-service">Brake Service</option>
              <option value="diagnostic">Diagnostic</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>

        <div className="mt-4 text-sm text-dark-600">
          Showing {filteredAppointments.length} of {appointments.length} appointments
        </div>
      </div>

      {/* Appointments Table */}
      <div className="card">
        {filteredAppointments.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-dark-100">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-dark-700 uppercase tracking-wider">
                    Date & Time
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-dark-700 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-dark-700 uppercase tracking-wider">
                    Vehicle
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-dark-700 uppercase tracking-wider">
                    Service Type
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-dark-700 uppercase tracking-wider">
                    Duration
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-dark-700 uppercase tracking-wider">
                    Status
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
                {filteredAppointments.map((appointment) => (
                  <tr key={appointment.id} className="hover:bg-dark-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center space-x-2">
                        <FaCalendar className="text-primary-500" />
                        <div>
                          <div className="text-sm font-medium text-dark-800">
                            {formatDate(appointment.scheduledDate)}
                          </div>
                          <div className="text-xs text-dark-500 flex items-center space-x-1">
                            <FaClock className="text-xs" />
                            <span>{formatTime(appointment.scheduledTime)} ({appointment.duration} min)</span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center space-x-2">
                        <FaUser className="text-dark-400 text-xs" />
                        <div>
                          <div className="text-sm font-medium text-dark-800">
                            {appointment.customer?.name}
                          </div>
                          <div className="text-xs text-dark-500">{appointment.customer?.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center space-x-2">
                        <FaCar className="text-primary-500" />
                        <div>
                          <div className="text-sm font-medium text-dark-800">
                            {appointment.vehicle?.make} {appointment.vehicle?.model}
                          </div>
                          <div className="text-xs text-dark-500">{appointment.vehicle?.licensePlate}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-dark-700 capitalize">
                      {appointment.serviceType.replace('-', ' ')}
                    </td>
                    <td className="px-4 py-3 text-sm text-dark-700">
                      {appointment.duration} min
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`badge ${getStatusColor(appointment.status)}`}>
                        {appointment.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-dark-700">
                      {appointment.assignedEmployee ? (
                        <div className="flex items-center space-x-2">
                          <FaUserTie className="text-primary-500" />
                          <span className="font-medium">{appointment.assignedEmployee.name}</span>
                        </div>
                      ) : (
                        <span className="text-red-500 italic">Unassigned</span>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm space-x-2">
                      <button
                        onClick={() => handleAssignEmployee(appointment)}
                        className="btn-primary text-xs py-1 px-3"
                      >
                        {appointment.assignedEmployee ? 'Reassign' : 'Assign'}
                      </button>
                      {appointment.status === 'scheduled' && (
                        <button
                          onClick={() => handleUpdateStatus(appointment.id, 'confirmed')}
                          className="btn-success text-xs py-1 px-3"
                        >
                          Confirm
                        </button>
                      )}
                      {(appointment.status === 'scheduled' || appointment.status === 'confirmed') && (
                        <button
                          onClick={() => handleUpdateStatus(appointment.id, 'cancelled')}
                          className="btn-secondary text-xs py-1 px-3"
                        >
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12">
            <FaCalendar className="text-6xl text-dark-300 mx-auto mb-4" />
            <p className="text-dark-600">No appointments found</p>
          </div>
        )}
      </div>

      {/* Assign Employee Modal */}
      {showAssignModal && selectedAppointment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full">
            <div className="bg-white border-b border-dark-200 px-6 py-4 flex justify-between items-center rounded-t-lg">
              <h2 className="text-2xl font-bold text-dark-800">Assign Employee</h2>
              <button
                onClick={() => setShowAssignModal(false)}
                className="text-dark-500 hover:text-dark-700 text-3xl"
              >
                ×
              </button>
            </div>

            <div className="p-6">
              {/* Appointment Info */}
              <div className="bg-dark-50 p-4 rounded-lg mb-6">
                <h3 className="font-bold text-dark-800 mb-2">Appointment Details</h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-dark-600">Date:</span>
                    <span className="ml-2 font-medium text-dark-800">
                      {formatDate(selectedAppointment.scheduledDate)}
                    </span>
                  </div>
                  <div>
                    <span className="text-dark-600">Time:</span>
                    <span className="ml-2 font-medium text-dark-800">
                      {formatTime(selectedAppointment.scheduledTime)} ({selectedAppointment.duration} min)
                    </span>
                  </div>
                  <div>
                    <span className="text-dark-600">Customer:</span>
                    <span className="ml-2 font-medium text-dark-800">
                      {selectedAppointment.customer?.name}
                    </span>
                  </div>
                  <div>
                    <span className="text-dark-600">Vehicle:</span>
                    <span className="ml-2 font-medium text-dark-800">
                      {selectedAppointment.vehicle?.make} {selectedAppointment.vehicle?.model}
                    </span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-dark-600">Service Type:</span>
                    <span className="ml-2 font-medium text-dark-800 capitalize">
                      {selectedAppointment.serviceType.replace('-', ' ')}
                    </span>
                  </div>
                </div>
              </div>

              {/* Assignment Form */}
              <form onSubmit={handleSubmitAssignment}>
                <div className="mb-6">
                  <label className="block text-sm font-medium text-dark-700 mb-2">
                    Select Employee
                  </label>
                  <select
                    value={assignedEmployeeId}
                    onChange={(e) => setAssignedEmployeeId(e.target.value)}
                    className="input-field"
                  >
                    <option value="">Unassign / No employee</option>
                    {employees.map((employee) => (
                      <option key={employee.id} value={employee.id}>
                        {employee.name} - {employee.specialization}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Selected Employee Info */}
                {assignedEmployeeId && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                    {(() => {
                      const selectedEmployee = employees.find(e => e.id === assignedEmployeeId);
                      return (
                        <div>
                          <p className="text-sm font-medium text-blue-900 mb-2">Selected Employee:</p>
                          <div className="text-sm text-blue-800">
                            <p><strong>Name:</strong> {selectedEmployee?.name}</p>
                            <p><strong>Specialization:</strong> {selectedEmployee?.specialization}</p>
                            <p><strong>Employee ID:</strong> {selectedEmployee?.employeeId}</p>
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
                    <span>{assignedEmployeeId ? 'Assign Employee' : 'Remove Assignment'}</span>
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

export default Appointments;