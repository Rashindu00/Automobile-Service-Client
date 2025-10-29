import { useEffect, useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { FaWrench, FaSpinner, FaEye, FaCheck, FaTimes, FaUser, FaCar, FaUserTie } from 'react-icons/fa';

const AdminModifications = () => {
  const [modifications, setModifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [reviewNotes, setReviewNotes] = useState('');
  const [processing, setProcessing] = useState(false);
  const [employees, setEmployees] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState('');

  useEffect(() => {
    fetchModifications();
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const response = await api.get('/users?role=employee');
      setEmployees(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch employees:', error);
    }
  };

  const fetchModifications = async () => {
    try {
      setLoading(true);
      const response = await api.get('/modifications');
      setModifications(response.data.data);
    } catch (error) {
      toast.error('Failed to load modification requests');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (request) => {
    setSelectedRequest(request);
    setReviewNotes(request.reviewNotes || '');
    setSelectedEmployee(request.assignedEmployeeId || '');
    setShowDetailsModal(true);
  };

  const handleUpdateStatus = async (status) => {
    if (!selectedRequest) return;

    try {
      setProcessing(true);
      await api.patch(`/modifications/${selectedRequest.id}/status`, {
        status,
        reviewNotes,
        assignedEmployeeId: selectedEmployee || null
      });

      toast.success(`Request ${status === 'approved' ? 'approved' : status === 'rejected' ? 'rejected' : 'updated'} successfully`);
      setShowDetailsModal(false);
      setSelectedRequest(null);
      setReviewNotes('');
      setSelectedEmployee('');
      fetchModifications();
    } catch (error) {
      toast.error('Failed to update request status');
      console.error(error);
    } finally {
      setProcessing(false);
    }
  };

  const handleAssignEmployee = async () => {
    if (!selectedRequest || !selectedEmployee) {
      toast.error('Please select an employee');
      return;
    }

    try {
      setProcessing(true);
      await api.patch(`/modifications/${selectedRequest.id}/status`, {
        assignedEmployeeId: selectedEmployee
      });

      toast.success('Employee assigned successfully');
      setShowDetailsModal(false);
      setSelectedRequest(null);
      setSelectedEmployee('');
      fetchModifications();
    } catch (error) {
      toast.error('Failed to assign employee');
      console.error(error);
    } finally {
      setProcessing(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'badge-warning',
      'in-review': 'badge-info',
      approved: 'badge-success',
      rejected: 'badge-danger',
      completed: 'badge-success'
    };
    return colors[status] || 'badge-secondary';
  };

  const formatCurrency = (amount) => {
    return `$${parseFloat(amount || 0).toFixed(2)}`;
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
      <div className="mb-8">
        <div className="flex items-center space-x-3">
          <FaWrench className="text-3xl text-primary-600" />
          <div>
            <h1 className="text-3xl font-bold text-dark-800">Modification Requests</h1>
            <p className="text-dark-600 mt-1">Review and manage customer modification requests</p>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="card bg-gradient-to-br from-yellow-500 to-yellow-600 text-white">
          <p className="text-yellow-100 text-sm font-medium">Pending</p>
          <h3 className="text-2xl font-bold">
            {modifications.filter(m => m.status === 'pending').length}
          </h3>
        </div>
        <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <p className="text-blue-100 text-sm font-medium">In Review</p>
          <h3 className="text-2xl font-bold">
            {modifications.filter(m => m.status === 'in-review').length}
          </h3>
        </div>
        <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white">
          <p className="text-green-100 text-sm font-medium">Approved</p>
          <h3 className="text-2xl font-bold">
            {modifications.filter(m => m.status === 'approved').length}
          </h3>
        </div>
        <div className="card bg-gradient-to-br from-red-500 to-red-600 text-white">
          <p className="text-red-100 text-sm font-medium">Rejected</p>
          <h3 className="text-2xl font-bold">
            {modifications.filter(m => m.status === 'rejected').length}
          </h3>
        </div>
      </div>

      {/* Modifications Table */}
      <div className="card">
        <div className="overflow-x-auto">
          {modifications.length === 0 ? (
            <div className="text-center py-12">
              <FaWrench className="text-5xl text-dark-400 mx-auto mb-4" />
              <p className="text-dark-600">No modification requests found</p>
            </div>
          ) : (
            <table className="min-w-full">
              <thead className="bg-dark-100">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-dark-700 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-dark-700 uppercase tracking-wider">
                    Vehicle
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-dark-700 uppercase tracking-wider">
                    Modification Type
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-dark-700 uppercase tracking-wider">
                    Description
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-dark-700 uppercase tracking-wider">
                    Budget
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-dark-700 uppercase tracking-wider">
                    Assigned To
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-dark-700 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-dark-700 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-dark-200">
                {modifications.map((mod) => (
                  <tr key={mod.id} className="hover:bg-dark-50">
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <FaUser className="text-dark-400 mr-2" />
                        <div>
                          <div className="text-sm font-medium text-dark-900">
                            {mod.customer?.name || 'N/A'}
                          </div>
                          <div className="text-sm text-dark-500">
                            {mod.customer?.email || 'N/A'}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <FaCar className="text-dark-400 mr-2" />
                        <div>
                          <div className="text-sm font-medium text-dark-900">
                            {mod.vehicle?.make} {mod.vehicle?.model}
                          </div>
                          <div className="text-sm text-dark-500">
                            {mod.vehicle?.licensePlate}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className="text-sm text-dark-900 capitalize">
                        {mod.modificationType?.replace('-', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="text-sm text-dark-900 max-w-xs truncate">
                        {mod.description}
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="text-sm text-dark-900">
                        {formatCurrency(mod.estimatedCost)}
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      {mod.assignedEmployee ? (
                        <div className="flex items-center">
                          <FaUserTie className="text-primary-500 mr-2" />
                          <div>
                            <div className="text-sm font-medium text-dark-900">
                              {mod.assignedEmployee.name}
                            </div>
                            <div className="text-xs text-dark-500">
                              #{mod.assignedEmployee.employeeId}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <span className="text-sm text-dark-400 italic">Unassigned</span>
                      )}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className={`badge ${getStatusColor(mod.status)}`}>
                        {mod.status}
                      </span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm">
                      <button
                        onClick={() => handleViewDetails(mod)}
                        className="btn btn-sm btn-primary"
                      >
                        <FaEye className="mr-1" />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Details Modal */}
      {showDetailsModal && selectedRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h2 className="text-2xl font-bold text-dark-800 mb-6">
                Modification Request Details
              </h2>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="text-sm font-medium text-dark-600">Customer</label>
                  <p className="text-dark-900">{selectedRequest.customer?.name}</p>
                  <p className="text-sm text-dark-500">{selectedRequest.customer?.email}</p>
                  <p className="text-sm text-dark-500">{selectedRequest.customer?.phone}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-dark-600">Vehicle</label>
                  <p className="text-dark-900">
                    {selectedRequest.vehicle?.make} {selectedRequest.vehicle?.model}
                  </p>
                  <p className="text-sm text-dark-500">{selectedRequest.vehicle?.licensePlate}</p>
                  <p className="text-sm text-dark-500">{selectedRequest.vehicle?.year}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-dark-600">Modification Type</label>
                  <p className="text-dark-900 capitalize">
                    {selectedRequest.modificationType?.replace('-', ' ')}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-dark-600">Estimated Cost</label>
                  <p className="text-dark-900 font-bold text-lg">
                    {formatCurrency(selectedRequest.estimatedCost)}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-dark-600">Preferred Date</label>
                  <p className="text-dark-900">
                    {new Date(selectedRequest.preferredDate).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-dark-600">Status</label>
                  <p>
                    <span className={`badge ${getStatusColor(selectedRequest.status)}`}>
                      {selectedRequest.status}
                    </span>
                  </p>
                </div>
              </div>

              <div className="mb-6">
                <label className="text-sm font-medium text-dark-600 block mb-2">Description</label>
                <p className="text-dark-900 bg-dark-50 p-4 rounded-lg">
                  {selectedRequest.description}
                </p>
              </div>

              {selectedRequest.uploadedImages && selectedRequest.uploadedImages.length > 0 && (
                <div className="mb-6">
                  <label className="text-sm font-medium text-dark-600 block mb-2">
                    Uploaded Images
                  </label>
                  <div className="grid grid-cols-3 gap-4">
                    {selectedRequest.uploadedImages.map((image, index) => (
                      <img
                        key={index}
                        src={`http://localhost:5000${image}`}
                        alt={`Modification ${index + 1}`}
                        className="w-full h-32 object-cover rounded-lg border-2 border-dark-200"
                      />
                    ))}
                  </div>
                </div>
              )}

              <div className="mb-6">
                <label className="text-sm font-medium text-dark-600 block mb-2">
                  Review Notes
                </label>
                <textarea
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  className="input w-full h-24"
                  placeholder="Add review notes..."
                />
              </div>

              {/* Employee Assignment */}
              <div className="mb-6">
                <label className="text-sm font-medium text-dark-600 block mb-2">
                  <FaUserTie className="inline mr-2" />
                  Assign Employee
                </label>
                <div className="flex gap-3">
                  <select
                    value={selectedEmployee}
                    onChange={(e) => setSelectedEmployee(e.target.value)}
                    className="input flex-1"
                  >
                    <option value="">Select Employee</option>
                    {employees.map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.name} - {emp.specialization || 'General'} (#{emp.employeeId})
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={handleAssignEmployee}
                    className="btn btn-primary"
                    disabled={processing || !selectedEmployee}
                  >
                    <FaUserTie className="mr-2" />
                    Assign
                  </button>
                </div>
                {selectedRequest.assignedEmployee && (
                  <div className="mt-3 bg-blue-50 p-3 rounded-lg">
                    <p className="text-sm text-dark-600">Currently Assigned:</p>
                    <p className="text-dark-900 font-medium">
                      {selectedRequest.assignedEmployee.name} (#{selectedRequest.assignedEmployee.employeeId})
                    </p>
                  </div>
                )}
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => {
                    setShowDetailsModal(false);
                    setSelectedRequest(null);
                    setReviewNotes('');
                    setSelectedEmployee('');
                  }}
                  className="btn btn-secondary"
                  disabled={processing}
                >
                  Close
                </button>
                {(selectedRequest.status === 'pending' || selectedRequest.status === 'in-review') && (
                  <>
                    <button
                      onClick={() => handleUpdateStatus('in-review')}
                      className="btn btn-info"
                      disabled={processing}
                    >
                      <FaEye className="mr-2" />
                      {processing ? 'Processing...' : 'Mark In Review'}
                    </button>
                    <button
                      onClick={() => handleUpdateStatus('rejected')}
                      className="btn btn-danger"
                      disabled={processing}
                    >
                      <FaTimes className="mr-2" />
                      {processing ? 'Processing...' : 'Reject'}
                    </button>
                    <button
                      onClick={() => handleUpdateStatus('approved')}
                      className="btn btn-success"
                      disabled={processing}
                    >
                      <FaCheck className="mr-2" />
                      {processing ? 'Processing...' : 'Approve'}
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminModifications;
