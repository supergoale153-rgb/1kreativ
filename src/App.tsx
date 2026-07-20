import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';
import LandingPage from './components/LandingPage';
import AuthPage from './components/AuthPage';
import TeacherDashboard from './components/TeacherDashboard';
import StudentDashboard from './components/StudentDashboard';
import ForgotPassword from './components/ForgotPassword';
import ClassDetail from './components/ClassDetail';
import Profile from './components/Profile';
import Settings from './components/Settings';
import Help from './components/Help';

function App() {
  const [session, setSession] = useState<any>(null);
  const [role, setRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [roleLoading, setRoleLoading] = useState(false);

  const fetchRole = async (userId: string) => {
  setRoleLoading(true);

  try {
    console.log("Fetching role for user:", userId);

    const { data: profile, error } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", userId)
      .maybeSingle();

    console.log("Profile result:", profile);
    console.log("Profile error:", error);

    if (error) {
      throw error;
    }

   setRole(profile?.role ?? null);
   console.log("Role set to:", profile?.role ?? null);
  } catch (err) {
    console.error("fetchRole failed:", err);
    setRole(null);
  } finally {
    // This ALWAYS runs, even if there's an error
    setRoleLoading(false);
  }
};

  useEffect(() => {
    const initSession = async () => {
      const { data } = await supabase.auth.getSession();

      console.log('Initial session:', data.session);

      setSession(data.session);

      if (data.session?.user) {
        await fetchRole(data.session.user.id);
      }

      setLoading(false);
    };

    initSession();

const { data: listener } = supabase.auth.onAuthStateChange(
  (event, session) => {
    console.log("Auth event:", event);

    setSession(session);

    if (!session) {
      setRole(null);
      return;
    }

    // Ignore the initial event because initSession() already handles it
    if (event === "INITIAL_SESSION") {
      return;
    }

    fetchRole(session.user.id);
  }
);

return () => {
  listener.subscription.unsubscribe();
};
  }, []);

  if (loading || (session && roleLoading)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/profile" element={<Profile />} />
<Route path="/settings" element={<Settings />} />
<Route path="/help" element={<Help />} />
        <Route
          path="/"
          element={
            session ? (
              role === 'teacher' ? <Navigate to="/teacher" replace /> :
              role === 'student' ? <Navigate to="/student" replace /> :
              <Navigate to="/auth" replace />
            ) : <LandingPage />
          }
        />

        <Route
          path="/auth"
          element={
            session ? (
              role === 'teacher' ? <Navigate to="/teacher" replace /> :
              role === 'student' ? <Navigate to="/student" replace /> :
              <div className="p-8">
                <h2>Debug</h2>
                <p>Role: {String(role)}</p>
                <button
                  onClick={async () => {
const { error } = await supabase.auth.signOut();

if (error) {
  console.error(error);
}

window.location.reload();
                  }}
                >
                  Sign out
                </button>
              </div>
            ) : <AuthPage />
          }
        />

        <Route path="/forgot-password" element={<ForgotPassword />} />

        <Route
          path="/teacher"
          element={
            session ? (
              role === 'teacher' ? <TeacherDashboard /> :
              role === 'student' ? <Navigate to="/student" replace /> :
              <Navigate to="/auth" replace />
            ) : <Navigate to="/auth" replace />
          }
        />

        <Route
          path="/teacher/class/:classId"
          element={
            session ? (
              role === 'teacher' ? <ClassDetail /> :
              role === 'student' ? <Navigate to="/student" replace /> :
              <Navigate to="/auth" replace />
            ) : <Navigate to="/auth" replace />
          }
        />

        <Route
          path="/student"
          element={
            session ? (
              role === 'student' ? <StudentDashboard /> :
              role === 'teacher' ? <Navigate to="/teacher" replace /> :
              <Navigate to="/auth" replace />
            ) : <Navigate to="/auth" replace />
          }
        />

        <Route
          path="/student/class/:classId"
          element={
            session ? (
              role === 'student' ? <ClassDetail /> :
              role === 'teacher' ? <Navigate to="/teacher" replace /> :
              <Navigate to="/auth" replace />
            ) : <Navigate to="/auth" replace />
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;