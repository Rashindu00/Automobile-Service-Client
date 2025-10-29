# 🚗 Automobile Service Management - Frontend

A modern React application for managing automobile services, appointments, and vehicle tracking.

## 🎨 Features

- ✅ **User Authentication** - Login/Register with JWT
- ✅ **Customer Dashboard** - View vehicles, services, and appointments
- ✅ **Employee Dashboard** - Manage assigned services and time logging
- ✅ **Real-time Updates** - Socket.io integration
- ✅ **Responsive Design** - Works on all devices
- ✅ **Modern UI** - Tailwind CSS with custom Blue/Orange theme

## 🛠️ Tech Stack

- **Framework**: React 18
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Routing**: React Router DOM
- **State Management**: Zustand
- **HTTP Client**: Axios
- **Real-time**: Socket.io Client
- **Notifications**: React Hot Toast
- **Icons**: React Icons
- **Charts**: Recharts

## 📦 Installation

```bash
# Navigate to client directory
cd Automobile-Service-Client

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will run on `http://localhost:3000`

## 🎨 Color Theme

### Primary (Blue)
- Main: `#3b82f6`
- Used for: Buttons, Links, Active states

### Accent (Orange)
- Main: `#f97316`
- Used for: CTAs, Notifications, Progress

### Dark
- Main: `#1e293b`
- Used for: Text, Backgrounds

## 🚀 Available Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
npm run lint     # Run ESLint
```

## 📁 Project Structure

```
src/
├── components/        # Reusable components
│   ├── Navbar.jsx
│   └── ProtectedRoute.jsx
├── pages/            # Page components
│   ├── Auth/
│   │   ├── Login.jsx
│   │   └── Register.jsx
│   ├── Customer/
│   │   ├── Dashboard.jsx
│   │   ├── VehicleList.jsx
│   │   ├── ServiceList.jsx
│   │   ├── AppointmentBooking.jsx
│   │   └── ModificationRequest.jsx
│   ├── Employee/
│   │   ├── Dashboard.jsx
│   │   └── TimeLogging.jsx
│   └── Landing.jsx
├── services/         # API services
│   └── api.js
├── store/           # State management
│   └── authStore.js
├── App.jsx          # Main app component
├── main.jsx         # Entry point
└── index.css        # Global styles
```

## 🔐 Environment Variables

Create a `.env` file:

```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

## 🌐 API Integration

The app connects to the backend API at `http://localhost:5000/api`

Make sure the backend server is running before starting the frontend.

## 👥 User Roles

- **Customer** - Manage vehicles, book appointments, track services
- **Employee** - View assigned services, log time, update progress
- **Admin** - Full system access

## 📱 Responsive Design

- Mobile: < 768px
- Tablet: 768px - 1024px
- Desktop: > 1024px

## 🎯 Features Roadmap

- [x] Authentication
- [x] Dashboards
- [ ] Vehicle Management (CRUD)
- [ ] Appointment Booking System
- [ ] Service Progress Tracking
- [ ] Time Logging Interface
- [ ] Modification Requests
- [ ] Real-time Notifications
- [ ] Analytics Dashboard
- [ ] Chatbot Integration

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## 📄 License

ISC

---

**Built with ❤️ for Enterprise Application Development**
