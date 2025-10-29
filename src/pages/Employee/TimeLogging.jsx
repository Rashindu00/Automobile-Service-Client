import { useEffect, useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { 
  FaClock, FaPlus, FaTools, FaCalendarAlt, FaDollarSign,
  FaSpinner, FaTimes, FaSave, FaCheckCircle, FaHistory,
  FaCar, FaChartBar
} from 'react-icons/fa';

const TimeLogging = () => {
  const [timeLogs, setTimeLogs] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showLogForm, setShowLogForm] = useState(false);
  const [filterWeek, setFilterWeek] = useState('current');
  const [formData, setFormData] = useState({
    serviceId: '',
    date: new Date().toISOString().split('T')[0],
    hoursWorked: '',
    workType: 'repair',
    description: '',
    notes: ''
  });

  useEffect(() => {
    fetchTimeLogs();
    fetchAssignedServices();
  }, []);

  const fetchTimeLogs = async () => {
    try {
      setLoading(true);
      const response = await api.get('/timelogs/employee');
      setTimeLogs(response.data.data);
    } catch (error) {
      toast.error('Failed to load time logs');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAssignedServices = async () => {
    try {
      const response = await api.get('/services?assigned=true');
      // Filter only in-progress services
      const inProgressServices = response.data.data.filter(
        s => s.status === 'in-progress' || s.status === 'pending'
      );
      setServices(inProgressServices);
    } catch (error) {
      console.error('Failed to load services:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (parseFloat(formData.hoursWorked) <= 0) {
      toast.error('Hours worked must be greater than 0');
      return;
    }

    if (parseFloat(formData.hoursWorked) > 24) {
      toast.error('Hours worked cannot exceed 24 hours');
      return;
    }

    try {
      await api.post('/timelogs', formData);
      toast.success('Time log added successfully!');
      setShowLogForm(false);
      resetForm();
      fetchTimeLogs();
      fetchAssignedServices(); // Refresh to update service hours
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add time log');
      console.error(error);
    }
  };

  const resetForm = () => {
    setFormData({
      serviceId: '',
      date: new Date().toISOString().split('T')[0],
      hoursWorked: '',
      workType: 'repair',
      description: '',
      notes: ''
    });
  };

  const handleOpenLogForm = () => {
    resetForm();
    setShowLogForm(true);
  };

  const handleCloseLogForm = () => {
    setShowLogForm(false);
    resetForm();
  };

  const getWorkTypeLabel = (type) => {
    const labels = {
      diagnosis: 'Diagnosis',
      repair: 'Repair',
      testing: 'Testing',
      'parts-replacement': 'Parts Replacement',
      assembly: 'Assembly',
      other: 'Other'
    };
    return labels[type] || type;
  };

  const getWorkTypeColor = (type) => {
    const colors = {
      diagnosis: 'badge-info',
      repair: 'badge-warning',
      testing: 'badge-primary',
      'parts-replacement': 'badge-accent',
      assembly: 'badge-success',
      other: 'badge-secondary'
    };
    return colors[type] || 'badge-secondary';
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  // Calculate statistics
  const today = new Date();
  const currentWeekStart = new Date(today);
  currentWeekStart.setDate(today.getDate() - today.getDay()); // Start of week (Sunday)
  currentWeekStart.setHours(0, 0, 0, 0);

  const currentWeekLogs = timeLogs.filter(log => {
    const logDate = new Date(log.date);
    return logDate >= currentWeekStart;
  });

  const totalWeeklyHours = currentWeekLogs.reduce((sum, log) => 
    sum + parseFloat(log.hoursWorked), 0
  );

  const totalWeeklyEarnings = currentWeekLogs.reduce((sum, log) => 
    sum + parseFloat(log.laborCost), 0
  );

  const todayLogs = timeLogs.filter(log => {
    const logDate = new Date(log.date);
    const today = new Date();
    return logDate.toDateString() === today.toDateString();
  });

  const totalTodayHours = todayLogs.reduce((sum, log) => 
    sum + parseFloat(log.hoursWorked), 0
  );

  // Group logs by date
  const groupedLogs = timeLogs.reduce((groups, log) => {
    const date = new Date(log.date).toDateString();
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(log);
    return groups;
  }, {});

  const sortedDates = Object.keys(groupedLogs).sort((a, b) => 
    new Date(b) - new Date(a)
  );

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
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-dark-800">Time Logging</h1>
          <p className="text-dark-600 mt-1">Track your work hours and earnings</p>
        </div>
        <button
          onClick={handleOpenLogForm}
          className="btn-primary flex items-center space-x-2"
        >
          <FaPlus />
          <span>Log Time</span>
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* Today's Hours */}
        <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm font-medium mb-1">Today's Hours</p>
              <h3 className="text-3xl font-bold">{totalTodayHours.toFixed(2)}</h3>
              <p className="text-blue-100 text-sm mt-1">{todayLogs.length} log(s)</p>
            </div>
            <div className="bg-white bg-opacity-20 p-4 rounded-lg">
              <FaClock className="text-4xl" />
            </div>
          </div>
        </div>

        {/* Weekly Hours */}
        <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm font-medium mb-1">This Week</p>
              <h3 className="text-3xl font-bold">{totalWeeklyHours.toFixed(2)} hrs</h3>
              <p className="text-green-100 text-sm mt-1">{currentWeekLogs.length} log(s)</p>
            </div>
            <div className="bg-white bg-opacity-20 p-4 rounded-lg">
              <FaChartBar className="text-4xl" />
            </div>
          </div>
        </div>

        {/* Weekly Earnings */}
        <div className="card bg-gradient-to-br from-orange-500 to-orange-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100 text-sm font-medium mb-1">Weekly Earnings</p>
              <h3 className="text-3xl font-bold">${totalWeeklyEarnings.toFixed(2)}</h3>
              <p className="text-orange-100 text-sm mt-1">Labor cost</p>
            </div>
            <div className="bg-white bg-opacity-20 p-4 rounded-lg">
              <FaDollarSign className="text-4xl" />
            </div>
          </div>
        </div>
      </div>

      {/* Time Logs List */}
      {timeLogs.length === 0 ? (
        <div className="card text-center py-12">
          <FaHistory className="text-6xl text-dark-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-dark-700 mb-2">
            No time logs yet
          </h3>
          <p className="text-dark-500 mb-4">
            Start logging your work hours to track your productivity
          </p>
          <button onClick={handleOpenLogForm} className="btn-primary">
            Log Your First Entry
          </button>
        </div>
      ) : (
        <div>
          <h2 className="text-xl font-bold text-dark-800 mb-4 flex items-center space-x-2">
            <FaHistory className="text-primary-500" />
            <span>Time Log History</span>
            <span className="badge badge-primary">{timeLogs.length}</span>
          </h2>

          <div className="space-y-6">
            {sortedDates.map((date) => (
              <div key={date}>
                <div className="flex items-center space-x-3 mb-3">
                  <FaCalendarAlt className="text-primary-500" />
                  <h3 className="font-bold text-lg text-dark-800">
                    {formatDate(date)}
                  </h3>
                  <span className="text-sm text-dark-600">
                    ({groupedLogs[date].reduce((sum, log) => sum + parseFloat(log.hoursWorked), 0).toFixed(2)} hours)
                  </span>
                </div>

                <div className="space-y-3">
                  {groupedLogs[date].map((log) => (
                    <div key={log.id} className="card bg-white hover:shadow-md transition-shadow">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        {/* Left Section */}
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <span className={`badge ${getWorkTypeColor(log.workType)}`}>
                              {getWorkTypeLabel(log.workType)}
                            </span>
                            {log.isApproved && (
                              <span className="badge badge-success text-xs flex items-center space-x-1">
                                <FaCheckCircle />
                                <span>Approved</span>
                              </span>
                            )}
                          </div>

                          {/* Service Info */}
                          {log.service && (
                            <div className="flex items-center space-x-2 mb-2 text-sm text-dark-600">
                              <FaCar className="text-primary-500" />
                              <span>
                                {log.service.vehicle?.make} {log.service.vehicle?.model} - {log.service.serviceType}
                              </span>
                            </div>
                          )}

                          {/* Description */}
                          <p className="text-dark-700 mb-2">{log.description}</p>

                          {/* Notes */}
                          {log.notes && (
                            <p className="text-sm text-dark-500 italic">Note: {log.notes}</p>
                          )}
                        </div>

                        {/* Right Section - Hours & Cost */}
                        <div className="flex md:flex-col items-center md:items-end gap-3 md:gap-2">
                          <div className="text-center md:text-right">
                            <p className="text-sm text-dark-600">Hours</p>
                            <p className="text-2xl font-bold text-primary-600">
                              {parseFloat(log.hoursWorked).toFixed(2)}
                            </p>
                          </div>
                          <div className="text-center md:text-right">
                            <p className="text-sm text-dark-600">Earned</p>
                            <p className="text-xl font-bold text-green-600">
                              ${parseFloat(log.laborCost).toFixed(2)}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Log Time Form Modal */}
      {showLogForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] flex flex-col">
            <div className="bg-white border-b border-dark-200 px-6 py-4 flex justify-between items-center rounded-t-lg flex-shrink-0">
              <h2 className="text-2xl font-bold text-dark-800">Log Work Time</h2>
              <button
                onClick={handleCloseLogForm}
                className="text-dark-500 hover:text-dark-700"
              >
                <FaTimes className="text-2xl" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1">
              {services.length === 0 && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <p className="text-yellow-800">
                    No active services assigned to you. Please contact your manager.
                  </p>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-dark-700 mb-1">
                  Service *
                </label>
                <select
                  name="serviceId"
                  value={formData.serviceId}
                  onChange={handleInputChange}
                  required
                  disabled={services.length === 0}
                  className="input-field"
                >
                  <option value="">Select a service</option>
                  {services.map((service) => (
                    <option key={service.id} value={service.id}>
                      {service.vehicle?.make} {service.vehicle?.model} - {service.serviceType} ({service.status})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-dark-700 mb-1">
                    Date *
                  </label>
                  <input
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleInputChange}
                    required
                    max={new Date().toISOString().split('T')[0]}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-dark-700 mb-1">
                    Hours Worked *
                  </label>
                  <input
                    type="number"
                    name="hoursWorked"
                    value={formData.hoursWorked}
                    onChange={handleInputChange}
                    required
                    min="0.25"
                    max="24"
                    step="0.25"
                    placeholder="e.g., 2.5"
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-dark-700 mb-1">
                  Work Type *
                </label>
                <select
                  name="workType"
                  value={formData.workType}
                  onChange={handleInputChange}
                  required
                  className="input-field"
                >
                  <option value="diagnosis">Diagnosis</option>
                  <option value="repair">Repair</option>
                  <option value="testing">Testing</option>
                  <option value="parts-replacement">Parts Replacement</option>
                  <option value="assembly">Assembly</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-dark-700 mb-1">
                  Work Description *
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  required
                  rows="3"
                  placeholder="Describe the work you performed..."
                  className="input-field resize-none"
                ></textarea>
              </div>

              <div>
                <label className="block text-sm font-medium text-dark-700 mb-1">
                  Additional Notes (Optional)
                </label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleInputChange}
                  rows="2"
                  placeholder="Any additional notes or observations..."
                  className="input-field resize-none"
                ></textarea>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                  <strong>Note:</strong> Your hourly rate will be automatically applied to calculate labor cost.
                </p>
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={handleCloseLogForm}
                  className="flex-1 btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={services.length === 0}
                  className="flex-1 btn-primary flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <FaSave />
                  <span>Save Log</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TimeLogging;
