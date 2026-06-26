import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import {
  GraduationCap, LogOut, BookOpen, Plus,
  ChevronRight, X, KeyRound, CheckCircle
} from 'lucide-react';

interface Class {
  id: string;
  name: string;
  description: string | null;
  teacher_id: string;
  created_at: string;
  file_count?: number;
  teacher_name?: string;
}

export default function StudentDashboard() {
  const navigate = useNavigate();
  const [classes, setClasses] = useState<Class[]>([]);
  const [loading, setLoading] = useState(true);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [inviteCode, setInviteCode] = useState('');
  const [joining, setJoining] = useState(false);
  const [joinError, setJoinError] = useState('');
  const [joinSuccess, setJoinSuccess] = useState('');
  const [user, setUser] = useState<any>(null);

  const fetchClasses = useCallback(async () => {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return;
    setUser(userData.user);

   const { data: memberData, error } = await supabase
  .from('class_members')
  .select(`
    class_id,
    classes(
      id,
      name,
      description,
      teacher_id,
      created_at
    )
  `)
  .eq('student_id', userData.user.id);

console.log('Member data:', memberData);
console.log('Member error:', error);

    const enriched = (memberData || []).map((m: any) => ({
      id: m.classes.id,
      name: m.classes.name,
      description: m.classes.description,
      teacher_id: m.classes.teacher_id,
      created_at: m.classes.created_at,
      file_count: 0,
      teacher_name: 'Teacher',
    }));
    setClasses(enriched);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchClasses();
  }, [fetchClasses]);

const joinClass = async (e: React.FormEvent) => {
  e.preventDefault();

  setJoinError("");
  setJoinSuccess("");
  setJoining(true);

  const { data: classData, error: classError } = await supabase
    .from("classes")
    .select("*")
    .eq("invite_code", inviteCode.trim().toUpperCase());

  console.log("Invite code entered:", inviteCode);
  console.log("Classes found:", classData);
  console.log("Class error:", classError);

  if (classError) {
    setJoinError(classError.message);
    setJoining(false);
    return;
  }

  if (!classData || classData.length === 0) {
    setJoinError("Invalid invite code.");
    setJoining(false);
    return;
  }

  const selectedClass = classData[0];

  const { error: insertError } = await supabase
    .from("class_members")
    .insert({
      class_id: selectedClass.id,
      student_id: user!.id,
    });

  if (insertError) {
    setJoinError(insertError.message);
  } else {
    setJoinSuccess("Successfully joined the class!");
    setInviteCode("");
    setTimeout(() => {
      setShowJoinModal(false);
      setJoinSuccess("");
      fetchClasses();
    }, 1500);
  }

  setJoining(false);
};
  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-teal-400 rounded-xl flex items-center justify-center">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900">Kreativ</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600 hidden sm:block">{user?.email}</span>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My Classes</h1>
            <p className="text-gray-600 mt-1">Access your class materials and assignments</p>
          </div>
          <button
            onClick={() => setShowJoinModal(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-sm"
          >
            <Plus className="w-5 h-5" />
            Join Class
          </button>
        </div>

        {classes.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-gray-200">
            <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No classes yet</h3>
            <p className="text-gray-600 mb-6">Join a class using an invite code from your teacher</p>
            <button
              onClick={() => setShowJoinModal(true)}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              Join Class
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {classes.map((cls) => (
              <motion.div
                key={cls.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl border border-gray-200 p-6 hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => navigate(`/student/class/${cls.id}`)}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center">
                    <BookOpen className="w-6 h-6 text-blue-600" />
                  </div>
                  <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-600">
                    {cls.file_count} files
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-1">{cls.name}</h3>
                {cls.description && (
                  <p className="text-sm text-gray-600 mb-3">{cls.description}</p>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">Teacher: {cls.teacher_name}</span>
                  <ChevronRight className="w-5 h-5 text-gray-400" />
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>

      {/* Join Class Modal */}
      <AnimatePresence>
        {showJoinModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Join a Class</h2>
                <button onClick={() => setShowJoinModal(false)} className="text-gray-400 hover:text-gray-600">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={joinClass} className="space-y-4">
                {joinError && (
                  <div className="p-3 bg-red-50 text-red-600 rounded-lg text-sm">{joinError}</div>
                )}
                {joinSuccess && (
                  <div className="p-3 bg-green-50 text-green-600 rounded-lg text-sm flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" />
                    {joinSuccess}
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Invite Code</label>
                  <div className="relative">
                    <KeyRound className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      required
                      value={inviteCode}
                      onChange={(e) => setInviteCode(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none font-mono uppercase"
                      placeholder="Enter class invite code"
                    />
                  </div>
                </div>
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowJoinModal(false)}
                    className="flex-1 py-2.5 border border-gray-200 rounded-lg font-medium hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={joining}
                    className="flex-1 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50"
                  >
                    {joining ? 'Joining...' : 'Join Class'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
