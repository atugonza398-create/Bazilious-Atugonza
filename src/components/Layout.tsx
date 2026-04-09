import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Home, MessageCircle, Users, Phone, Settings, 
  Bell, Search, Menu, LogOut, Battery, 
  Palette, ShieldCheck, Heart, Activity, Info, Smartphone, Cpu
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { doc, onSnapshot } from 'firebase/firestore';
import { UserProfile } from '../types';

export default function Layout() {
  const location = useLocation();
  const { theme, setTheme } = useTheme();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [batteryLevel, setBatteryLevel] = useState<number | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [showStatusMenu, setShowStatusMenu] = useState(false);

  useEffect(() => {
    if (auth.currentUser) {
      const path = `users/${auth.currentUser.uid}`;
      const unsub = onSnapshot(doc(db, 'users', auth.currentUser.uid), (docSnap) => {
        if (docSnap.exists()) {
          setUser(docSnap.data() as UserProfile);
        }
      }, (error) => {
        handleFirestoreError(error, OperationType.GET, path);
      });
      return () => unsub();
    }
  }, []);

  useEffect(() => {
    if ('getBattery' in navigator) {
      (navigator as any).getBattery().then((battery: any) => {
        setBatteryLevel(Math.round(battery.level * 100));
        battery.addEventListener('levelchange', () => {
          setBatteryLevel(Math.round(battery.level * 100));
        });
      });
    }
  }, []);

  const navItems = [
    { path: '/', icon: Home, label: 'Home' },
    { path: '/chat', icon: MessageCircle, label: 'Messages' },
    { path: '/tree', icon: Heart, label: 'Family Tree' },
    { path: '/calls', icon: Phone, label: 'Calls' },
    { path: '/personalization', icon: Palette, label: 'Themes' },
    ...(user?.role === 'Main Admin' ? [{ path: '/admin', icon: ShieldCheck, label: 'Admin' }] : []),
  ];

  const [searchQuery, setSearchQuery] = useState('');

  return (
    <div className="min-h-screen bg-fb-bg smokey-purple-edges">
      {/* Facebook Header */}
      <header className="fb-header magical-glow">
        <div className="flex items-center gap-2">
          <Link to="/" className="text-brand-purple font-serif font-bold text-2xl tracking-tighter">
            CP
          </Link>
          <div className="relative hidden md:block">
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search family..." 
              className="bg-stone-100 rounded-full py-2 pl-10 pr-4 w-64 text-sm focus:outline-none focus:ring-2 focus:ring-brand-purple/20"
            />
            <Search className="absolute left-3 top-2.5 text-stone-400 w-4 h-4" />
          </div>
        </div>

        <nav className="hidden md:flex items-center gap-1 h-full">
          {navItems.map((item) => (
            <Link 
              key={item.path} 
              to={item.path}
              className={`h-full px-8 flex items-center border-b-4 transition-all ${
                location.pathname === item.path 
                  ? 'border-fb-blue text-fb-blue' 
                  : 'border-transparent text-stone-500 hover:bg-stone-50'
              }`}
            >
              <item.icon className="w-6 h-6" />
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-1 mr-4 text-stone-400">
            <Battery className="w-4 h-4" />
            <span className="text-[10px] font-bold">{batteryLevel}%</span>
          </div>
          
          <div className="relative">
            <button 
              onClick={() => setShowStatusMenu(!showStatusMenu)}
              className="p-2 bg-stone-100 rounded-full hover:bg-stone-200 transition-colors"
            >
              <Activity className="w-5 h-5 text-stone-600" />
            </button>
            
            <AnimatePresence>
              {showStatusMenu && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-stone-100 p-2 z-50"
                >
                  <button className="w-full flex items-center gap-3 p-3 hover:bg-stone-50 rounded-lg text-sm font-semibold text-stone-700">
                    <Smartphone className="w-4 h-4 text-fb-blue" /> Phone Info
                  </button>
                  <button className="w-full flex items-center gap-3 p-3 hover:bg-stone-50 rounded-lg text-sm font-semibold text-stone-700">
                    <Cpu className="w-4 h-4 text-brand-purple" /> AI Status
                  </button>
                  <button className="w-full flex items-center gap-3 p-3 hover:bg-stone-50 rounded-lg text-sm font-semibold text-stone-700">
                    <Info className="w-4 h-4 text-brand-orange" /> App Version
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-brand-purple text-white rounded-lg text-[10px] font-bold uppercase tracking-widest hover:bg-purple-700 transition-all shadow-sm">
            Install App
          </button>
          <button className="p-2 bg-stone-100 rounded-full hover:bg-stone-200 transition-colors">
            <Bell className="w-5 h-5 text-stone-600" />
          </button>
          <button className="p-2 bg-stone-100 rounded-full hover:bg-stone-200 transition-colors md:hidden" onClick={() => setIsMobileMenuOpen(true)}>
            <Menu className="w-5 h-5 text-stone-600" />
          </button>
          <Link to="/profile" className="w-10 h-10 bg-stone-200 rounded-full overflow-hidden border border-stone-200">
            <img src={user?.photoURL || "https://picsum.photos/seed/me/100/100"} alt="Profile" referrerPolicy="no-referrer" />
          </Link>
        </div>
      </header>

      <div className="flex">
        {/* Left Sidebar */}
        <aside className="fb-sidebar">
          <div className="space-y-1">
            <Link to="/profile" className="fb-nav-item">
              <div className="w-9 h-9 bg-stone-200 rounded-full overflow-hidden">
                <img src={user?.photoURL || "https://picsum.photos/seed/me/100/100"} alt="Me" referrerPolicy="no-referrer" />
              </div>
              <span className="font-semibold text-sm">{user?.displayName?.split(' ')[0] || 'User'}</span>
            </Link>
            {navItems.map((item) => (
              <Link key={item.path} to={item.path} className={`fb-nav-item ${location.pathname === item.path ? 'active' : ''}`}>
                <div className="w-9 h-9 flex items-center justify-center">
                  <item.icon className="w-6 h-6" />
                </div>
                <span className="font-semibold text-sm">{item.label}</span>
              </Link>
            ))}
          </div>
          
          <div className="mt-auto pt-4 border-t border-stone-200">
            <button 
              onClick={() => auth.signOut()}
              className="fb-nav-item w-full text-red-600"
            >
              <div className="w-9 h-9 flex items-center justify-center">
                <LogOut className="w-6 h-6" />
              </div>
              <span className="font-semibold text-sm">Log Out</span>
            </button>
          </div>
        </aside>

        {/* Main Feed */}
        <main className="fb-feed">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Right Rail */}
        <aside className="fb-right-rail">
          <div className="p-4">
            <h3 className="text-stone-500 font-bold text-sm mb-4 uppercase tracking-wider">Contacts</h3>
            <div className="space-y-2">
              <div className="flex items-center gap-3 p-2 hover:bg-stone-100 rounded-lg cursor-pointer transition-colors">
                <div className="relative">
                  <div className="w-9 h-9 bg-stone-200 rounded-full overflow-hidden">
                    <img src="https://picsum.photos/seed/sarah/100/100" alt="Sarah" />
                  </div>
                  <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full"></div>
                </div>
                <span className="font-semibold text-sm">Sarah Miller</span>
              </div>
              <div className="flex items-center gap-3 p-2 hover:bg-stone-100 rounded-lg cursor-pointer transition-colors">
                <div className="relative">
                  <div className="w-9 h-9 bg-stone-200 rounded-full overflow-hidden">
                    <img src="https://picsum.photos/seed/john/100/100" alt="John" />
                  </div>
                  <div className="absolute bottom-0 right-0 w-3 h-3 bg-stone-300 border-2 border-white rounded-full"></div>
                </div>
                <span className="font-semibold text-sm">John Doe</span>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/50 z-[60] backdrop-blur-sm"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              className="fixed right-0 top-0 bottom-0 w-80 bg-white z-[70] shadow-2xl p-6"
            >
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-serif font-bold text-brand-purple">Menu</h2>
                <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 hover:bg-stone-100 rounded-full">
                  <Settings className="w-6 h-6" />
                </button>
              </div>
              <div className="space-y-2">
                {navItems.map((item) => (
                  <Link 
                    key={item.path} 
                    to={item.path} 
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center gap-4 p-4 rounded-xl hover:bg-stone-50 transition-colors"
                  >
                    <item.icon className="w-6 h-6 text-stone-600" />
                    <span className="font-bold text-stone-800">{item.label}</span>
                  </Link>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-stone-200 flex justify-around items-center py-2 z-50 shadow-lg">
        {navItems.slice(0, 5).map((item) => (
          <Link 
            key={item.path} 
            to={item.path}
            className={`flex flex-col items-center gap-1 px-4 py-1 transition-all ${
              location.pathname === item.path ? 'text-fb-blue' : 'text-stone-400'
            }`}
          >
            <item.icon className="w-6 h-6" />
            <span className="text-[10px] font-bold uppercase tracking-widest">{item.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
