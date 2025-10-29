import { io } from 'socket.io-client';
import toast from 'react-hot-toast';

const SOCKET_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';

class SocketService {
  constructor() {
    this.socket = null;
    this.listeners = new Map();
  }

  connect(userId, role) {
    if (this.socket?.connected) {
      console.log('Socket already connected');
      return;
    }

    this.socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5
    });

    this.socket.on('connect', () => {
      console.log('✅ Socket connected:', this.socket.id);
      
      // Join user-specific room
      this.socket.emit('join', userId);
      
      // Join employee room if employee
      if (role === 'employee' || role === 'admin') {
        this.socket.emit('join-employee', userId);
      }

      toast.success('Connected to real-time updates', {
        duration: 2000,
        icon: '🔔'
      });
    });

    this.socket.on('disconnect', () => {
      console.log('❌ Socket disconnected');
    });

    this.socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
    });

    // Setup event listeners
    this.setupEventListeners();
  }

  setupEventListeners() {
    if (!this.socket) return;

    // Service events
    this.socket.on('new-service', (data) => {
      console.log('New service created:', data);
      toast.success('New service request received!', {
        duration: 4000,
        icon: '🔧'
      });
      this.emit('service-created', data);
    });

    this.socket.on('service-updated', (data) => {
      console.log('Service updated:', data);
      toast.success('Service status updated!', {
        duration: 3000,
        icon: '🔄'
      });
      this.emit('service-updated', data);
    });

    this.socket.on('service-status-changed', (data) => {
      console.log('Service status changed:', data);
      const statusMessages = {
        'in-progress': 'Your service is now in progress',
        'completed': 'Your service has been completed!',
        'on-hold': 'Your service is on hold',
        'cancelled': 'Your service has been cancelled'
      };
      
      if (statusMessages[data.status]) {
        toast.success(statusMessages[data.status], {
          duration: 5000,
          icon: '🚗'
        });
      }
      this.emit('service-status-changed', data);
    });

    // Appointment events
    this.socket.on('appointment-confirmed', (data) => {
      console.log('Appointment confirmed:', data);
      toast.success('Your appointment has been confirmed!', {
        duration: 4000,
        icon: '📅'
      });
      this.emit('appointment-confirmed', data);
    });

    this.socket.on('appointment-updated', (data) => {
      console.log('Appointment updated:', data);
      toast.success('Appointment updated!', {
        duration: 3000,
        icon: '🔔'
      });
      this.emit('appointment-updated', data);
    });

    this.socket.on('appointment-reminder', (data) => {
      console.log('Appointment reminder:', data);
      toast.success(`Reminder: You have an appointment tomorrow at ${data.time}`, {
        duration: 6000,
        icon: '⏰'
      });
      this.emit('appointment-reminder', data);
    });

    // Modification request events
    this.socket.on('new-modification-request', (data) => {
      console.log('New modification request:', data);
      toast.success('New modification request received!', {
        duration: 4000,
        icon: '🔨'
      });
      this.emit('modification-request-created', data);
    });

    this.socket.on('modification-status-updated', (data) => {
      console.log('Modification status updated:', data);
      const statusMessages = {
        'under-review': 'Your modification request is under review',
        'approved': 'Your modification request has been approved!',
        'rejected': 'Your modification request has been rejected',
        'in-progress': 'Work has started on your modification',
        'completed': 'Your modification has been completed!'
      };
      
      if (statusMessages[data.status]) {
        toast.success(statusMessages[data.status], {
          duration: 5000,
          icon: '🔧'
        });
      }
      this.emit('modification-status-updated', data);
    });

    // Time log events (for employees)
    this.socket.on('time-log-approved', (data) => {
      console.log('Time log approved:', data);
      toast.success('Your time log has been approved!', {
        duration: 4000,
        icon: '✅'
      });
      this.emit('time-log-approved', data);
    });

    // General notifications
    this.socket.on('notification', (data) => {
      console.log('Notification:', data);
      toast(data.message, {
        duration: 4000,
        icon: data.icon || '🔔',
        style: {
          background: data.type === 'error' ? '#ef4444' : '#3b82f6',
          color: '#fff',
        }
      });
      this.emit('notification', data);
    });
  }

  // Event emitter for components
  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event).push(callback);
  }

  off(event, callback) {
    if (!this.listeners.has(event)) return;
    const callbacks = this.listeners.get(event);
    const index = callbacks.indexOf(callback);
    if (index > -1) {
      callbacks.splice(index, 1);
    }
  }

  emit(event, data) {
    if (!this.listeners.has(event)) return;
    this.listeners.get(event).forEach(callback => callback(data));
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.listeners.clear();
      console.log('Socket disconnected');
    }
  }

  // Manually send events
  sendEvent(event, data) {
    if (this.socket?.connected) {
      this.socket.emit(event, data);
    }
  }
}

// Create singleton instance
const socketService = new SocketService();

export default socketService;
