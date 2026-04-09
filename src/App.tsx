import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Chat from './components/Chat';
import Profile from './components/Profile';
import FamilyTree from './components/FamilyTree';
import AdminPanel from './components/AdminPanel';
import Calls from './components/Calls';
import Personalization from './components/Personalization';
import Registration from './components/Registration';
import { UserProfile } from './types';
import { auth, db, signInWithGoogle, handleFirestoreError, OperationType } from './firebase';
import { onAuthStateChanged, signInWithEmailAndPassword, signInWithCustomToken } from 'firebase/auth';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { Loader2, Shield, User, Lock } from 'lucide-react';

const Login = () => {
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [adminName, setAdminName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoggingIn(true);

    if (adminName === 'Atugonza Baziliyo' && password === '#yvous@a.99') {
      try {
        const response = await fetch('/api/auth/admin-login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ adminName, password }),
        });

        if (response.ok) {
          const { customToken } = await response.json();
          await signInWithCustomToken(auth, customToken);
        } else {
          const data = await response.json();
          setError(data.error || 'Invalid Admin credentials.');
        }
      } catch (err: any) {
        console.error("Admin login error:", err);
        setError('Login failed. Please ensure the server is running and configured correctly.');
      }
    } else {
      setError('Invalid Admin credentials.');
    }
    setIsLoggingIn(false);
  };

  const handleGoogleLogin = async () => {
    setError('');
    try {
      await signInWithGoogle();
    } catch (err: any) {
      console.error("Google login error:", err);
      if (err.code === 'auth/operation-not-allowed') {
        setError("Google sign-in is not enabled in Firebase Console. Please enable it in the Authentication > Sign-in method tab.");
      } else {
        setError("Failed to login with Google.");
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-fb-bg p-4 smokey-purple-edges">
      <div className="max-w-md w-full bg-white p-8 rounded-xl shadow-2xl border border-stone-200 text-center magical-glow">
        <h1 className="text-5xl font-serif font-bold text-brand-purple mb-2">Connect Pro</h1>
        <p className="text-stone-500 mb-8 text-lg">
          <span className="word-transition">Magical</span> Family Connections
        </p>

        <div className="flex gap-2 mb-8 bg-stone-100 p-1 rounded-lg">
          <button 
            onClick={() => setIsAdminMode(false)}
            className={`flex-1 py-2 rounded-md font-bold transition-all flex items-center justify-center gap-2 ${!isAdminMode ? 'bg-white shadow-sm text-fb-blue' : 'text-stone-500'}`}
          >
            <User className="w-4 h-4" /> Member
          </button>
          <button 
            onClick={() => setIsAdminMode(true)}
            className={`flex-1 py-2 rounded-md font-bold transition-all flex items-center justify-center gap-2 ${isAdminMode ? 'bg-white shadow-sm text-brand-purple' : 'text-stone-500'}`}
          >
            <Shield className="w-4 h-4" /> Admin
          </button>
        </div>
        
        {!isAdminMode ? (
          <button 
            onClick={handleGoogleLogin}
            className="w-full flex items-center justify-center gap-3 bg-fb-blue text-white py-4 px-6 rounded-lg font-bold text-lg hover:bg-blue-600 transition-all shadow-lg group"
          >
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-6 h-6 bg-white rounded-full p-1" />
            Log In with Google
          </button>
        ) : (
          <form onSubmit={handleAdminLogin} className="space-y-4 text-left">
            <div>
              <label className="block text-xs font-bold text-stone-500 uppercase tracking-widest mb-2">Admin Name</label>
              <div className="relative">
                <User className="absolute left-3 top-3.5 w-5 h-5 text-stone-400" />
                <input 
                  type="text" 
                  value={adminName}
                  onChange={(e) => setAdminName(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-stone-50 border border-stone-200 rounded-lg focus:ring-2 focus:ring-brand-purple outline-none"
                  placeholder="Atugonza Baziliyo"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-500 uppercase tracking-widest mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3.5 w-5 h-5 text-stone-400" />
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-stone-50 border border-stone-200 rounded-lg focus:ring-2 focus:ring-brand-purple outline-none"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>
            {error && <p className="text-red-500 text-sm font-bold">{error}</p>}
            <button 
              type="submit"
              disabled={isLoggingIn}
              className="w-full bg-brand-purple text-white py-4 px-6 rounded-lg font-bold text-lg hover:bg-purple-700 transition-all shadow-lg flex items-center justify-center gap-2"
            >
              {isLoggingIn && <Loader2 className="w-5 h-5 animate-spin" />}
              Admin Access
            </button>
          </form>
        )}
        
        <div className="mt-8 pt-8 border-t border-stone-100">
          <p className="text-stone-400 text-sm">Family Connect Pro v2.0</p>
        </div>
      </div>
    </div>
  );
};

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [isPortrait, setIsPortrait] = useState(window.innerHeight > window.innerWidth);

  useEffect(() => {
    const handleResize = () => {
      setIsPortrait(window.innerHeight > window.innerWidth);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setIsAuthReady(true);
      if (firebaseUser) {
        // Listen to user profile in Firestore
        const userRef = doc(db, 'users', firebaseUser.uid);
        const unsubProfile = onSnapshot(userRef, (docSnap) => {
          if (docSnap.exists()) {
            setUser(docSnap.data() as UserProfile);
          } else {
            setUser(null);
          }
          setLoading(false);
        }, (error) => {
          handleFirestoreError(error, OperationType.GET, `users/${firebaseUser.uid}`);
          setLoading(false);
        });
        return () => unsubProfile();
      } else {
        setUser(null);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  if (loading || !isAuthReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-fb-bg">
        <Loader2 className="w-12 h-12 text-brand-purple animate-spin" />
      </div>
    );
  }

  if (!auth.currentUser) {
    return <Login />;
  }

  if (!user) {
    return (
      <BrowserRouter>
        <Routes>
          <Route path="/register" element={<Registration onComplete={() => {}} />} />
          <Route path="*" element={<Navigate to="/register" replace />} />
        </Routes>
      </BrowserRouter>
    );
  }

  return (
    <ThemeProvider>
      <div className={isPortrait ? 'portrait-mode' : 'landscape-mode'}>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<Dashboard />} />
              <Route path="tree" element={<FamilyTree />} />
              <Route path="chat" element={<Chat />} />
              <Route path="calls" element={<Calls />} />
              <Route path="personalization" element={<Personalization />} />
              <Route path="profile" element={<Profile />} />
              <Route path="admin" element={user.role === 'Main Admin' ? <AdminPanel /> : <Navigate to="/" replace />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </div>
    </ThemeProvider>
  );
}
