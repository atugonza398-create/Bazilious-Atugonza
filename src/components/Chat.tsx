import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Send, Mic, Image as ImageIcon, Video, 
  MoreVertical, Search, Phone, Video as VideoCall,
  Wifi, WifiOff, Eye, EyeOff, Trash2, Archive,
  Hash, Users as UsersIcon, Plus, ChevronLeft, Loader2,
  CheckCircle, XCircle
} from 'lucide-react';
import { ChatMessage, Channel, UserProfile } from '../types';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { 
  collection, query, orderBy, onSnapshot, addDoc, 
  serverTimestamp, Timestamp, doc, updateDoc, getDocs, where
} from 'firebase/firestore';

export default function Chat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [showStatus, setShowStatus] = useState(true);
  const [offlineQueue, setOfflineQueue] = useState<ChatMessage[]>([]);
  const [activeChat, setActiveChat] = useState<{ id: string, name: string, type: 'direct' | 'group' | 'channel' } | null>(null);
  const [showSidebar, setShowSidebar] = useState(true);
  const [members, setMembers] = useState<UserProfile[]>([]);
  const [currentUserProfile, setCurrentUserProfile] = useState<UserProfile | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (auth.currentUser) {
      const userPath = `users/${auth.currentUser.uid}`;
      onSnapshot(doc(db, 'users', auth.currentUser.uid), (docSnap) => {
        if (docSnap.exists()) setCurrentUserProfile(docSnap.data() as UserProfile);
      }, (error) => {
        handleFirestoreError(error, OperationType.GET, userPath);
      });

      const membersPath = 'users';
      onSnapshot(collection(db, 'users'), (snapshot) => {
        setMembers(snapshot.docs.map(doc => doc.data() as UserProfile));
      }, (error) => {
        handleFirestoreError(error, OperationType.LIST, membersPath);
      });
    }
  }, []);

  // Real-time message listener
  useEffect(() => {
    if (!activeChat?.id) return;

    const path = `chats/${activeChat.id}/messages`;
    const q = query(collection(db, path), orderBy('createdAt', 'asc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({
        ...doc.data(),
        id: doc.id,
        createdAt: doc.data().createdAt?.toDate() || new Date()
      })) as ChatMessage[];
      setMessages(msgs);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    });

    return () => unsubscribe();
  }, [activeChat?.id]);

  const channels: Channel[] = [
    { id: 'announcements', name: 'Announcements', description: 'Family-wide updates', createdBy: 'admin', createdAt: '', isPrivate: false },
    { id: 'recipes', name: 'Recipes', description: 'Secret family recipes', createdBy: 'mom', createdAt: '', isPrivate: false },
  ];

  const groups = [
    { id: 'reunion-2026', name: 'Reunion 2026', members: 12 },
    { id: 'cousins', name: 'Cousins Squad', members: 8 },
  ];

  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const recordingInterval = useRef<any>(null);

  useEffect(() => {
    if (isRecording) {
      recordingInterval.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } else {
      clearInterval(recordingInterval.current);
      setRecordingTime(0);
    }
    return () => clearInterval(recordingInterval.current);
  }, [isRecording]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      if (offlineQueue.length > 0) {
        setMessages(prev => [...prev, ...offlineQueue]);
        setOfflineQueue([]);
      }
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [offlineQueue]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const [viewOnce, setViewOnce] = useState(false);

  const handleSend = async () => {
    if (!inputText.trim() || !auth.currentUser) return;

    const path = `chats/${activeChat.id}/messages`;
    const newMessage = {
      text: inputText,
      senderId: auth.currentUser.uid,
      senderName: auth.currentUser.displayName || 'Anonymous',
      createdAt: serverTimestamp(),
      type: 'text' as const,
      viewOnce: viewOnce
    };

    if (isOnline) {
      try {
        await addDoc(collection(db, path), newMessage);
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    } else {
      // For offline, we'd ideally use Firestore's built-in persistence,
      // but for this demo we'll just log it.
      console.log('Offline: Message queued');
    }
    setInputText('');
    setViewOnce(false);
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex bg-white rounded-xl shadow-2xl overflow-hidden border border-stone-200 magical-glow">
      {/* Chat Sidebar */}
      <AnimatePresence>
        {showSidebar && (
          <>
            {/* Mobile Overlay */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowSidebar(false)}
              className="fixed inset-0 bg-black/20 z-20 lg:hidden"
            />
            <motion.aside 
              initial={{ x: -300, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -300, opacity: 0 }}
              className="absolute lg:relative inset-y-0 left-0 w-[280px] lg:w-[300px] border-r border-stone-100 flex flex-col bg-white lg:bg-stone-50/30 z-30 shadow-xl lg:shadow-none"
            >
            <div className="p-4 border-b border-stone-100">
              <div className="relative">
                <input 
                  type="text" 
                  placeholder="Search chats..." 
                  className="w-full bg-white border border-stone-200 rounded-lg py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-brand-purple/20"
                />
                <Search className="absolute left-3 top-2.5 text-stone-400 w-4 h-4" />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-6">
              {/* Channels */}
              <div>
                <div className="flex items-center justify-between px-2 mb-2">
                  <h4 className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">Channels</h4>
                  <button className="p-1 hover:bg-stone-200 rounded-md transition-colors"><Plus className="w-3 h-3 text-stone-500" /></button>
                </div>
                <div className="space-y-1">
                  {channels.map(ch => (
                    <button 
                      key={ch.id}
                      onClick={() => {
                        setActiveChat({ id: ch.id, name: ch.name, type: 'channel' });
                        if (window.innerWidth < 1024) setShowSidebar(false);
                      }}
                      className={`w-full flex items-center gap-3 p-2 rounded-lg transition-colors ${activeChat?.id === ch.id ? 'bg-purple-100 text-brand-purple' : 'hover:bg-stone-100 text-stone-600'}`}
                    >
                      <Hash className="w-4 h-4" />
                      <span className="text-sm font-semibold">{ch.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Groups */}
              <div>
                <div className="flex items-center justify-between px-2 mb-2">
                  <h4 className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">Groups</h4>
                  {(currentUserProfile?.role === 'Main Admin' || currentUserProfile?.role === 'Partial Admin') && (
                    <button className="p-1 hover:bg-stone-200 rounded-md transition-colors"><Plus className="w-3 h-3 text-stone-500" /></button>
                  )}
                </div>
                <div className="space-y-1">
                  {groups.map(g => (
                    <div 
                      key={g.id}
                      onClick={() => {
                        setActiveChat({ id: g.id, name: g.name, type: 'group' });
                        if (window.innerWidth < 1024) setShowSidebar(false);
                      }}
                      className={`w-full flex items-center justify-between p-2 rounded-lg transition-colors cursor-pointer ${activeChat?.id === g.id ? 'bg-blue-100 text-fb-blue' : 'hover:bg-stone-100 text-stone-600'}`}
                    >
                      <div className="flex items-center gap-3">
                        <UsersIcon className="w-4 h-4" />
                        <span className="text-sm font-semibold">{g.name}</span>
                      </div>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          alert("Join request sent to admin!");
                        }}
                        className="text-[10px] font-bold text-fb-blue hover:underline z-10"
                      >
                        Join
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Direct Messages */}
              <div>
                <h4 className="text-[10px] font-bold text-stone-400 uppercase tracking-widest px-2 mb-2">Direct Messages</h4>
                <div className="space-y-1">
                  {members.filter(m => m.uid !== auth.currentUser?.uid).map((member) => (
                    <button 
                      key={member.uid}
                      onClick={() => {
                        setActiveChat({ id: member.uid, name: member.displayName, type: 'direct' });
                        if (window.innerWidth < 1024) setShowSidebar(false);
                      }}
                      className={`w-full flex items-center gap-3 p-2 rounded-lg transition-colors ${activeChat?.id === member.uid ? 'bg-stone-200 text-stone-900' : 'hover:bg-stone-100 text-stone-600'}`}
                    >
                      <div className="relative">
                        <div className="w-8 h-8 bg-stone-200 rounded-full overflow-hidden">
                          <img src={member.photoURL || `https://picsum.photos/seed/${member.displayName}/100/100`} alt={member.displayName} referrerPolicy="no-referrer" />
                        </div>
                        <div className={`absolute bottom-0 right-0 w-2 h-2 border border-white rounded-full ${member.status === 'online' ? 'bg-emerald-500' : 'bg-stone-300'}`} />
                      </div>
                      <span className="text-sm font-semibold">{member.displayName}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.aside>
        </>
        )}
      </AnimatePresence>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Chat Header */}
        <header className="p-4 border-b border-stone-100 flex justify-between items-center bg-white z-10">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setShowSidebar(!showSidebar)}
              className="p-2 hover:bg-stone-100 rounded-lg transition-colors lg:hidden"
            >
              <ChevronLeft className={`w-5 h-5 transition-transform ${showSidebar ? '' : 'rotate-180'}`} />
            </button>
            {activeChat ? (
              <>
                <div className="relative">
                  <div className="w-10 h-10 bg-stone-200 rounded-full overflow-hidden">
                    <img src={`https://picsum.photos/seed/${activeChat.id}/100/100`} alt={activeChat.name} />
                  </div>
                  {activeChat.type === 'direct' && (
                    <div className={`absolute bottom-0 right-0 w-3 h-3 border-2 border-white rounded-full ${showStatus && isOnline ? 'bg-emerald-500' : 'bg-stone-300'}`}></div>
                  )}
                </div>
                <div>
                  <h3 className="font-bold text-sm">{activeChat.name}</h3>
                  <p className="text-[10px] text-stone-400 font-bold uppercase tracking-widest">
                    {activeChat.type === 'direct' ? (showStatus ? (isOnline ? 'Online' : 'Last seen 2h ago') : 'Status Hidden') : `${activeChat.type} chat`}
                  </p>
                </div>
              </>
            ) : (
              <div className="text-stone-400 text-sm italic">Select a chat to start messaging</div>
            )}
          </div>
          <div className="flex items-center gap-2">
            {activeChat?.type === 'direct' && (
              <button 
                onClick={() => setShowStatus(!showStatus)}
                className={`p-2 rounded-full transition-colors ${showStatus ? 'text-fb-blue bg-blue-50' : 'text-stone-400 bg-stone-50'}`}
                title={showStatus ? 'Hide Status' : 'Show Status'}
              >
                {showStatus ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
              </button>
            )}
            <button className="p-2 text-stone-400 hover:bg-stone-50 rounded-full"><Phone className="w-5 h-5" /></button>
            <button className="p-2 text-stone-400 hover:bg-stone-50 rounded-full"><VideoCall className="w-5 h-5" /></button>
            <button className="p-2 text-stone-400 hover:bg-stone-50 rounded-full"><MoreVertical className="w-5 h-5" /></button>
          </div>
        </header>

        {/* Connection Status Bar */}
        <AnimatePresence>
          {!isOnline && (
            <motion.div 
              initial={{ height: 0 }}
              animate={{ height: 'auto' }}
              exit={{ height: 0 }}
              className="bg-amber-500 text-white text-[10px] font-bold uppercase tracking-widest py-1 text-center flex items-center justify-center gap-2"
            >
              <WifiOff className="w-3 h-3" />
              Offline Mode - Messages will be sent when online
            </motion.div>
          )}
        </AnimatePresence>

        {/* Messages Area */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4 bg-stone-50/50">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.senderId === auth.currentUser?.uid ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[70%] p-3 rounded-2xl shadow-sm ${
                msg.senderId === auth.currentUser?.uid 
                  ? 'bg-fb-blue text-white rounded-tr-none' 
                  : 'bg-white text-stone-800 rounded-tl-none border border-stone-100'
              }`}>
                {msg.viewOnce && msg.senderId !== auth.currentUser?.uid ? (
                  <button className="flex items-center gap-2 text-sm italic opacity-80">
                    <EyeOff className="w-4 h-4" />
                    View Once Message (Tap to view)
                  </button>
                ) : (
                  <p className="text-sm">{msg.text}</p>
                )}
                <div className="flex items-center justify-end gap-1 mt-1">
                  <span className="text-[9px] opacity-70">
                    {msg.createdAt instanceof Date ? msg.createdAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '...'}
                  </span>
                  {msg.id.includes('_offline') && <WifiOff className="w-2 h-2 opacity-70" />}
                  {msg.viewOnce && <Eye className="w-2 h-2 opacity-70" />}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Input Area */}
        <footer className="p-4 bg-white border-t border-stone-100">
          <div className="flex items-center gap-2">
            {!activeChat ? (
              <div className="flex-1 text-center py-3 text-stone-400 text-sm">Select a family member to chat</div>
            ) : !isRecording ? (
              <>
                <button className="p-2 text-stone-400 hover:text-fb-blue transition-colors"><ImageIcon className="w-6 h-6" /></button>
                <button className="p-2 text-stone-400 hover:text-fb-blue transition-colors"><Video className="w-6 h-6" /></button>
                <div className="flex-1 relative">
                  <input 
                    type="text" 
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                    placeholder={isOnline ? "Type a message..." : "Type offline message..."}
                    className="w-full bg-stone-100 rounded-full py-3 px-6 text-sm focus:outline-none focus:ring-2 focus:ring-fb-blue/20"
                  />
                  <button 
                    onClick={() => setViewOnce(!viewOnce)}
                    className={`absolute right-3 top-2.5 p-1 rounded-full transition-colors ${viewOnce ? 'text-brand-purple bg-purple-100' : 'text-stone-400 hover:bg-stone-200'}`}
                    title="View Once"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                </div>
                {inputText ? (
                  <button 
                    onClick={handleSend}
                    className="p-3 bg-fb-blue text-white rounded-full shadow-lg hover:bg-blue-600 transition-all"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                ) : (
                  <button 
                    onClick={() => setIsRecording(true)}
                    className="p-3 bg-stone-100 text-stone-500 rounded-full hover:bg-stone-200 transition-all"
                  >
                    <Mic className="w-5 h-5" />
                  </button>
                )}
              </>
            ) : (
              <div className="flex-1 flex items-center justify-between bg-red-50 rounded-full px-6 py-3 border border-red-100">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                  <span className="text-sm font-bold text-red-600">{formatTime(recordingTime)}</span>
                </div>
                <div className="flex items-center gap-4">
                  <button 
                    onClick={() => setIsRecording(false)}
                    className="text-stone-400 text-xs font-bold uppercase tracking-widest hover:text-stone-600"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={async () => {
                      if (!auth.currentUser || !activeChat) return;
                      setIsRecording(false);
                      const path = `chats/${activeChat.id}/messages`;
                      const newMessage = {
                        text: `Voice note (${formatTime(recordingTime)})`,
                        senderId: auth.currentUser.uid,
                        senderName: auth.currentUser.displayName || 'Anonymous',
                        createdAt: serverTimestamp(),
                        type: 'voice' as const
                      };
                      try {
                        await addDoc(collection(db, path), newMessage);
                      } catch (error) {
                        handleFirestoreError(error, OperationType.WRITE, path);
                      }
                    }}
                    className="bg-red-500 text-white p-2 rounded-full shadow-lg hover:bg-red-600 transition-all"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </footer>
      </div>
    </div>
  );
}
