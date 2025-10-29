import { useEffect, useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { 
  FaTools, FaPlus, FaCar, FaImage, FaDollarSign, FaClock,
  FaSpinner, FaTimes, FaSave, FaCheckCircle, FaInfoCircle,
  FaUpload, FaFileImage, FaTrash
} from 'react-icons/fa';

const ModificationRequest = () => {
  const [requests, setRequests] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [formData, setFormData] = useState({
    vehicleId: '',
    title: '',
    description: '',
    modificationType: 'performance-upgrade',
    budgetMin: '',
    budgetMax: '',
    priority: 'medium',
    referenceImages: []
  });

  useEffect(() => {
    fetchRequests();
    fetchVehicles();
  }, []);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const response = await api.get('/modifications');
      setRequests(response.data.data);
    } catch (error) {
      toast.error('Failed to load modification requests');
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

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    
    if (files.length + imageFiles.length > 10) {
      toast.error('Maximum 10 images allowed');
      return;
    }

    // Validate file size (max 5MB per image)
    const invalidFiles = files.filter(file => file.size > 5 * 1024 * 1024);
    if (invalidFiles.length > 0) {
      toast.error('Each image must be less than 5MB');
      return;
    }

    // Create previews
    const newPreviews = files.map(file => URL.createObjectURL(file));
    
    setImageFiles(prev => [...prev, ...files]);
    setImagePreviews(prev => [...prev, ...newPreviews]);
  };

  const removeImage = (index) => {
    setImageFiles(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => {
      // Revoke object URL to prevent memory leaks
      URL.revokeObjectURL(prev[index]);
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (parseFloat(formData.budgetMin) > parseFloat(formData.budgetMax)) {
      toast.error('Minimum budget cannot exceed maximum budget');
      return;
    }

    try {
      const submitData = new FormData();
      
      // Append form fields
      Object.keys(formData).forEach(key => {
        if (key !== 'referenceImages') {
          submitData.append(key, formData[key]);
        }
      });

      // Append images
      imageFiles.forEach(file => {
        submitData.append('images', file);
      });

      await api.post('/modifications', submitData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      toast.success('Modification request submitted successfully!');
      setShowRequestForm(false);
      resetForm();
      fetchRequests();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit request');
      console.error(error);
    }
  };

  const resetForm = () => {
    setFormData({
      vehicleId: '',
      title: '',
      description: '',
      modificationType: 'performance-upgrade',
      budgetMin: '',
      budgetMax: '',
      priority: 'medium',
      referenceImages: []
    });
    setImageFiles([]);
    imagePreviews.forEach(url => URL.revokeObjectURL(url));
    setImagePreviews([]);
  };

  const handleOpenRequestForm = () => {
    resetForm();
    setShowRequestForm(true);
  };

  const handleCloseRequestForm = () => {
    setShowRequestForm(false);
    resetForm();
  };

  const handleViewDetails = (request) => {
    setSelectedRequest(request);
    setShowDetailsModal(true);
  };

  const getStatusColor = (status) => {
    const colors = {
      submitted: 'badge-info',
      'under-review': 'badge-warning',
      approved: 'badge-success',
      rejected: 'badge-danger',
      'in-progress': 'badge-primary',
      completed: 'badge-success'
    };
    return colors[status] || 'badge-secondary';
  };

  const getPriorityColor = (priority) => {
    const colors = {
      low: 'badge-secondary',
      medium: 'badge-warning',
      high: 'badge-danger'
    };
    return colors[priority] || 'badge-secondary';
  };

  const getModificationTypeLabel = (type) => {
    const labels = {
      'performance-upgrade': 'Performance Upgrade',
      'cosmetic-modification': 'Cosmetic Modification',
      'audio-system': 'Audio System',
      'suspension': 'Suspension',
      'exhaust-system': 'Exhaust System',
      'interior-modification': 'Interior Modification',
      'exterior-modification': 'Exterior Modification',
      'engine-tuning': 'Engine Tuning',
      'other': 'Other'
    };
    return labels[type] || type;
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
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-dark-800">Modification Requests</h1>
          <p className="text-dark-600 mt-1">Request custom modifications for your vehicle</p>
        </div>
        <button
          onClick={handleOpenRequestForm}
          className="btn-primary flex items-center space-x-2"
        >
          <FaPlus />
          <span>New Request</span>
        </button>
      </div>

      {/* Requests List */}
      {requests.length === 0 ? (
        <div className="card text-center py-12">
          <FaTools className="text-6xl text-dark-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-dark-700 mb-2">
            No modification requests yet
          </h3>
          <p className="text-dark-500 mb-4">
            Submit your first modification request to customize your vehicle
          </p>
          <button onClick={handleOpenRequestForm} className="btn-primary">
            Create Request
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {requests.map((request) => (
            <div key={request.id} className="card hover:shadow-lg transition-shadow">
              {/* Request Header */}
              <div className="flex justify-between items-start mb-3">
                <h3 className="font-bold text-lg text-dark-800 line-clamp-1">
                  {request.title}
                </h3>
                <span className={`badge ${getStatusColor(request.status)} text-xs`}>
                  {request.status.replace('-', ' ')}
                </span>
              </div>

              {/* Vehicle Info */}
              <div className="flex items-center space-x-2 mb-3 text-sm text-dark-600">
                <FaCar className="text-primary-500" />
                <span>
                  {request.vehicle?.make} {request.vehicle?.model}
                </span>
              </div>

              {/* Modification Type */}
              <div className="mb-3">
                <span className="inline-flex items-center space-x-1 text-sm bg-primary-50 text-primary-700 px-3 py-1 rounded-full">
                  <FaTools />
                  <span>{getModificationTypeLabel(request.modificationType)}</span>
                </span>
              </div>

              {/* Budget */}
              {(request.budgetMin > 0 || request.budgetMax > 0) && (
                <div className="flex items-center space-x-2 mb-3 text-sm text-dark-600">
                  <FaDollarSign className="text-accent-500" />
                  <span>
                    Budget: ${parseFloat(request.budgetMin).toLocaleString()} - ${parseFloat(request.budgetMax).toLocaleString()}
                  </span>
                </div>
              )}

              {/* Priority */}
              <div className="mb-4">
                <span className={`badge ${getPriorityColor(request.priority)} text-xs`}>
                  {request.priority.toUpperCase()} Priority
                </span>
              </div>

              {/* Images Preview */}
              {request.uploadedImages && request.uploadedImages.length > 0 && (
                <div className="flex items-center space-x-2 mb-4 text-sm text-dark-600">
                  <FaImage className="text-primary-500" />
                  <span>{request.uploadedImages.length} image(s) attached</span>
                </div>
              )}

              {/* View Details Button */}
              <button
                onClick={() => handleViewDetails(request)}
                className="w-full btn-secondary text-sm"
              >
                View Details
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Request Form Modal */}
      {showRequestForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] flex flex-col">
            <div className="bg-white border-b border-dark-200 px-6 py-4 flex justify-between items-center rounded-t-lg flex-shrink-0">
              <h2 className="text-2xl font-bold text-dark-800">New Modification Request</h2>
              <button
                onClick={handleCloseRequestForm}
                className="text-dark-500 hover:text-dark-700"
              >
                <FaTimes className="text-2xl" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1">
              {vehicles.length === 0 && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <p className="text-yellow-800">
                    You need to add a vehicle first before requesting modifications.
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
                  Request Title *
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g., Custom Exhaust System Installation"
                  maxLength="200"
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-dark-700 mb-1">
                  Modification Type *
                </label>
                <select
                  name="modificationType"
                  value={formData.modificationType}
                  onChange={handleInputChange}
                  required
                  className="input-field"
                >
                  <option value="performance-upgrade">Performance Upgrade</option>
                  <option value="cosmetic-modification">Cosmetic Modification</option>
                  <option value="audio-system">Audio System</option>
                  <option value="suspension">Suspension</option>
                  <option value="exhaust-system">Exhaust System</option>
                  <option value="interior-modification">Interior Modification</option>
                  <option value="exterior-modification">Exterior Modification</option>
                  <option value="engine-tuning">Engine Tuning</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-dark-700 mb-1">
                  Description *
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  required
                  rows="4"
                  placeholder="Describe the modifications you want in detail..."
                  className="input-field resize-none"
                ></textarea>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-dark-700 mb-1">
                    Minimum Budget ($) *
                  </label>
                  <input
                    type="number"
                    name="budgetMin"
                    value={formData.budgetMin}
                    onChange={handleInputChange}
                    required
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-dark-700 mb-1">
                    Maximum Budget ($) *
                  </label>
                  <input
                    type="number"
                    name="budgetMax"
                    value={formData.budgetMax}
                    onChange={handleInputChange}
                    required
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-dark-700 mb-1">
                  Priority *
                </label>
                <select
                  name="priority"
                  value={formData.priority}
                  onChange={handleInputChange}
                  required
                  className="input-field"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>

              {/* Image Upload */}
              <div>
                <label className="block text-sm font-medium text-dark-700 mb-2">
                  Upload Images (Optional - Max 10, 5MB each)
                </label>
                
                <div className="border-2 border-dashed border-dark-300 rounded-lg p-6 text-center hover:border-primary-500 transition-colors">
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageChange}
                    className="hidden"
                    id="imageUpload"
                  />
                  <label
                    htmlFor="imageUpload"
                    className="cursor-pointer flex flex-col items-center"
                  >
                    <FaUpload className="text-4xl text-dark-400 mb-2" />
                    <span className="text-dark-700 font-medium">Click to upload images</span>
                    <span className="text-sm text-dark-500 mt-1">PNG, JPG, GIF up to 5MB</span>
                  </label>
                </div>

                {/* Image Previews */}
                {imagePreviews.length > 0 && (
                  <div className="grid grid-cols-3 md:grid-cols-5 gap-3 mt-4">
                    {imagePreviews.map((preview, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={preview}
                          alt={`Preview ${index + 1}`}
                          className="w-full h-24 object-cover rounded-lg border-2 border-dark-200"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <FaTimes className="text-xs" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={handleCloseRequestForm}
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
                  <span>Submit Request</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Details Modal */}
      {showDetailsModal && selectedRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-lg max-w-4xl w-full my-8">
            <div className="sticky top-0 bg-white border-b border-dark-200 px-6 py-4 flex justify-between items-center rounded-t-lg">
              <h2 className="text-2xl font-bold text-dark-800">Request Details</h2>
              <button
                onClick={() => setShowDetailsModal(false)}
                className="text-dark-500 hover:text-dark-700"
              >
                <FaTimes className="text-2xl" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Status & Priority */}
              <div className="flex flex-wrap gap-3">
                <span className={`badge ${getStatusColor(selectedRequest.status)}`}>
                  {selectedRequest.status.replace('-', ' ').toUpperCase()}
                </span>
                <span className={`badge ${getPriorityColor(selectedRequest.priority)}`}>
                  {selectedRequest.priority.toUpperCase()} Priority
                </span>
                <span className="badge badge-info">
                  {getModificationTypeLabel(selectedRequest.modificationType)}
                </span>
              </div>

              {/* Title */}
              <div>
                <h3 className="text-2xl font-bold text-dark-800">
                  {selectedRequest.title}
                </h3>
              </div>

              {/* Vehicle Info */}
              <div className="bg-primary-50 p-4 rounded-lg">
                <h4 className="font-semibold text-dark-800 mb-2 flex items-center space-x-2">
                  <FaCar className="text-primary-600" />
                  <span>Vehicle Information</span>
                </h4>
                <p className="text-dark-700">
                  {selectedRequest.vehicle?.make} {selectedRequest.vehicle?.model} - {selectedRequest.vehicle?.licensePlate}
                </p>
              </div>

              {/* Description */}
              <div>
                <h4 className="font-semibold text-dark-800 mb-2">Description</h4>
                <p className="text-dark-700 whitespace-pre-wrap">{selectedRequest.description}</p>
              </div>

              {/* Budget */}
              {(selectedRequest.budgetMin > 0 || selectedRequest.budgetMax > 0) && (
                <div className="bg-accent-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-dark-800 mb-2 flex items-center space-x-2">
                    <FaDollarSign className="text-accent-600" />
                    <span>Budget Range</span>
                  </h4>
                  <p className="text-dark-700 text-lg">
                    ${parseFloat(selectedRequest.budgetMin).toLocaleString()} - ${parseFloat(selectedRequest.budgetMax).toLocaleString()}
                  </p>
                </div>
              )}

              {/* Estimated Cost & Duration (if provided by employee) */}
              {selectedRequest.estimatedCost > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-green-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-dark-800 mb-2">Estimated Cost</h4>
                    <p className="text-dark-700 text-xl font-bold">
                      ${parseFloat(selectedRequest.estimatedCost).toLocaleString()}
                    </p>
                  </div>
                  {selectedRequest.estimatedDuration > 0 && (
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <h4 className="font-semibold text-dark-800 mb-2">Estimated Duration</h4>
                      <p className="text-dark-700 text-xl font-bold">
                        {selectedRequest.estimatedDuration} day(s)
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Review Notes (if any) */}
              {selectedRequest.reviewNotes && (
                <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
                  <h4 className="font-semibold text-dark-800 mb-2 flex items-center space-x-2">
                    <FaInfoCircle className="text-yellow-600" />
                    <span>Review Notes</span>
                  </h4>
                  <p className="text-dark-700">{selectedRequest.reviewNotes}</p>
                </div>
              )}

              {/* Uploaded Images */}
              {selectedRequest.uploadedImages && selectedRequest.uploadedImages.length > 0 && (
                <div>
                  <h4 className="font-semibold text-dark-800 mb-3 flex items-center space-x-2">
                    <FaFileImage className="text-primary-600" />
                    <span>Uploaded Images ({selectedRequest.uploadedImages.length})</span>
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {selectedRequest.uploadedImages.map((image, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={`http://localhost:5000${image}`}
                          alt={`Modification ${index + 1}`}
                          className="w-full h-32 object-cover rounded-lg border-2 border-dark-200 cursor-pointer hover:border-primary-500 transition-colors"
                          onClick={() => window.open(`http://localhost:5000${image}`, '_blank')}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Timestamps */}
              <div className="text-sm text-dark-600 space-y-1 border-t pt-4">
                <p>Submitted: {new Date(selectedRequest.createdAt).toLocaleString()}</p>
                {selectedRequest.reviewDate && (
                  <p>Reviewed: {new Date(selectedRequest.reviewDate).toLocaleString()}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ModificationRequest;
