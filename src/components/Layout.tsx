import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/AuthContext';
import { auth } from '../lib/firebase';
import { Home, Calendar, MessageSquare, User, LogOut, Search, MapPin, Sparkles, Moon, Sun, Bell } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { getIPLocation } from '../lib/gemini';
import { useTheme } from '../lib/ThemeContext';
import NotificationBell from './NotificationBell';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, profile } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [currentLocation, setCurrentLocation] = useState<string | null>(null);

  useEffect(() => {
    const fetchLoc = async () => {
      const loc = await getIPLocation();
      if (loc) setCurrentLocation(loc.address);
    };
    fetchLoc();
  }, []);

  const handleLogout = async () => {
    await auth.signOut();
    navigate('/auth');
  };

  const navItems = [
    { icon: Home, label: 'Home', path: '/' },
    { icon: Calendar, label: 'Bookings', path: '/bookings' },
    { icon: MessageSquare, label: 'Chat', path: '/chat/list' },
    { icon: User, label: 'Profile', path: '/profile' },
  ];

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 flex flex-col transition-colors duration-300">
      {/* Header */}
      <header className="glass sticky top-0 z-50 border-b border-slate-200/50 dark:border-slate-800/50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link to="/" className="text-2xl font-bold text-slate-900 dark:text-white tracking-tighter flex items-center gap-2">
              <div className="w-10 h-10 bg-brand-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-brand-200">
                <Sparkles size={24} />
              </div>
              <span>SmartLocal</span>
            </Link>
            {currentLocation && (
              <div className="hidden lg:flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 bg-slate-100/50 dark:bg-slate-900/50 px-4 py-2 rounded-2xl border border-slate-200/50 dark:border-slate-800/50">
                <MapPin size={14} className="text-brand-500" />
                <span className="line-clamp-1 max-w-[200px] font-medium">{currentLocation}</span>
              </div>
            )}
          </div>
          
          <div className="hidden md:flex items-center space-x-2">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center space-x-2 px-4 py-2.5 rounded-2xl text-sm font-bold transition-all ${
                  location.pathname === item.path 
                    ? 'bg-brand-50 dark:bg-brand-900/20 text-brand-600' 
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <item.icon size={18} />
                <span>{item.label}</span>
              </Link>
            ))}
            <div className="w-px h-6 bg-slate-200 dark:bg-slate-800 mx-2" />
            
            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-2xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 transition-all"
              aria-label="Toggle theme"
            >
              {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
            </button>

            {user && <NotificationBell />}

            {user ? (
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 px-4 py-2.5 rounded-2xl text-sm font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
              >
                <LogOut size={18} />
                <span>Sign Out</span>
              </button>
            ) : (
              <Link
                to="/auth"
                className="bg-slate-900 dark:bg-white dark:text-slate-900 text-white px-6 py-2.5 rounded-2xl text-sm font-bold hover:bg-slate-800 dark:hover:bg-slate-100 transition-all shadow-lg shadow-slate-200 dark:shadow-none"
              >
                Get Started
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow max-w-7xl mx-auto w-full px-6 py-12">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        >
          {children}
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-slate-800 border-t border-slate-100 dark:border-slate-700 py-12 mb-20 md:mb-0 transition-colors">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="space-y-4 text-center md:text-left">
            <Link to="/" className="text-xl font-bold text-slate-900 dark:text-white tracking-tighter flex items-center justify-center md:justify-start gap-2">
              <div className="w-8 h-8 bg-brand-600 rounded-xl flex items-center justify-center text-white">
                <Sparkles size={18} />
              </div>
              <span>SmartLocal</span>
            </Link>
            <p className="text-sm text-slate-400 max-w-xs">
              Connecting you with the best local experts for your home and lifestyle needs.
            </p>
          </div>
          
          <div className="flex flex-col items-center md:items-end gap-6">
            <div className="flex items-center gap-6">
              <Link to="/about" className="text-xs font-bold text-slate-500 hover:text-brand-600 transition-colors uppercase tracking-widest">About Us</Link>
              <Link to="/privacy" className="text-xs font-bold text-slate-500 hover:text-brand-600 transition-colors uppercase tracking-widest">Privacy Policy</Link>
            </div>
            <div className="flex flex-col items-center md:items-end gap-4">
              <p className="text-xs font-bold text-slate-300 dark:text-slate-600 uppercase tracking-[0.2em]">© 2026 SmartLocal Services</p>
              <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-800 px-4 py-2 rounded-2xl border border-slate-100 dark:border-slate-700">
                <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">System Operational</span>
              </div>
            </div>
          </div>
        </div>
      </footer>

      {/* Mobile Nav */}
      <nav className="md:hidden glass fixed bottom-6 left-6 right-6 h-20 rounded-[2rem] flex items-center justify-around px-6 z-50 shadow-2xl shadow-slate-200 dark:shadow-none border border-white/50 dark:border-slate-800/50">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex flex-col items-center space-y-1.5 transition-all ${
              location.pathname === item.path ? 'text-brand-600 scale-110' : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'
            }`}
          >
            <item.icon size={22} strokeWidth={location.pathname === item.path ? 2.5 : 2} />
            <span className={`text-[10px] font-bold uppercase tracking-wider ${location.pathname === item.path ? 'opacity-100' : 'opacity-60'}`}>
              {item.label}
            </span>
          </Link>
        ))}
        <button
          onClick={toggleTheme}
          className="flex flex-col items-center space-y-1.5 text-slate-400 dark:text-slate-500"
        >
          {theme === 'light' ? <Moon size={22} /> : <Sun size={22} />}
          <span className="text-[10px] font-bold uppercase tracking-wider opacity-60">Theme</span>
        </button>
      </nav>
    </div>
  );
};

export default Layout;
