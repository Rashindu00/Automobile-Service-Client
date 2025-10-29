import { useEffect, useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { 
  FaTools, FaSpinner, FaFilter, FaTimes, FaEye,
  FaClock, FaDollarSign, FaCheckCircle, FaExclamationCircle, FaPlus
} from 'react-icons/fa';

const ServiceList = () => {
  const [services, setServices] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const [selectedService, setSelectedService] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showRequestModal, setShowRequestModal] = useState(false);
  
  // Request form state
  const [formData, setFormData] = useState({
    vehicleId: '',
    serviceType: 'repair',
    description: '',
    priority: 'medium',
    estimatedCost: ''
  });

  useEffect(() => {
    fetchServices();
    fetchVehicles();
  }, []);

  const fetchServices = async () => {
    try {
      setLoading(true);
      const response = await api.get('/services');
      setServices(response.data.data);
    } catch (error) {
      toast.error('Failed to load services');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchVehicles = async () => {
    try {
      const response = await api.get('/vehicles');
      setVehicles(response.data.data);
    } catch (error) {
      console.error('Failed to load vehicles:', error);
    }
  };

  const handleRequestService = async (e) => {
    e.preventDefault();

    if (!formData.vehicleId) {
      toast.error('Please select a vehicle');
      return;
    }

    if (!formData.description.trim()) {
      toast.error('Please provide a description');
      return;
    }

    try {
      await api.post('/services', {
        ...formData,
        estimatedCost: formData.estimatedCost ? parseFloat(formData.estimatedCost) : null
      });
      
      toast.success('Service request created successfully!');
      setShowRequestModal(false);
      setFormData({
        vehicleId: '',
        serviceType: 'repair',
        description: '',
        priority: 'medium',
        estimatedCost: ''
      });
      fetchServices();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create service request');
      console.error(error);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'badge-warning',
      'in-progress': 'badge-info',
      completed: 'badge-success',
      cancelled: 'badge-danger',
      'on-hold': 'badge-secondary'
    };
    return colors[status] || 'badge-secondary';
  };

  const getStatusIcon = (status) => {
    const icons = {
      pending: <FaClock />,
      'in-progress': <FaTools />,
      completed: <FaCheckCircle />,
      cancelled: <FaTimes />,
      'on-hold': <FaExclamationCircle />
    };
    return icons[status] || <FaClock />;
  };

  const getPriorityColor = (priority) => {
    const colors = {
      urgent: 'text-red-600 bg-red-100',
      high: 'text-orange-600 bg-orange-100',
      medium: 'text-yellow-600 bg-yellow-100',
      low: 'text-green-600 bg-green-100'
    };
    return colors[priority] || 'text-gray-600 bg-gray-100';
  };

  const handleViewDetails = (service) => {
    setSelectedService(service);
    setShowDetailsModal(true);
  };

  const handleCloseModal = () => {
    setShowDetailsModal(false);
    setSelectedService(null);
  };

  const filteredServices = services.filter(service => {
    const statusMatch = filterStatus === 'all' || service.status === filterStatus;
    const priorityMatch = filterPriority === 'all' || service.priority === filterPriority;
    return statusMatch && priorityMatch;
  });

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
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-dark-800">My Services</h1>
          <p className="text-dark-600 mt-1">Track your vehicle service requests</p>
        </div>
        <button
          onClick={() => setShowRequestModal(true)}
          className="btn-primary flex items-center space-x-2"
        >
          <FaPlus />
          <span>Request Service</span>
        </button>
      </div>

      {/* Filters */}
      <div className="card mb-6">
        <div className="flex items-center space-x-2 mb-4">
          <FaFilter className="text-dark-600" />
          <h3 className="font-semibold text-dark-800">Filters</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-dark-700 mb-2">
              Status
            </label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="input-field"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="on-hold">On Hold</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-dark-700 mb-2">
              Priority
            </label>
            <select
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value)}
              className="input-field"
            >
              <option value="all">All Priorities</option>
              <option value="urgent">Urgent</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
        </div>

        {(filterStatus !== 'all' || filterPriority !== 'all') && (
          <div className="mt-4 flex items-center justify-between">
            <span className="text-sm text-dark-600">
              Showing {filteredServices.length} of {services.length} services
            </span>
            <button
              onClick={() => {
                setFilterStatus('all');
                setFilterPriority('all');
              }}
              className="text-sm text-primary-600 hover:text-primary-700"
            >
              Clear Filters
            </button>
          </div>
        )}
      </div>

      {/* Services List */}
      {filteredServices.length === 0 ? (
        <div className="card text-center py-12">
          <FaTools className="text-6xl text-dark-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-dark-700 mb-2">
            {services.length === 0 ? 'No services yet' : 'No services match your filters'}
          </h3>
          <p className="text-dark-500">
            {services.length === 0 
              ? 'Book an appointment to get started with our services'
              : 'Try adjusting your filters'
            }
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredServices.map((service) => (
            <div key={service.id} className="card hover:shadow-lg transition-shadow">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                {/* Service Info */}
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-lg font-bold text-dark-800 mb-1">
                        {service.title}
                      </h3>
                      <p className="text-sm text-dark-600">
                        {service.vehicle?.make} {service.vehicle?.model} ({service.vehicle?.licensePlate})
                      </p>
                    </div>
                    <div className="flex flex-col items-end space-y-2">
                      <span className={`badge ${getStatusColor(service.status)} flex items-center space-x-1`}>
                        {getStatusIcon(service.status)}
                        <span className="capitalize">{service.status.replace('-', ' ')}</span>
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(service.priority)}`}>
                        {service.priority.toUpperCase()}
                      </span>
                    </div>
                  </div>

                  {service.description && (
                    <p className="text-sm text-dark-600 mb-3 line-clamp-2">
                      {service.description}
                    </p>
                  )}

                  {/* Progress Bar */}
                  <div className="mb-3">
                    <div className="flex justify-between text-xs text-dark-600 mb-1">
                      <span>Progress</span>
                      <span>{service.progressPercentage || 0}%</span>
                    </div>
                    <div className="w-full bg-dark-200 rounded-full h-2">
                      <div
                        className="bg-primary-500 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${service.progressPercentage || 0}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Meta Info */}
                  <div className="flex flex-wrap gap-4 text-sm">
                    {service.serviceType && (
                      <div className="flex items-center space-x-1 text-dark-600">
                        <FaTools className="text-primary-500" />
                        <span className="capitalize">{service.serviceType.replace('-', ' ')}</span>
                      </div>
                    )}
                    
                    {service.estimatedHours && (
                      <div className="flex items-center space-x-1 text-dark-600">
                        <FaClock className="text-accent-500" />
                        <span>{service.estimatedHours}h estimated</span>
                      </div>
                    )}

                    {service.costTotal > 0 && (
                      <div className="flex items-center space-x-1 text-dark-600">
                        <FaDollarSign className="text-green-500" />
                        <span>Rs. {service.costTotal.toLocaleString()}</span>
                      </div>
                    )}

                    {service.assignedEmployee && (
                      <div className="text-dark-600">
                        Assigned to: <span className="font-medium">{service.assignedEmployee.name}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex lg:flex-col gap-2">
                  <button
                    onClick={() => handleViewDetails(service)}
                    className="btn-primary flex items-center space-x-2"
                  >
                    <FaEye />
                    <span>View Details</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Details Modal */}
      {showDetailsModal && selectedService && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-dark-200 px-6 py-4 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-dark-800">Service Details</h2>
              <button
                onClick={handleCloseModal}
                className="text-dark-500 hover:text-dark-700"
              >
                <FaTimes className="text-2xl" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Header Info */}
              <div>
                <h3 className="text-xl font-bold text-dark-800 mb-2">
                  {selectedService.title}
                </h3>
                <div className="flex flex-wrap gap-2">
                  <span className={`badge ${getStatusColor(selectedService.status)}`}>
                    {selectedService.status.replace('-', ' ').toUpperCase()}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getPriorityColor(selectedService.priority)}`}>
                    {selectedService.priority.toUpperCase()} PRIORITY
                  </span>
                </div>
              </div>

              {/* Vehicle Info */}
              <div className="card bg-dark-50">
                <h4 className="font-semibold text-dark-800 mb-3">Vehicle Information</h4>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-dark-600">Make & Model:</span>
                    <p className="font-medium">{selectedService.vehicle?.make} {selectedService.vehicle?.model}</p>
                  </div>
                  <div>
                    <span className="text-dark-600">Year:</span>
                    <p className="font-medium">{selectedService.vehicle?.year}</p>
                  </div>
                  <div>
                    <span className="text-dark-600">License Plate:</span>
                    <p className="font-medium">{selectedService.vehicle?.licensePlate}</p>
                  </div>
                  {selectedService.vehicle?.mileage && (
                    <div>
                      <span className="text-dark-600">Mileage:</span>
                      <p className="font-medium">{selectedService.vehicle.mileage.toLocaleString()} km</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Description */}
              {selectedService.description && (
                <div>
                  <h4 className="font-semibold text-dark-800 mb-2">Description</h4>
                  <p className="text-dark-700">{selectedService.description}</p>
                </div>
              )}

              {/* Progress */}
              <div>
                <h4 className="font-semibold text-dark-800 mb-2">Progress</h4>
                <div className="w-full bg-dark-200 rounded-full h-4">
                  <div
                    className="bg-primary-500 h-4 rounded-full flex items-center justify-center text-xs text-white font-medium"
                    style={{ width: `${selectedService.progressPercentage || 0}%` }}
                  >
                    {selectedService.progressPercentage || 0}%
                  </div>
                </div>
              </div>

              {/* Time & Cost */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="card bg-primary-50">
                  <h4 className="font-semibold text-dark-800 mb-3">Time Estimation</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-dark-600">Estimated Hours:</span>
                      <span className="font-medium">{selectedService.estimatedHours || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-dark-600">Actual Hours:</span>
                      <span className="font-medium">{selectedService.actualHours || 'N/A'}</span>
                    </div>
                  </div>
                </div>

                <div className="card bg-green-50">
                  <h4 className="font-semibold text-dark-800 mb-3">Cost Breakdown</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-dark-600">Parts:</span>
                      <span className="font-medium">Rs. {(selectedService.costParts || 0).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-dark-600">Labor:</span>
                      <span className="font-medium">Rs. {(selectedService.costLabor || 0).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between border-t border-dark-200 pt-2">
                      <span className="text-dark-800 font-semibold">Total:</span>
                      <span className="font-bold text-primary-600">Rs. {(selectedService.costTotal || 0).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Dates */}
              <div className="card bg-dark-50">
                <h4 className="font-semibold text-dark-800 mb-3">Timeline</h4>
                <div className="space-y-2 text-sm">
                  {selectedService.startDate && (
                    <div className="flex justify-between">
                      <span className="text-dark-600">Start Date:</span>
                      <span className="font-medium">
                        {new Date(selectedService.startDate).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                  {selectedService.estimatedCompletionDate && (
                    <div className="flex justify-between">
                      <span className="text-dark-600">Est. Completion:</span>
                      <span className="font-medium">
                        {new Date(selectedService.estimatedCompletionDate).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                  {selectedService.actualCompletionDate && (
                    <div className="flex justify-between">
                      <span className="text-dark-600">Actual Completion:</span>
                      <span className="font-medium">
                        {new Date(selectedService.actualCompletionDate).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Assigned Employee */}
              {selectedService.assignedEmployee && (
                <div className="card bg-primary-50">
                  <h4 className="font-semibold text-dark-800 mb-2">Assigned Mechanic</h4>
                  <p className="text-dark-700 font-medium">{selectedService.assignedEmployee.name}</p>
                  {selectedService.assignedEmployee.specialization && (
                    <p className="text-sm text-dark-600 capitalize">
                      {selectedService.assignedEmployee.specialization}
                    </p>
                  )}
                </div>
              )}

              {/* Notes */}
              {selectedService.notes && (
                <div>
                  <h4 className="font-semibold text-dark-800 mb-2">Notes</h4>
                  <p className="text-dark-700 bg-yellow-50 p-4 rounded-lg">{selectedService.notes}</p>
                </div>
              )}
            </div>

            <div className="sticky bottom-0 bg-white border-t border-dark-200 px-6 py-4">
              <button
                onClick={handleCloseModal}
                className="w-full btn-secondary"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Request Service Modal */}
      {showRequestModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            <div className="flex-shrink-0 bg-white border-b border-dark-200 px-6 py-4 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-dark-800">Request Service</h2>
              <button
                onClick={() => setShowRequestModal(false)}
                className="text-dark-500 hover:text-dark-700 text-3xl"
              >
                ×
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4">
              <form onSubmit={handleRequestService} className="space-y-4">
                {/* Vehicle Selection */}
                <div>
                  <label className="block text-sm font-medium text-dark-700 mb-2">
                    Select Vehicle *
                  </label>
                  <select
                    value={formData.vehicleId}
                    onChange={(e) => setFormData({ ...formData, vehicleId: e.target.value })}
                    required
                    className="input-field"
                  >
                    <option value="">Choose a vehicle...</option>
                    {vehicles.map((vehicle) => (
                      <option key={vehicle.id} value={vehicle.id}>
                        {vehicle.make} {vehicle.model} ({vehicle.licensePlate})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Service Type */}
                <div>
                  <label className="block text-sm font-medium text-dark-700 mb-2">
                    Service Type *
                  </label>
                  <select
                    value={formData.serviceType}
                    onChange={(e) => setFormData({ ...formData, serviceType: e.target.value })}
                    required
                    className="input-field"
                  >
                    <option value="repair">Repair</option>
                    <option value="maintenance">Maintenance</option>
                    <option value="inspection">Inspection</option>
                    <option value="oil-change">Oil Change</option>
                    <option value="tire-service">Tire Service</option>
                    <option value="brake-service">Brake Service</option>
                    <option value="diagnostic">Diagnostic</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-dark-700 mb-2">
                    Description *
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    required
                    rows="4"
                    placeholder="Describe the service needed..."
                    className="input-field"
                  />
                </div>

                {/* Priority */}
                <div>
                  <label className="block text-sm font-medium text-dark-700 mb-2">
                    Priority *
                  </label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    required
                    className="input-field"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>

                {/* Estimated Cost */}
                <div>
                  <label className="block text-sm font-medium text-dark-700 mb-2">
                    Estimated Budget (Optional)
                  </label>
                  <input
                    type="number"
                    value={formData.estimatedCost}
                    onChange={(e) => setFormData({ ...formData, estimatedCost: e.target.value })}
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                    className="input-field"
                  />
                </div>

                <div className="flex space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowRequestModal(false)}
                    className="flex-1 btn-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 btn-primary"
                  >
                    Submit Request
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

export default ServiceList;
