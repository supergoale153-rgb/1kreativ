import { useNavigate } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';

export default function Navbar() {
  const navigate = useNavigate();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-teal-400 rounded-xl flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>

            <span className="text-xl font-bold text-gray-900">
              Kretiv
            </span>
          </div>


          {/* Navigation */}
          <div className="hidden md:flex items-center gap-8">

            <a href="#home" className="text-gray-700 hover:text-blue-600">
              Home
            </a>

            <a href="#features" className="text-gray-700 hover:text-blue-600">
              Features
            </a>

            <a href="#about" className="text-gray-700 hover:text-blue-600">
              About
            </a>

          </div>


          {/* Buttons */}
          <div className="flex items-center gap-3">

            <button
              onClick={() => navigate('/auth?mode=login')}
              className="px-5 py-2 text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50"
            >
              Login
            </button>


            <button
              onClick={() => navigate('/auth?mode=signup')}
              className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Sign Up
            </button>

          </div>


        </div>

      </div>
    </nav>
  );
}