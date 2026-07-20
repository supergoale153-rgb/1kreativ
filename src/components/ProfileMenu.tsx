import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import {
  ChevronDown,
  User,
  Settings,
  HelpCircle,
  LogOut,
  Trash2,
  Moon,
  Sun,
  Shield,
} from "lucide-react";

interface ProfileMenuProps {
  user: any;
}

export default function ProfileMenu({ user }: ProfileMenuProps) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem("kretiv-dark-mode");
    if (saved !== null) return saved === "true";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("kretiv-dark-mode", String(darkMode));
  }, [darkMode]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  async function signOut() {
    await supabase.auth.signOut();
    navigate("/");
  }

  function deleteAccount() {
    const ok = window.confirm(
      "Are you sure?\n\nThis will permanently delete your account."
    );
    if (!ok) return;
    alert("Delete Account will be connected to Supabase later.");
  }

  const initials = user?.email?.charAt(0).toUpperCase() || "U";
  const fullName = user?.user_metadata?.full_name || "User";
  const role = user?.user_metadata?.role || "student";

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition"
      >
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-teal-400 text-white flex items-center justify-center font-bold text-sm shadow-md">
          {initials}
        </div>
        <div className="hidden md:block text-left">
          <p className="text-sm font-bold text-gray-900 dark:text-white leading-tight">
            {fullName}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400 capitalize flex items-center gap-1">
            <Shield className="w-3 h-3" />
            {role}
          </p>
        </div>
        <ChevronDown
          className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div className="absolute right-0 mt-3 w-72 bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden z-50">
          {/* User info header */}
          <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-teal-400 text-white flex items-center justify-center font-bold text-sm">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="font-bold text-gray-900 dark:text-white truncate">{fullName}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{user?.email}</p>
              </div>
            </div>
          </div>

          {/* Menu items */}
          <div className="py-1">
            <button
              onClick={() => { navigate("/profile"); setOpen(false); }}
              className="w-full flex items-center gap-3 px-5 py-3 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              <User className="w-[18px] h-[18px] text-gray-400 dark:text-gray-500" />
              My Profile
            </button>

            <button
              onClick={() => { navigate("/settings"); setOpen(false); }}
              className="w-full flex items-center gap-3 px-5 py-3 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              <Settings className="w-[18px] h-[18px] text-gray-400 dark:text-gray-500" />
              Settings
            </button>

            <button
              onClick={() => { navigate("/help"); setOpen(false); }}
              className="w-full flex items-center gap-3 px-5 py-3 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              <HelpCircle className="w-[18px] h-[18px] text-gray-400 dark:text-gray-500" />
              Help Center
            </button>

            <button
              onClick={() => { setDarkMode(!darkMode); }}
              className="w-full flex items-center gap-3 px-5 py-3 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              {darkMode ? (
                <Sun className="w-[18px] h-[18px] text-amber-500" />
              ) : (
                <Moon className="w-[18px] h-[18px] text-gray-400" />
              )}
              {darkMode ? "Light Mode" : "Dark Mode"}
            </button>
          </div>

          <div className="border-t border-gray-100 dark:border-gray-800 my-1" />

          <div className="py-1">
            <button
              onClick={() => { setOpen(false); signOut(); }}
              className="w-full flex items-center gap-3 px-5 py-3 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              <LogOut className="w-[18px] h-[18px] text-gray-400 dark:text-gray-500" />
              Sign Out
            </button>

            <button
              onClick={() => { setOpen(false); deleteAccount(); }}
              className="w-full flex items-center gap-3 px-5 py-3 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
            >
              <Trash2 className="w-[18px] h-[18px] text-red-500" />
              Delete Account
            </button>
          </div>
        </div>
      )}
    </div>
  );
}