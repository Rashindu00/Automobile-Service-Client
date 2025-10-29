import { Link } from 'react-router-dom';
import { FaCar, FaCheckCircle, FaUsers, FaClock, FaTools } from 'react-icons/fa';

const Landing = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-accent-50">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <div className="flex justify-center mb-6">
            <div className="bg-gradient-to-br from-primary-500 to-accent-500 p-6 rounded-3xl shadow-2xl">
              <FaCar className="text-7xl text-white" />
            </div>
          </div>
          <h1 className="text-5xl md:text-6xl font-bold text-dark-800 mb-4">
            Automobile Service
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-accent-600">
              Management System
            </span>
          </h1>
          <p className="text-xl text-dark-600 mb-8 max-w-2xl mx-auto">
            Streamline your vehicle service operations with our comprehensive management platform
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="btn-primary text-lg px-8 py-3">
              Get Started
            </Link>
            <Link to="/login" className="btn-secondary text-lg px-8 py-3">
              Sign In
            </Link>
          </div>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          <div className="card text-center">
            <div className="flex justify-center mb-4">
              <div className="bg-primary-100 p-4 rounded-full">
                <FaCheckCircle className="text-3xl text-primary-600" />
              </div>
            </div>
            <h3 className="text-lg font-semibold text-dark-800 mb-2">Service Tracking</h3>
            <p className="text-dark-600 text-sm">
              Real-time progress updates on all your vehicle services
            </p>
          </div>

          <div className="card text-center">
            <div className="flex justify-center mb-4">
              <div className="bg-accent-100 p-4 rounded-full">
                <FaClock className="text-3xl text-accent-600" />
              </div>
            </div>
            <h3 className="text-lg font-semibold text-dark-800 mb-2">Easy Booking</h3>
            <p className="text-dark-600 text-sm">
              Schedule appointments with just a few clicks
            </p>
          </div>

          <div className="card text-center">
            <div className="flex justify-center mb-4">
              <div className="bg-green-100 p-4 rounded-full">
                <FaUsers className="text-3xl text-green-600" />
              </div>
            </div>
            <h3 className="text-lg font-semibold text-dark-800 mb-2">Expert Team</h3>
            <p className="text-dark-600 text-sm">
              Professional mechanics and specialists
            </p>
          </div>

          <div className="card text-center">
            <div className="flex justify-center mb-4">
              <div className="bg-purple-100 p-4 rounded-full">
                <FaTools className="text-3xl text-purple-600" />
              </div>
            </div>
            <h3 className="text-lg font-semibold text-dark-800 mb-2">Custom Mods</h3>
            <p className="text-dark-600 text-sm">
              Request and track custom modifications
            </p>
          </div>
        </div>

        {/* CTA Section */}
        <div className="card bg-gradient-to-r from-primary-500 to-accent-500 text-white text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-lg mb-6 opacity-90">
            Join thousands of satisfied customers managing their vehicle services efficiently
          </p>
          <Link to="/register" className="inline-block bg-white text-primary-600 font-semibold px-8 py-3 rounded-lg hover:bg-dark-50 transition-colors">
            Create Free Account
          </Link>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-dark-800 text-white py-8 mt-16">
        <div className="container mx-auto px-4 text-center">
          <p className="text-dark-300">
            © 2025 Automobile Service Management System. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
