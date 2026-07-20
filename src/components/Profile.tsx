import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { ArrowLeft, User, Mail, GraduationCap, Calendar, Save } from 'lucide-react';

export default function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) { navigate('/auth'); return; }
    setUser(userData.user);

    const { data: profileData } = await supabase
      .from('profiles').select('*').eq('id', userData.user.id).maybeSingle();

    setProfile(profileData);
    setFullName(profileData?.full_name || userData.user.user_metadata?.full_name || '');
    setLoading(false);
  };

  const handleSave = async () => {
    await supabase.from('profiles').upsert({
      id: user.id,
      full_name: fullName,
      role: profile?.role || user.user_metadata?.role || 'student',
    });
    alert('Profile saved!');
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>;

  const role = profile?.role || user?.user_metadata?.role || 'student';
  const joinedDate = user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'Unknown';

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <header className="bg-white dark:bg-gray-900 border-b dark:border-gray-800 sticky top-0 z-40">
        <div className="max-w-3xl mx-auto px-4 h-16 flex items-center">
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white">
            <ArrowLeft className="w-5 h-5" /> Back
          </button>
          <h1 className="ml-4 text-lg font-bold dark:text-white">My Profile</h1>
        </div>
      </header>
      <main className="max-w-3xl mx-auto px-4 py-8">
        <div className="bg-white dark:bg-gray-800 rounded-2xl border dark:border-gray-700 p-8">
          <div className="h-24 bg-gradient-to-r from-blue-500 to-teal-400 rounded-xl mb-8" />
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Full Name</label>
              <div className="relative"><User className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full pl-10 pr-4 py-2.5 border dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
              <div className="relative"><Mail className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input type="email" value={user?.email || ''} disabled className="w-full pl-10 pr-4 py-2.5 border dark:border-gray-600 dark:bg-gray-700 dark:text-gray-400 rounded-lg bg-gray-50 cursor-not-allowed" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Role</label>
              <div className="relative"><GraduationCap className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input type="text" value={role.charAt(0).toUpperCase() + role.slice(1)} disabled className="w-full pl-10 pr-4 py-2.5 border dark:border-gray-600 dark:bg-gray-700 dark:text-gray-400 rounded-lg bg-gray-50 cursor-not-allowed capitalize" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Member Since</label>
              <div className="relative"><Calendar className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input type="text" value={joinedDate} disabled className="w-full pl-10 pr-4 py-2.5 border dark:border-gray-600 dark:bg-gray-700 dark:text-gray-400 rounded-lg bg-gray-50 cursor-not-allowed" />
              </div>
            </div>
            <button onClick={handleSave} className="w-full py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 flex items-center justify-center gap-2">
              <Save className="w-4 h-4" /> Save Changes
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}