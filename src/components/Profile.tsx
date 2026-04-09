import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MapPin, GraduationCap, Calendar, 
  Heart, Edit3, Camera, Briefcase, Phone, Mail, X, Loader2
} from 'lucide-react';
import { UserProfile, FamilyRelation } from '../types';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { doc, onSnapshot, updateDoc } from 'firebase/firestore';

export default function Profile() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [currentUserProfile, setCurrentUserProfile] = useState<UserProfile | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editData, setEditData] = useState<any>(null);

  useEffect(() => {
    if (auth.currentUser) {
      const path = `users/${auth.currentUser.uid}`;
      // Listen to current user profile for admin check
      const unsubCurrent = onSnapshot(doc(db, 'users', auth.currentUser.uid), (docSnap) => {
        if (docSnap.exists()) {
          setCurrentUserProfile(docSnap.data() as UserProfile);
        }
      }, (error) => {
        handleFirestoreError(error, OperationType.GET, path);
      });

      // For this demo, we'll show the current user's profile
      const unsubProfile = onSnapshot(doc(db, 'users', auth.currentUser.uid), (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data() as UserProfile;
          setUser(data);
          setEditData(data);
        }
      }, (error) => {
        handleFirestoreError(error, OperationType.GET, path);
      });
      return () => {
        unsubCurrent();
        unsubProfile();
      };
    }
  }, []);

  const handleSave = async () => {
    if (!auth.currentUser || !editData) return;
    setIsSaving(true);
    try {
      await updateDoc(doc(db, 'users', auth.currentUser.uid), editData);
      setIsEditing(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${auth.currentUser.uid}`);
    } finally {
      setIsSaving(false);
    }
  };

  if (!user) return <div className="p-8 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto text-brand-purple" /></div>;

  const isOwner = auth.currentUser?.uid === user.uid;
  const isAdmin = currentUserProfile?.role === 'Main Admin';
  const canSeePrivateInfo = isOwner || isAdmin;

  return (
    <div className="space-y-6 pb-20 md:pb-6">
      {/* Cover & Profile Header */}
      <div className="fb-card overflow-visible">
        <div className="h-48 bg-gradient-to-r from-brand-purple to-brand-orange rounded-t-lg relative">
          <button className="absolute bottom-4 right-4 bg-white/20 backdrop-blur-md text-white p-2 rounded-lg hover:bg-white/30 transition-all flex items-center gap-2 text-sm font-bold">
            <Camera className="w-4 h-4" />
            Edit Cover
          </button>
        </div>
        <div className="px-8 pb-8 relative">
          <div className="flex flex-col md:flex-row items-end gap-6 -mt-12 mb-6">
            <div className="relative group">
              <div className="w-40 h-40 bg-stone-200 rounded-full border-4 border-white shadow-xl overflow-hidden">
                <img src={user.photoURL || "https://picsum.photos/seed/me/200/200"} alt={user.displayName} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </div>
              {isOwner && (
                <button 
                  onClick={() => {
                    const url = prompt('Enter new profile picture URL:');
                    if (url) updateDoc(doc(db, 'users', user.uid), { photoURL: url });
                  }}
                  className="absolute bottom-2 right-2 bg-stone-100 p-2 rounded-full shadow-md hover:bg-stone-200 transition-all"
                >
                  <Camera className="w-5 h-5 text-stone-600" />
                </button>
              )}
            </div>
            <div className="flex-1 mb-4">
              <h2 className="text-3xl font-serif font-bold text-stone-900">{user.displayName}</h2>
              <p className="text-stone-500 font-bold uppercase tracking-widest text-xs mt-1">
                {user.role} • {user.friends?.length || 0} Friends
              </p>
            </div>
            {isOwner && (
              <div className="flex gap-2 mb-4">
                <button 
                  onClick={() => setIsEditing(true)}
                  className="bg-fb-blue text-white px-6 py-2 rounded-lg font-bold shadow-lg hover:bg-blue-600 transition-all flex items-center gap-2"
                >
                  <Edit3 className="w-4 h-4" />
                  Edit Profile
                </button>
              </div>
            )}
          </div>
          
          <div className="border-t border-stone-100 pt-6 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h3 className="font-bold text-lg text-stone-800">Intro</h3>
              <p className="text-sm text-stone-600 leading-relaxed text-center italic">"{user.bio || 'No bio yet.'}"</p>
              <div className="space-y-3">
                {canSeePrivateInfo && (
                  <>
                    <div className="flex items-center gap-3 text-stone-600">
                      <Mail className="w-5 h-5 text-stone-400" />
                      <span className="text-sm">Email: <span className="font-bold">{user.email}</span></span>
                    </div>
                    <div className="flex items-center gap-3 text-stone-600">
                      <Phone className="w-5 h-5 text-stone-400" />
                      <span className="text-sm">Contact: <span className="font-bold">{user.contact || 'Not provided'}</span></span>
                    </div>
                  </>
                )}
                <div className="flex items-center gap-3 text-stone-600">
                  <Heart className="w-5 h-5 text-stone-400" />
                  <span className="text-sm">Status: <span className="font-bold">{user.maritalStatus || 'Not specified'}</span></span>
                </div>
                <div className="flex items-center gap-3 text-stone-600">
                  <GraduationCap className="w-5 h-5 text-stone-400" />
                  <span className="text-sm">Studied at <span className="font-bold">{user.educationLevel || 'Not specified'}</span></span>
                </div>
                <div className="flex items-center gap-3 text-stone-600">
                  <MapPin className="w-5 h-5 text-stone-400" />
                  <span className="text-sm">Lives in <span className="font-bold">{user.location || 'Not specified'}</span></span>
                </div>
                <div className="flex items-center gap-3 text-stone-600">
                  <Calendar className="w-5 h-5 text-stone-400" />
                  <span className="text-sm">Born on <span className="font-bold">{user.dateOfBirth || 'Not specified'}</span></span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-bold text-lg text-stone-800">Family Connections</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-brand-orange/5 rounded-xl border border-brand-orange/20">
                  <p className="text-[10px] text-brand-orange font-bold uppercase tracking-widest mb-1">Birth Order</p>
                  <p className="text-xl font-serif font-bold text-stone-800">#{user.birthPosition}</p>
                  <p className="text-[10px] text-stone-500">of the family fruit</p>
                </div>
                {user.relationships.map((rel) => (
                  <div key={rel.userId} className="p-4 bg-stone-50 rounded-xl border border-stone-100 hover:bg-stone-100 transition-all cursor-pointer group">
                    <div className="w-12 h-12 bg-stone-200 rounded-full overflow-hidden mb-3 group-hover:scale-105 transition-transform">
                      <img src={`https://picsum.photos/seed/${rel.userId}/100/100`} alt={rel.userId} />
                    </div>
                    <p className="font-bold text-sm capitalize">{rel.userId}</p>
                    <p className="text-brand-purple text-[10px] font-bold uppercase tracking-widest">
                      {rel.customLabel || rel.type}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Photos Grid */}
      <div className="fb-card p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-stone-800">Photos</h3>
          <button className="text-fb-blue text-sm font-bold hover:underline">See All Photos</button>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="aspect-square bg-stone-100 rounded-lg overflow-hidden cursor-pointer hover:opacity-90 transition-opacity">
              <img src={`https://picsum.photos/seed/photo${i}/300/300`} alt={`Photo ${i}`} className="w-full h-full object-cover" />
            </div>
          ))}
        </div>
      </div>
      {/* Edit Modal */}
      <AnimatePresence>
        {isEditing && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsEditing(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-stone-100 flex justify-between items-center bg-brand-purple text-white">
                <h3 className="text-xl font-bold">Edit Profile</h3>
                <button onClick={() => setIsEditing(false)} className="p-2 hover:bg-white/20 rounded-full transition-colors">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="p-6 max-h-[70vh] overflow-y-auto space-y-4">
                <div>
                  <label className="block text-xs font-bold text-stone-500 uppercase tracking-widest mb-2">Display Name</label>
                  <input 
                    type="text" 
                    value={editData.displayName}
                    onChange={(e) => setEditData({ ...editData, displayName: e.target.value })}
                    className="w-full p-3 bg-stone-50 border border-stone-200 rounded-lg outline-none focus:ring-2 focus:ring-brand-purple"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-500 uppercase tracking-widest mb-2">Bio</label>
                  <textarea 
                    value={editData.bio}
                    onChange={(e) => setEditData({ ...editData, bio: e.target.value })}
                    className="w-full h-24 p-3 bg-stone-50 border border-stone-200 rounded-lg outline-none focus:ring-2 focus:ring-brand-purple"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-500 uppercase tracking-widest mb-2">Location</label>
                    <input 
                      type="text" 
                      value={editData.location}
                      onChange={(e) => setEditData({ ...editData, location: e.target.value })}
                      className="w-full p-3 bg-stone-50 border border-stone-200 rounded-lg outline-none focus:ring-2 focus:ring-brand-purple"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-500 uppercase tracking-widest mb-2">Contact</label>
                    <input 
                      type="text" 
                      value={editData.contact}
                      onChange={(e) => setEditData({ ...editData, contact: e.target.value })}
                      className="w-full p-3 bg-stone-50 border border-stone-200 rounded-lg outline-none focus:ring-2 focus:ring-brand-purple"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-500 uppercase tracking-widest mb-2">Marital Status</label>
                    <select 
                      value={editData.maritalStatus}
                      onChange={(e) => setEditData({ ...editData, maritalStatus: e.target.value })}
                      className="w-full p-3 bg-stone-50 border border-stone-200 rounded-lg outline-none focus:ring-2 focus:ring-brand-purple"
                    >
                      <option value="Single">Single</option>
                      <option value="Married">Married</option>
                      <option value="Divorced">Divorced</option>
                      <option value="Widowed">Widowed</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-500 uppercase tracking-widest mb-2">Date of Birth</label>
                    <input 
                      type="date" 
                      value={editData.dateOfBirth}
                      onChange={(e) => setEditData({ ...editData, dateOfBirth: e.target.value })}
                      className="w-full p-3 bg-stone-50 border border-stone-200 rounded-lg outline-none focus:ring-2 focus:ring-brand-purple"
                    />
                  </div>
                </div>
              </div>
              <div className="p-6 border-t border-stone-100 flex gap-3">
                <button 
                  onClick={() => setIsEditing(false)}
                  className="flex-1 py-3 rounded-lg font-bold text-stone-500 hover:bg-stone-50 transition-all"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleSave}
                  disabled={isSaving}
                  className="flex-1 py-3 bg-brand-purple text-white rounded-lg font-bold hover:bg-purple-700 transition-all shadow-lg flex items-center justify-center gap-2"
                >
                  {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
                  Save Changes
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
