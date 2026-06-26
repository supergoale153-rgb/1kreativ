import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import {
  GraduationCap,
  LogOut,
  BookOpen,
  Plus,
  X,
  CheckCircle,
  Copy
} from 'lucide-react';

interface Class {
  id: string;
  name: string;
  description: string | null;
  invite_code: string;
  teacher_id: string;
  created_at: string;
}

export default function TeacherDashboard() {
  const navigate = useNavigate();

  const [classes, setClasses] = useState<Class[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  const [showCreateModal, setShowCreateModal] = useState(false);

  const [className, setClassName] = useState('');
  const [description, setDescription] = useState('');

  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // ---------------- FETCH CLASSES ----------------
  const fetchClasses = useCallback(async () => {
    const { data: userData } = await supabase.auth.getUser();

    if (!userData.user) return;

    setUser(userData.user);

    const { data, error } = await supabase
      .from('classes')
      .select('*')
      .eq('teacher_id', userData.user.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error(error);
      setLoading(false);
      return;
    }

    setClasses(data || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchClasses();
  }, [fetchClasses]);

  // ---------------- INVITE CODE ----------------
  const generateInviteCode = () =>
    Math.random().toString(36).substring(2, 8).toUpperCase();

  // ---------------- CREATE CLASS ----------------
  const createClass = async (e: React.FormEvent) => {
    e.preventDefault(); // ✅ MUST BE FIRST

    if (!user) return;

    setCreating(true);
    setError('');
    setSuccess('');

    const { error } = await supabase.from('classes').insert([
      {
        teacher_id: user.id,
        name: className,
        description,
        invite_code: generateInviteCode(),
      },
    ]);

    setCreating(false);

    if (error) {
      console.error(error);
      setError(error.message);
      return;
    }

    // success
    setSuccess('Class created successfully!');

    setClassName('');
    setDescription('');

    await fetchClasses();

    setTimeout(() => {
      setShowCreateModal(false);
      setSuccess('');
    }, 1000);
  };

  // ---------------- LOGOUT ----------------
  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  // ---------------- LOADING ----------------
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // ---------------- UI ----------------
  return (
    <div className="min-h-screen bg-gray-50">

      {/* HEADER */}
      <header className="bg-white border-b sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex justify-between items-center">

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <span className="font-bold text-xl">Kreativ</span>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">{user?.email}</span>

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 hover:bg-gray-100 rounded-lg"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>

        </div>
      </header>

      {/* MAIN */}
      <main className="max-w-7xl mx-auto px-6 py-8">

        {/* TOP BAR */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">My Classes</h1>
            <p className="text-gray-600">Create and manage classes</p>
          </div>

          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-lg"
          >
            <Plus className="w-5 h-5" />
            Create Class
          </button>
        </div>

        {/* EMPTY STATE */}
        {classes.length === 0 ? (
          <div className="bg-white p-16 text-center rounded-2xl border">
            <BookOpen className="w-14 h-14 mx-auto text-gray-300 mb-4" />
            <h2 className="text-xl font-semibold">No classes yet</h2>
            <p className="text-gray-600 mb-6">Create your first class</p>

            <button
              onClick={() => setShowCreateModal(true)}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg"
            >
              Create Class
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">

            {classes.map((cls) => (
              <motion.div
                key={cls.id}
                whileHover={{ y: -4 }}
                onClick={() => navigate(`/teacher/class/${cls.id}`)}
                className="bg-white p-6 rounded-2xl border cursor-pointer shadow-sm"
              >

                <div className="flex justify-between mb-4">
                  <BookOpen className="text-blue-600" />

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      navigator.clipboard.writeText(cls.invite_code);
                      alert("Invite code copied!");
                    }}
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>

                <h2 className="font-semibold text-lg">{cls.name}</h2>

                {cls.description && (
                  <p className="text-sm text-gray-600 mt-1">
                    {cls.description}
                  </p>
                )}

                <p className="mt-4 text-sm text-blue-600 font-mono">
                  {cls.invite_code}
                </p>

              </motion.div>
            ))}

          </div>
        )}

      </main>

      {/* MODAL */}
      <AnimatePresence>
        {showCreateModal && (
          <motion.div
            className="fixed inset-0 bg-black/50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >

            <motion.div
              className="bg-white w-full max-w-lg rounded-2xl p-6"
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
            >

              <div className="flex justify-between mb-4">
                <h2 className="text-xl font-bold">Create Class</h2>

                <button onClick={() => setShowCreateModal(false)}>
                  <X />
                </button>
              </div>

              <form onSubmit={createClass} className="space-y-4">

                {error && <p className="text-red-500">{error}</p>}
                {success && (
                  <p className="text-green-600 flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" />
                    {success}
                  </p>
                )}

                <input
                  className="w-full border p-3 rounded-lg"
                  placeholder="Class name"
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                  required
                />

                <textarea
                  className="w-full border p-3 rounded-lg"
                  placeholder="Description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />

                <div className="flex gap-3">

                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="flex-1 border rounded-lg py-3"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={creating}
                    className="flex-1 bg-blue-600 text-white rounded-lg py-3"
                  >
                    {creating ? "Creating..." : "Create"}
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