import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Hero() {
  const navigate = useNavigate();

  return (
    <section id="home" className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto text-center">

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-gray-900">
            Empower Your <span className="text-blue-600">Classroom</span>
          </h1>

          <p className="mt-6 text-xl text-gray-600 max-w-2xl mx-auto">
            The modern platform for teachers and students. Share files,
            manage classes, assign grades, and stay connected.
          </p>


          <button
            onClick={() => navigate('/auth')}
            className="mt-10 px-8 py-4 bg-blue-600 text-white rounded-xl font-semibold text-lg hover:bg-blue-700 flex items-center gap-2 mx-auto"
          >
            Get Started
            <ArrowRight className="w-5 h-5"/>
          </button>

        </motion.div>

      </div>
    </section>
  );
}