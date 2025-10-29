import { useEffect, useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { 
  FaCalendarAlt, FaPlus, FaCar, FaTools, FaClock, 
  FaSpinner, FaTimes, FaSave, FaTrash, FaCheckCircle
} from 'react-icons/fa';

const AppointmentBooking = () => {
  const [appointments, setAppointments] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [formData, setFormData] = useState({
    vehicleId: '',
    serviceType: 'maintenance',
    scheduledDate: '',
    scheduledTime: '09:00',
    duration: 60,
    customerNotes: ''
  });

  useEffect(() => {
    fetchAppointments();
    fetchVehicles();
  }, []);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const response = await api.get('/appointments');
      setAppointments(response.data.data);
    } catch (error) {
      toast.error('Failed to load appointments');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchVehicles = async () => {
    try {
      const response = await api.get('/vehicles');
      setVehicles(response.data.data.filter(v => v.isActive));
    } catch (error) {
      console.error('Failed to load vehicles:', error);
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
    
    // Validate date is not in the past
    const selectedDate = new Date(formData.scheduledDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (selectedDate < today) {
      toast.error('Cannot book appointment in the past');
      return;
    }

    try {
      await api.post('/appointments', formData);
      toast.success('Appointment booked successfully!');
      setShowBookingForm(false);
      resetForm();
      fetchAppointments();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to book appointment');
      console.error(error);
    }
  };

  const handleCancelAppointment = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) {
      return;
    }

    try {
      await api.patch(`/appointments/${id}/cancel`);
      toast.success('Appointment cancelled successfully!');
      fetchAppointments();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to cancel appointment');
      console.error(error);
    }
  };

  const resetForm = () => {
    setFormData({
      vehicleId: '',
      serviceType: 'maintenance',
      scheduledDate: '',
      scheduledTime: '09:00',
      duration: 60,
      customerNotes: ''
    });
  };

  const handleOpenBookingForm = () => {
    resetForm();
    setShowBookingForm(true);
  };

  const handleCloseBookingForm = () => {
    setShowBookingForm(false);
    resetForm();
  };

  const getStatusColor = (status) => {
    const colors = {
      scheduled: 'badge-info',
      confirmed: 'badge-success',
      'in-progress': 'badge-warning',
      completed: 'badge-success',
      cancelled: 'badge-danger',
      'no-show': 'badge-secondary'
    };
    return colors[status] || 'badge-secondary';
  };

  const getStatusIcon = (status) => {
    const icons = {
      scheduled: <FaClock />,
      confirmed: <FaCheckCircle />,
      'in-progress': <FaTools />,
      completed: <FaCheckCircle />,
      cancelled: <FaTimes />,
      'no-show': <FaTimes />
    };
    return icons[status] || <FaClock />;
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

  const formatTime = (timeString) => {
    return timeString ? timeString.substring(0, 5) : '';
  };

  // Separate upcoming and past appointments
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const upcomingAppointments = appointments.filter(apt => {
    const aptDate = new Date(apt.scheduledDate);
    return aptDate >= today && apt.status !== 'cancelled' && apt.status !== 'completed';
  }).sort((a, b) => new Date(a.scheduledDate) - new Date(b.scheduledDate));

  const pastAppointments = appointments.filter(apt => {
    const aptDate = new Date(apt.scheduledDate);
    return aptDate < today || apt.status === 'cancelled' || apt.status === 'completed';
  }).sort((a, b) => new Date(b.scheduledDate) - new Date(a.scheduledDate));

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
          <h1 className="text-3xl font-bold text-dark-800">Appointments</h1>
          <p className="text-dark-600 mt-1">Book and manage your service appointments</p>
        </div>
        <button
          onClick={handleOpenBookingForm}
          className="btn-primary flex items-center space-x-2"
        >
          <FaPlus />
          <span>Book Appointment</span>
        </button>
      </div>

      {/* Upcoming Appointments */}
      <div className="mb-8">
        <h2 className="text-xl font-bold text-dark-800 mb-4 flex items-center space-x-2">
          <FaCalendarAlt className="text-primary-500" />
          <span>Upcoming Appointments</span>
          <span className="badge badge-primary">{upcomingAppointments.length}</span>
        </h2>

        {upcomingAppointments.length === 0 ? (
          <div className="card text-center py-12">
            <FaCalendarAlt className="text-6xl text-dark-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-dark-700 mb-2">
              No upcoming appointments
            </h3>
            <p className="text-dark-500 mb-4">
              Book your first appointment to get started
            </p>
            <button onClick={handleOpenBookingForm} className="btn-primary">
              Book Appointment
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {upcomingAppointments.map((appointment) => (
              <div key={appointment.id} className="card hover:shadow-lg transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="bg-primary-100 p-3 rounded-lg">
                      <FaCalendarAlt className="text-2xl text-primary-600" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-dark-800">
                        {formatDate(appointment.scheduledDate)}
                      </h3>
                      <p className="text-sm text-dark-600">
                        {formatTime(appointment.scheduledTime)} • {appointment.duration} min
                      </p>
                    </div>
                  </div>
                  <span className={`badge ${getStatusColor(appointment.status)} flex items-center space-x-1`}>
                    {getStatusIcon(appointment.status)}
                    <span className="capitalize">{appointment.status}</span>
                  </span>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center space-x-2 text-sm">
                    <FaCar className="text-primary-500" />
                    <span className="text-dark-700">
                      {appointment.vehicle?.make} {appointment.vehicle?.model} ({appointment.vehicle?.licensePlate})
                    </span>
                  </div>
                  
                  <div className="flex items-center space-x-2 text-sm">
                    <FaTools className="text-accent-500" />
                    <span className="text-dark-700 capitalize">
                      {appointment.serviceType.replace('-', ' ')}
                    </span>
                  </div>
                </div>

                {appointment.customerNotes && (
                  <div className="bg-yellow-50 p-3 rounded-lg mb-4">
                    <p className="text-sm text-dark-700">
                      <strong>Notes:</strong> {appointment.customerNotes}
                    </p>
                  </div>
                )}

                {appointment.status === 'scheduled' && (
                  <button
                    onClick={() => handleCancelAppointment(appointment.id)}
                    className="w-full bg-red-500 hover:bg-red-600 text-white py-2 px-4 rounded-lg transition-colors flex items-center justify-center space-x-2"
                  >
                    <FaTimes />
                    <span>Cancel Appointment</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Past Appointments */}
      {pastAppointments.length > 0 && (
        <div>
          <h2 className="text-xl font-bold text-dark-800 mb-4 flex items-center space-x-2">
            <FaClock className="text-dark-500" />
            <span>Past Appointments</span>
            <span className="badge badge-secondary">{pastAppointments.length}</span>
          </h2>

          <div className="space-y-3">
            {pastAppointments.map((appointment) => (
              <div key={appointment.id} className="card bg-dark-50">
                <div className="flex flex-col sm:flex-row justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <span className="font-semibold text-dark-800">
                        {formatDate(appointment.scheduledDate)}
                      </span>
                      <span className="text-sm text-dark-600">
                        {formatTime(appointment.scheduledTime)}
                      </span>
                      <span className={`badge ${getStatusColor(appointment.status)}`}>
                        {appointment.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-4 text-sm text-dark-600">
                      <span>
                        {appointment.vehicle?.make} {appointment.vehicle?.model}
                      </span>
                      <span className="capitalize">
                        {appointment.serviceType.replace('-', ' ')}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Booking Form Modal */}
      {showBookingForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-dark-200 px-6 py-4 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-dark-800">Book Appointment</h2>
              <button
                onClick={handleCloseBookingForm}
                className="text-dark-500 hover:text-dark-700"
              >
                <FaTimes className="text-2xl" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {vehicles.length === 0 && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <p className="text-yellow-800">
                    You need to add a vehicle first before booking an appointment.
                  </p>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-dark-700 mb-1">
                  Select Vehicle *
                </label>
                <select
                  name="vehicleId"
                  value={formData.vehicleId}
                  onChange={handleInputChange}
                  required
                  disabled={vehicles.length === 0}
                  className="input-field"
                >
                  <option value="">Choose a vehicle</option>
                  {vehicles.map((vehicle) => (
                    <option key={vehicle.id} value={vehicle.id}>
                      {vehicle.make} {vehicle.model} - {vehicle.licensePlate}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-dark-700 mb-1">
                  Service Type *
                </label>
                <select
                  name="serviceType"
                  value={formData.serviceType}
                  onChange={handleInputChange}
                  required
                  className="input-field"
                >
                  <option value="maintenance">Regular Maintenance</option>
                  <option value="repair">Repair</option>
                  <option value="inspection">Inspection</option>
                  <option value="oil-change">Oil Change</option>
                  <option value="tire-service">Tire Service</option>
                  <option value="brake-service">Brake Service</option>
                  <option value="diagnostic">Diagnostic</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-dark-700 mb-1">
                    Date *
                  </label>
                  <input
                    type="date"
                    name="scheduledDate"
                    value={formData.scheduledDate}
                    onChange={handleInputChange}
                    required
                    min={new Date().toISOString().split('T')[0]}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-dark-700 mb-1">
                    Time *
                  </label>
                  <select
                    name="scheduledTime"
                    value={formData.scheduledTime}
                    onChange={handleInputChange}
                    required
                    className="input-field"
                  >
                    <option value="09:00">09:00 AM</option>
                    <option value="10:00">10:00 AM</option>
                    <option value="11:00">11:00 AM</option>
                    <option value="12:00">12:00 PM</option>
                    <option value="13:00">01:00 PM</option>
                    <option value="14:00">02:00 PM</option>
                    <option value="15:00">03:00 PM</option>
                    <option value="16:00">04:00 PM</option>
                    <option value="17:00">05:00 PM</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-dark-700 mb-1">
                  Duration *
                </label>
                <select
                  name="duration"
                  value={formData.duration}
                  onChange={handleInputChange}
                  required
                  className="input-field"
                >
                  <option value="30">30 minutes</option>
                  <option value="60">1 hour</option>
                  <option value="90">1.5 hours</option>
                  <option value="120">2 hours</option>
                  <option value="180">3 hours</option>
                  <option value="240">4 hours</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-dark-700 mb-1">
                  Additional Notes (Optional)
                </label>
                <textarea
                  name="customerNotes"
                  value={formData.customerNotes}
                  onChange={handleInputChange}
                  rows="3"
                  placeholder="Any specific concerns or requests..."
                  className="input-field resize-none"
                ></textarea>
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={handleCloseBookingForm}
                  className="flex-1 btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={vehicles.length === 0}
                  className="flex-1 btn-primary flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <FaSave />
                  <span>Book Appointment</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AppointmentBooking;
