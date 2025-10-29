import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { FaCar, FaSignOutAlt, FaUser, FaBell, FaHome } from 'react-icons/fa';

const Navbar = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to={`/${user?.role}/dashboard`} className="flex items-center space-x-2">
            <FaCar className="text-3xl text-primary-500" />
            <span className="text-xl font-bold text-dark-800">
              Auto<span className="text-accent-500">Service</span>
            </span>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-4">
            <Link
              to={`/${user?.role}/dashboard`}
              className="flex items-center space-x-1 px-3 py-2 rounded-lg text-dark-600 hover:bg-primary-50 hover:text-primary-600 transition-colors"
            >
              <FaHome />
              <span>Dashboard</span>
            </Link>

            {user?.role === 'customer' && (
              <>
                <Link
                  to="/customer/vehicles"
                  className="px-3 py-2 rounded-lg text-dark-600 hover:bg-primary-50 hover:text-primary-600 transition-colors"
                >
                  Vehicles
                </Link>
                <Link
                  to="/customer/services"
                  className="px-3 py-2 rounded-lg text-dark-600 hover:bg-primary-50 hover:text-primary-600 transition-colors"
                >
                  Services
                </Link>
                <Link
                  to="/customer/appointments"
                  className="px-3 py-2 rounded-lg text-dark-600 hover:bg-primary-50 hover:text-primary-600 transition-colors"
                >
                  Appointments
                </Link>
              </>
            )}

            {user?.role === 'employee' && (
              <>
                <Link
                  to="/employee/services"
                  className="px-3 py-2 rounded-lg text-dark-600 hover:bg-primary-50 hover:text-primary-600 transition-colors"
                >
                  Services
                </Link>
                <Link
                  to="/employee/time-logging"
                  className="px-3 py-2 rounded-lg text-dark-600 hover:bg-primary-50 hover:text-primary-600 transition-colors"
                >
                  Time Logs
                </Link>
              </>
            )}

            {user?.role === 'admin' && (
              <>
                <Link
                  to="/admin/users"
                  className="px-3 py-2 rounded-lg text-dark-600 hover:bg-primary-50 hover:text-primary-600 transition-colors"
                >
                  Users
                </Link>
                <Link
                  to="/admin/services"
                  className="px-3 py-2 rounded-lg text-dark-600 hover:bg-primary-50 hover:text-primary-600 transition-colors"
                >
                  Assignments
                </Link>
                <Link
                  to="/admin/appointments"
                  className="px-3 py-2 rounded-lg text-dark-600 hover:bg-primary-50 hover:text-primary-600 transition-colors"
                >
                  Appointments
                </Link>
                <Link
                  to="/admin/modifications"
                  className="px-3 py-2 rounded-lg text-dark-600 hover:bg-primary-50 hover:text-primary-600 transition-colors"
                >
                  Modifications
                </Link>
                <Link
                  to="/admin/analytics"
                  className="px-3 py-2 rounded-lg text-dark-600 hover:bg-primary-50 hover:text-primary-600 transition-colors"
                >
                  Analytics
                </Link>
              </>
            )}
          </div>

          {/* User Menu */}
          <div className="flex items-center space-x-4">
            <button className="relative p-2 text-dark-400 hover:text-primary-500 transition-colors">
              <FaBell className="text-xl" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-accent-500 rounded-full"></span>
            </button>

            <div className="flex items-center space-x-3">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-medium text-dark-800">{user?.name}</p>
                <p className="text-xs text-dark-500 capitalize">{user?.role}</p>
              </div>
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-accent-500 rounded-full flex items-center justify-center text-white font-bold">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="p-2 text-dark-400 hover:text-danger hover:bg-red-50 rounded-lg transition-all"
              title="Logout"
            >
              <FaSignOutAlt className="text-xl" />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
