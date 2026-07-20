import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { ArrowLeft, Bell, Globe, Lock, Trash2, AlertTriangle, Moon, Sun } from 'lucide-react';

export default function Settings() {
  const navigate = useNavigate();
  const [setUser] = useState<any>(null);
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem("kretiv-dark-mode");
    return saved === "true";
  });

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) navigate('/auth');
      else setUser(data.user);
    });
  }, []);

  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    localStorage.setItem("kretiv-dark-mode", String(newMode));
    if (newMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <header className="bg-white dark:bg-gray-900 border-b dark:border-gray-800 sticky top-0 z-40">
        <div className="max-w-3xl mx-auto px-4 h-16 flex items-center">
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white">
            <ArrowLeft className="w-5 h-5" /> Back
          </button>
          <h1 className="ml-4 text-lg font-bold dark:text-white">Settings</h1>
        </div>
      </header>
      <main className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        <div className="bg-white dark:bg-gray-800 rounded-2xl border dark:border-gray-700 overflow-hidden">
          <div className="px-6 py-4 border-b dark:border-gray-700 flex items-center gap-3">
            <Bell className="w-5 h-5 text-blue-600" />
            <h2 className="font-bold dark:text-white">Notifications</h2>
          </div>
          <div className="px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-xl flex items-center justify-center"><Bell className="w-5 h-5 text-gray-600 dark:text-gray-400" /></div>
              <div><p className="font-semibold text-sm dark:text-white">Email Notifications</p><p className="text-xs text-gray-500 dark:text-gray-400">Receive updates via email</p></div>
            </div>
            <div className="w-12 h-7 bg-blue-600 rounded-full relative"><div className="absolute right-0.5 top-0.5 w-6 h-6 bg-white rounded-full shadow-sm" /></div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl border dark:border-gray-700 overflow-hidden">
          <div className="px-6 py-4 border-b dark:border-gray-700 flex items-center gap-3">
            <Globe className="w-5 h-5 text-blue-600" />
            <h2 className="font-bold dark:text-white">Preferences</h2>
          </div>
          <div className="px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-xl flex items-center justify-center"><Globe className="w-5 h-5 text-gray-600 dark:text-gray-400" /></div>
              <div><p className="font-semibold text-sm dark:text-white">Language</p></div>
            </div>
            <select className="px-3 py-2 border dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm"><option>English</option></select>
          </div>
          <div className="px-6 py-4 flex items-center justify-between border-t dark:border-gray-700">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-xl flex items-center justify-center">
                {darkMode ? <Sun className="w-5 h-5 text-amber-500" /> : <Moon className="w-5 h-5 text-gray-600 dark:text-gray-400" />}
              </div>
              <div><p className="font-semibold text-sm dark:text-white">{darkMode ? "Light Mode" : "Dark Mode"}</p></div>
            </div>
            <button onClick={toggleDarkMode} className={`w-12 h-7 rounded-full relative transition-colors ${darkMode ? 'bg-blue-600' : 'bg-gray-300'}`}>
              <div className={`absolute top-0.5 w-6 h-6 bg-white rounded-full shadow-sm transition-transform ${darkMode ? 'translate-x-5' : 'translate-x-0.5'}`} />
            </button>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl border dark:border-gray-700 overflow-hidden">
          <div className="px-6 py-4 border-b dark:border-gray-700 flex items-center gap-3">
            <Lock className="w-5 h-5 text-blue-600" />
            <h2 className="font-bold dark:text-white">Security</h2>
          </div>
          <button onClick={() => navigate('/forgot-password')} className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-xl flex items-center justify-center"><Lock className="w-5 h-5 text-gray-600 dark:text-gray-400" /></div>
              <div><p className="font-semibold text-sm dark:text-white">Change Password</p></div>
            </div>
          </button>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-red-200 dark:border-red-900/50 overflow-hidden">
          <div className="px-6 py-4 border-b border-red-100 dark:border-red-900/30 bg-red-50 dark:bg-red-900/20 flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600" />
            <h2 className="font-bold text-red-700 dark:text-red-400">Danger Zone</h2>
          </div>
          <div className="px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-red-50 dark:bg-red-900/20 rounded-xl flex items-center justify-center"><Trash2 className="w-5 h-5 text-red-500" /></div>
              <div><p className="font-semibold text-sm text-red-600 dark:text-red-400">Delete Account</p></div>
            </div>
            <button onClick={() => { if (confirm('Permanently delete your account?')) alert('Coming soon'); }} className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-semibold hover:bg-red-700">
              Delete
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}