import { Zap, Shield, Star } from 'lucide-react';

export default function About() {
  return (
    <section id="about" className="scroll-mt-20 py-20 border-t border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="grid lg:grid-cols-2 gap-12 items-center">

          {/* Left side text */}
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-6">
              About Kretiv
            </h2>

            <div className="space-y-4 text-gray-600">

              <p>
                Kretiv is a comprehensive education platform designed to
                bridge the gap between teachers and students. We believe in
                creating a seamless, intuitive environment where learning can
                flourish.
              </p>

              <p>
                Our mission is to simplify classroom management while
                providing powerful tools for content sharing, student
                engagement, and performance tracking. Teachers can create
                multiple classes, upload various file types with expiration
                controls, and monitor student activity in real-time.
              </p>

              <p>
                For students, Kretiv offers a clean, organized interface to
                access class materials, submit assignments, and receive grades.
                The platform supports a full grading scale from U
                (Unclassified) through to A+, giving teachers flexibility in
                assessment.
              </p>

              <p>
                Built with modern web technologies and a focus on security,
                Kretiv ensures that all educational content is protected
                while remaining easily accessible to authorized users.
              </p>

            </div>
          </div>


          {/* Right side features */}
          <div className="bg-gray-50 rounded-3xl p-8 border border-gray-100">

            <div className="space-y-6">

              <div className="flex items-center gap-4">

                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <Zap className="w-6 h-6 text-blue-600" />
                </div>

                <div>
                  <h4 className="font-semibold text-gray-900">
                    Real-time Updates
                  </h4>

                  <p className="text-sm text-gray-600">
                    See student activity instantly
                  </p>
                </div>

              </div>


              <div className="flex items-center gap-4">

                <div className="w-12 h-12 bg-teal-100 rounded-full flex items-center justify-center">
                  <Shield className="w-6 h-6 text-teal-600" />
                </div>

                <div>
                  <h4 className="font-semibold text-gray-900">
                    Secure File Sharing
                  </h4>

                  <p className="text-sm text-gray-600">
                    Control access with expiration dates
                  </p>
                </div>

              </div>


              <div className="flex items-center gap-4">

                <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center">
                  <Star className="w-6 h-6 text-amber-600" />
                </div>

                <div>
                  <h4 className="font-semibold text-gray-900">
                    Flexible Grading
                  </h4>

                  <p className="text-sm text-gray-600">
                    U, D-, D, C, B-, B, A-, A, A*, A+
                  </p>
                </div>

              </div>

            </div>

          </div>

        </div>

      </div>
    </section>
  );
}