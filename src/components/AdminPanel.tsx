import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  ShieldCheck, Users, AlertTriangle, 
  Trash2, UserMinus, Bell, Settings,
  Lock, EyeOff, UserX, Key, Layout as LayoutIcon,
  CheckCircle, XCircle, Loader2
} from 'lucide-react';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { collection, onSnapshot, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { UserProfile } from '../types';

export default function AdminPanel() {
  const [activeTab, setActiveTab] = useState('members');
  const [members, setMembers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const path = 'users';
    const unsub = onSnapshot(collection(db, 'users'), (snapshot) => {
      const usersData = snapshot.docs.map(doc => doc.data() as UserProfile);
      setMembers(usersData);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const handleRoleChange = async (userId: string, newRole: string) => {
    try {
      await updateDoc(doc(db, 'users', userId), { role: newRole });
    } catch (error) {
      console.error("Error updating role:", error);
    }
  };

  const handleRemoveMember = async (userId: string) => {
    if (window.confirm("Are you sure you want to permanently remove this member?")) {
      try {
        await deleteDoc(doc(db, 'users', userId));
      } catch (error) {
        console.error("Error removing member:", error);
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="fb-card p-8 bg-gradient-to-br from-brand-purple to-purple-900 text-white">
        <div className="flex items-center gap-4 mb-4">
          <ShieldCheck className="w-10 h-10 text-brand-orange" />
          <h2 className="text-3xl font-serif font-bold">Main Admin Control</h2>
        </div>
        <p className="text-purple-200">Full authority over portal permissions, members, and security protocols.</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 overflow-x-auto pb-2">
        {[
          { id: 'members', label: 'Members', icon: Users },
          { id: 'moderation', label: 'Moderation', icon: AlertTriangle },
          { id: 'recovery', label: 'Recovery', icon: Key },
          { id: 'portal', label: 'Portal', icon: LayoutIcon },
          { id: 'security', label: 'Security', icon: Lock },
          { id: 'notifications', label: 'Broadcast', icon: Bell },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-6 py-3 rounded-full font-bold text-sm transition-all whitespace-nowrap ${
              activeTab === tab.id 
                ? 'bg-brand-purple text-white shadow-lg' 
                : 'bg-white text-stone-500 hover:bg-stone-50 border border-stone-200'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="fb-card overflow-hidden">
        {activeTab === 'members' && (
          <div className="divide-y divide-stone-100">
            {loading ? (
              <div className="p-8 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto text-brand-purple" /></div>
            ) : (
              members.map((member) => (
                <div key={member.uid} className="p-4 flex items-center justify-between hover:bg-stone-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-stone-200 rounded-full overflow-hidden">
                      <img src={member.photoURL || `https://picsum.photos/seed/${member.displayName}/100/100`} alt={member.displayName} referrerPolicy="no-referrer" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm">{member.displayName}</h4>
                      <div className="flex items-center gap-2">
                        <p className="text-[10px] text-stone-400 font-bold uppercase tracking-widest">{member.role}</p>
                        <span className={`w-2 h-2 rounded-full ${member.status === 'online' ? 'bg-emerald-500' : 'bg-stone-300'}`} />
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <select 
                      value={member.role}
                      onChange={(e) => handleRoleChange(member.uid, e.target.value)}
                      className="text-[10px] font-bold bg-stone-100 border-none rounded-md px-2 py-1 outline-none"
                    >
                      <option value="Member">Member</option>
                      <option value="Partial Admin">Partial Admin</option>
                      <option value="Main Admin">Main Admin</option>
                      <option value="Friend">Friend</option>
                    </select>
                    <button 
                      onClick={() => handleRemoveMember(member.uid)}
                      className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                    >
                      <UserX className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'recovery' && (
          <div className="p-8 space-y-6">
            <h3 className="text-xl font-bold text-stone-800">Account Recovery Assistance</h3>
            <p className="text-sm text-stone-500">Help family members regain access to their accounts.</p>
            <div className="space-y-4">
              {members.map(member => (
                <div key={member.uid} className="flex items-center justify-between p-4 bg-stone-50 rounded-xl border border-stone-100">
                  <div>
                    <p className="font-bold text-sm">{member.displayName}</p>
                    <p className="text-xs text-stone-500">{member.email}</p>
                  </div>
                  <button className="bg-brand-purple text-white px-4 py-2 rounded-lg text-xs font-bold shadow-md hover:bg-purple-700">
                    Reset Access
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'portal' && (
          <div className="p-8 space-y-6">
            <h3 className="text-xl font-bold text-stone-800">Portal Arrangements</h3>
            <p className="text-sm text-stone-500">Customize the layout and features visible to family members.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 border border-stone-200 rounded-xl space-y-3">
                <h4 className="font-bold text-sm">Dashboard Layout</h4>
                <div className="flex gap-2">
                  <button className="flex-1 py-2 bg-brand-purple text-white rounded-lg text-xs font-bold">Grid</button>
                  <button className="flex-1 py-2 bg-stone-100 text-stone-500 rounded-lg text-xs font-bold">List</button>
                </div>
              </div>
              <div className="p-4 border border-stone-200 rounded-xl space-y-3">
                <h4 className="font-bold text-sm">Feature Toggles</h4>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span>Family Tree</span>
                    <CheckCircle className="w-4 h-4 text-emerald-500" />
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span>Real-time Chat</span>
                    <CheckCircle className="w-4 h-4 text-emerald-500" />
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span>Calls & Video</span>
                    <CheckCircle className="w-4 h-4 text-emerald-500" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'moderation' && (
          <div className="p-8 text-center space-y-4">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto">
              <AlertTriangle className="w-8 h-8 text-red-600" />
            </div>
            <h3 className="text-xl font-bold text-stone-800">Member Reports</h3>
            <p className="text-sm text-stone-500 max-w-md mx-auto">
              Review members reported for violating family guidelines. As Main Admin, you can permanently remove any member.
            </p>
            <div className="mt-8 p-4 bg-red-50 rounded-xl border border-red-100 text-left">
              <div className="flex justify-between items-center">
                <div>
                  <p className="font-bold text-red-800">Sydney</p>
                  <p className="text-xs text-red-600">Reported for: Inappropriate content in #Announcements</p>
                </div>
                <button className="bg-red-600 text-white px-4 py-2 rounded-lg text-xs font-bold shadow-md hover:bg-red-700">
                  Remove Member
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'security' && (
          <div className="p-8 space-y-6">
            <h3 className="text-xl font-bold text-stone-800">Privacy & Security</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-stone-50 rounded-xl">
                <div>
                  <p className="font-bold text-sm">Screenshot Prevention</p>
                  <p className="text-xs text-stone-500">Block screenshots on sensitive family data.</p>
                </div>
                <div className="w-12 h-6 bg-brand-purple rounded-full relative">
                  <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div>
                </div>
              </div>
              <div className="flex items-center justify-between p-4 bg-stone-50 rounded-xl">
                <div>
                  <p className="font-bold text-sm">Admin Email Visibility</p>
                  <p className="text-xs text-stone-500">Only friends can see your email address.</p>
                </div>
                <div className="w-12 h-6 bg-stone-300 rounded-full relative">
                  <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full"></div>
                </div>
              </div>
            </div>
          </div>
        )}
        {activeTab === 'notifications' && (
          <div className="p-8 space-y-6">
            <h3 className="text-xl font-bold text-stone-800">Family Broadcast</h3>
            <p className="text-sm text-stone-500">Send a priority notification to all family members.</p>
            <div className="space-y-4">
              <textarea 
                placeholder="Type your family announcement..."
                className="w-full h-32 p-4 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-brand-purple outline-none text-sm"
              />
              <div className="flex items-center gap-4">
                <button className="bg-brand-purple text-white px-6 py-3 rounded-lg font-bold text-sm shadow-lg hover:bg-purple-700 transition-all flex items-center gap-2">
                  <Bell className="w-4 h-4" />
                  Send Broadcast
                </button>
                <div className="flex items-center gap-2 text-stone-400">
                  <input type="checkbox" id="urgent" className="w-4 h-4 accent-brand-purple" />
                  <label htmlFor="urgent" className="text-xs font-bold uppercase tracking-widest">Mark as Urgent</label>
                </div>
              </div>
            </div>
            
            <div className="pt-6 border-t border-stone-100">
              <h4 className="font-bold text-sm text-stone-800 mb-4">Recent Broadcasts</h4>
              <div className="space-y-3">
                <div className="p-3 bg-stone-50 rounded-lg flex justify-between items-center">
                  <p className="text-xs text-stone-600">"Reunion venue booked! Check the feed."</p>
                  <span className="text-[9px] font-bold text-stone-400">2h ago</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
