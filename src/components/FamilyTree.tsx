import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, User, ChevronRight, Sparkles, Loader2 } from 'lucide-react';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { collection, onSnapshot } from 'firebase/firestore';
import { UserProfile } from '../types';

export default function FamilyTree() {
  const [selectedNode, setSelectedNode] = useState<UserProfile | null>(null);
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

  if (loading) return <div className="p-8 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto text-brand-purple" /></div>;

  return (
    <div className="space-y-6 pb-20 md:pb-6">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="fb-card p-8 text-center bg-gradient-to-br from-white to-purple-50 relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-brand-purple via-brand-orange to-brand-purple animate-shimmer" />
        <h2 className="text-3xl font-serif font-bold text-brand-purple mb-2 flex items-center justify-center gap-2">
          <Sparkles className="w-6 h-6 text-brand-orange" />
          Our Family Legacy
        </h2>
        <p className="text-stone-500 italic">"A tree is known by its fruit; a family by its love."</p>
      </motion.div>

      <div className="fb-card p-8 overflow-x-auto">
        <div className="min-w-[600px] flex flex-wrap justify-center gap-8">
          {members.map((member) => (
            <motion.div 
              key={member.uid}
              whileHover={{ scale: 1.05 }}
              onClick={() => setSelectedNode(selectedNode?.uid === member.uid ? null : member)}
              className={`w-40 p-4 bg-white rounded-2xl shadow-md border text-center relative group cursor-pointer transition-all ${selectedNode?.uid === member.uid ? 'border-brand-orange ring-4 ring-brand-orange/10' : 'border-stone-200'}`}
            >
              {member.birthPosition && (
                <div className="absolute -top-3 -right-3 w-8 h-8 bg-brand-orange text-white rounded-full flex items-center justify-center text-xs font-bold shadow-lg">
                  #{member.birthPosition}
                </div>
              )}
              <div className="w-16 h-16 bg-stone-200 rounded-full mx-auto mb-3 overflow-hidden border-2 border-brand-purple/20">
                <img src={member.photoURL || `https://picsum.photos/seed/${member.uid}/100/100`} alt={member.displayName} referrerPolicy="no-referrer" />
              </div>
              <h4 className="font-bold text-sm text-stone-900">{member.displayName}</h4>
              <p className="text-[9px] text-brand-purple font-bold uppercase tracking-widest">{member.role}</p>
              <p className="text-[8px] text-stone-400 font-bold uppercase tracking-widest">{member.relationType}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Magical Detail Panel */}
      <AnimatePresence>
        {selectedNode && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fb-card p-6 bg-brand-purple text-white magical-glow"
          >
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-white/20 rounded-full overflow-hidden border-2 border-white/40">
                <img src={selectedNode.photoURL || `https://picsum.photos/seed/${selectedNode.uid}/100/100`} alt="Detail" referrerPolicy="no-referrer" />
              </div>
              <div>
                <h3 className="text-xl font-bold">{selectedNode.displayName}</h3>
                <p className="text-purple-200 text-sm italic">
                  {selectedNode.bio || 'No bio available.'}
                </p>
                <div className="mt-2 flex gap-4 text-[10px] font-bold uppercase tracking-widest text-white/60">
                  <span>Born: {selectedNode.dateOfBirth || 'Unknown'}</span>
                  <span>Location: {selectedNode.location || 'Unknown'}</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Relationship Insights */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} className="fb-card p-6">
          <h3 className="font-bold text-stone-800 mb-4 flex items-center gap-2">
            <Heart className="w-5 h-5 text-red-500" />
            Family Stats
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-stone-50 rounded-xl">
              <span className="text-sm font-semibold">Total Members</span>
              <span className="text-sm font-bold text-brand-purple">{members.length}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-stone-50 rounded-xl">
              <span className="text-sm font-semibold">Admins</span>
              <span className="text-sm font-bold text-brand-purple">
                {members.filter(m => m.role?.includes('Admin')).length}
              </span>
            </div>
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }} className="fb-card p-6">
          <h3 className="font-bold text-stone-800 mb-4 flex items-center gap-2">
            <User className="w-5 h-5 text-fb-blue" />
            Birth Positions
          </h3>
          <div className="space-y-2 max-h-40 overflow-y-auto">
            {members
              .filter(m => m.birthPosition)
              .sort((a, b) => (a.birthPosition || 0) - (b.birthPosition || 0))
              .map(m => (
                <p key={m.uid} className="text-sm text-stone-600">
                  <span className="font-bold text-stone-900">{m.birthPosition}st:</span> {m.displayName}
                </p>
              ))
            }
          </div>
        </motion.div>
      </div>
    </div>
  );
}
