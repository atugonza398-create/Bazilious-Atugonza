import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Phone, Video, Mic, MicOff, VideoOff, 
  PhoneOff, ScreenShare, Users, Maximize2,
  Volume2, VolumeX, MessageSquare, Settings, Loader2
} from 'lucide-react';
import { auth, db } from '../firebase';
import { collection, onSnapshot } from 'firebase/firestore';
import { UserProfile } from '../types';

export default function Calls() {
  const [isInCall, setIsInCall] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [callType, setCallType] = useState<'voice' | 'video'>('video');
  const [members, setMembers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'users'), (snapshot) => {
      const usersData = snapshot.docs.map(doc => doc.data() as UserProfile);
      setMembers(usersData);
      setLoading(false);
    }, (error) => {
      console.error("Calls listener error:", error);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const startCall = (type: 'voice' | 'video') => {
    setCallType(type);
    setIsInCall(true);
  };

  const endCall = () => {
    setIsInCall(false);
    setIsScreenSharing(false);
  };

  return (
    <div className="max-w-4xl mx-auto p-4">
      {!isInCall ? (
        <div className="bg-white rounded-2xl shadow-xl p-8 border border-stone-100 magical-glow">
          <h2 className="text-2xl font-serif font-bold text-stone-800 mb-6">Family Calls</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 bg-purple-50 rounded-2xl border border-purple-100 flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-brand-purple text-white rounded-full flex items-center justify-center mb-4 shadow-lg">
                <Video className="w-8 h-8" />
              </div>
              <h3 className="font-bold text-lg mb-2">Video Call</h3>
              <p className="text-sm text-stone-500 mb-6">Connect face-to-face with the whole family.</p>
              <button 
                onClick={() => startCall('video')}
                className="w-full py-3 bg-brand-purple text-white rounded-xl font-bold hover:bg-purple-700 transition-all shadow-md"
              >
                Start Video Call
              </button>
            </div>

            <div className="p-6 bg-blue-50 rounded-2xl border border-blue-100 flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-fb-blue text-white rounded-full flex items-center justify-center mb-4 shadow-lg">
                <Phone className="w-8 h-8" />
              </div>
              <h3 className="font-bold text-lg mb-2">Voice Call</h3>
              <p className="text-sm text-stone-500 mb-6">Quick audio catch-up with family members.</p>
              <button 
                onClick={() => startCall('voice')}
                className="w-full py-3 bg-fb-blue text-white rounded-xl font-bold hover:bg-blue-600 transition-all shadow-md"
              >
                Start Voice Call
              </button>
            </div>
          </div>

          <div className="mt-12">
            <h3 className="text-sm font-bold text-stone-400 uppercase tracking-widest mb-4">Family Members</h3>
            <div className="space-y-3">
              {loading ? (
                <div className="p-8 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto text-brand-purple" /></div>
              ) : (
                members.filter(m => m.uid !== auth.currentUser?.uid).map((member) => (
                  <div key={member.uid} className="flex items-center justify-between p-4 hover:bg-stone-50 rounded-xl transition-colors border border-transparent hover:border-stone-100">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-stone-200 rounded-full overflow-hidden">
                        <img src={member.photoURL || `https://picsum.photos/seed/${member.displayName}/100/100`} alt={member.displayName} referrerPolicy="no-referrer" />
                      </div>
                      <div>
                        <h4 className="font-bold text-sm">{member.displayName}</h4>
                        <p className="text-[10px] text-stone-400">{member.role} • {member.status}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => startCall('voice')}
                        className="p-2 text-fb-blue hover:bg-blue-50 rounded-full transition-colors"
                      >
                        <Phone className="w-5 h-5" />
                      </button>
                      <button 
                        onClick={() => startCall('video')}
                        className="p-2 text-brand-purple hover:bg-purple-50 rounded-full transition-colors"
                      >
                        <Video className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      ) : (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="fixed inset-0 bg-stone-900 z-[100] flex flex-col"
        >
          {/* Call Header */}
          <div className="p-6 flex justify-between items-center text-white">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-stone-700 rounded-full flex items-center justify-center border border-white/20">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <h2 className="font-bold text-lg">Family Video Call</h2>
                <p className="text-xs text-stone-400">4 participants • 05:24</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <button className="p-3 bg-white/10 hover:bg-white/20 rounded-full transition-colors">
                <Maximize2 className="w-5 h-5" />
              </button>
              <button className="p-3 bg-white/10 hover:bg-white/20 rounded-full transition-colors">
                <Settings className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Video Grid */}
          <div className="flex-1 p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative bg-stone-800 rounded-3xl overflow-hidden border border-white/10 group">
              {isVideoOff ? (
                <div className="absolute inset-0 flex items-center justify-center bg-stone-800">
                  <div className="w-24 h-24 bg-stone-700 rounded-full flex items-center justify-center">
                    <span className="text-3xl font-bold text-white">{auth.currentUser?.displayName?.[0] || 'U'}</span>
                  </div>
                </div>
              ) : (
                <img src={auth.currentUser?.photoURL || "https://picsum.photos/seed/me/800/600"} className="w-full h-full object-cover" alt="Me" referrerPolicy="no-referrer" />
              )}
              <div className="absolute bottom-4 left-4 px-3 py-1.5 bg-black/40 backdrop-blur-md rounded-lg text-white text-xs font-bold">
                You {isMuted && '• Muted'}
              </div>
            </div>

            {members.filter(m => m.uid !== auth.currentUser?.uid).slice(0, 3).map((member) => (
              <div key={member.uid} className="relative bg-stone-800 rounded-3xl overflow-hidden border border-white/10">
                <img src={member.photoURL || `https://picsum.photos/seed/${member.displayName}/800/600`} className="w-full h-full object-cover" alt={member.displayName} referrerPolicy="no-referrer" />
                <div className="absolute bottom-4 left-4 px-3 py-1.5 bg-black/40 backdrop-blur-md rounded-lg text-white text-xs font-bold">
                  {member.displayName}
                </div>
              </div>
            ))}
          </div>

          {/* Call Controls */}
          <div className="p-8 flex justify-center items-center gap-6">
            <button 
              onClick={() => setIsMuted(!isMuted)}
              className={`p-4 rounded-full transition-all ${isMuted ? 'bg-red-500 text-white' : 'bg-white/10 text-white hover:bg-white/20'}`}
            >
              {isMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
            </button>
            
            <button 
              onClick={() => setIsVideoOff(!isVideoOff)}
              className={`p-4 rounded-full transition-all ${isVideoOff ? 'bg-red-500 text-white' : 'bg-white/10 text-white hover:bg-white/20'}`}
            >
              {isVideoOff ? <VideoOff className="w-6 h-6" /> : <Video className="w-6 h-6" />}
            </button>

            <button 
              onClick={() => setIsScreenSharing(!isScreenSharing)}
              className={`p-4 rounded-full transition-all ${isScreenSharing ? 'bg-emerald-500 text-white' : 'bg-white/10 text-white hover:bg-white/20'}`}
            >
              <ScreenShare className="w-6 h-6" />
            </button>

            <button className="p-4 bg-white/10 text-white rounded-full hover:bg-white/20 transition-all">
              <MessageSquare className="w-6 h-6" />
            </button>

            <button 
              onClick={endCall}
              className="p-4 bg-red-600 text-white rounded-full hover:bg-red-700 transition-all shadow-xl transform hover:scale-110"
            >
              <PhoneOff className="w-8 h-8" />
            </button>
          </div>

          {/* Screen Share Overlay */}
          <AnimatePresence>
            {isScreenSharing && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className="absolute top-24 left-1/2 -translate-x-1/2 bg-emerald-500 text-white px-6 py-3 rounded-full shadow-2xl flex items-center gap-3 font-bold text-sm"
              >
                <ScreenShare className="w-5 h-5" />
                You are sharing your screen
                <button 
                  onClick={() => setIsScreenSharing(false)}
                  className="ml-4 px-3 py-1 bg-white/20 rounded-lg hover:bg-white/30 transition-colors"
                >
                  Stop
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
