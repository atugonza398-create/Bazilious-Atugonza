import React, { useState } from 'react';
import { motion } from 'motion/react';
import { FamilyRelation } from '../types';
import { Sparkles, Loader2 } from 'lucide-react';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { doc, setDoc } from 'firebase/firestore';

interface RegistrationProps {
  onComplete: () => void;
}

export default function Registration({ onComplete }: RegistrationProps) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    location: '',
    educationLevel: '',
    relationType: '' as FamilyRelation,
    maritalStatus: '' as any,
    contact: '',
    dateOfBirth: '',
    birthPosition: 1,
    bio: '',
  });
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const relations: FamilyRelation[] = [
    'Mother', 'Father', 'Sister', 'Brother', 'Son', 'Daughter', 
    'Grandson', 'Granddaughter', 'Grandparent', 'Step-Mother', 'Step-Father'
  ];

  const handleNext = async () => {
    if (step < 3) {
      setStep(step + 1);
    } else {
      // Complete Registration
      if (!auth.currentUser) return;
      setIsSubmitting(true);
      const path = `users/${auth.currentUser.uid}`;
      try {
        await setDoc(doc(db, 'users', auth.currentUser.uid), {
          uid: auth.currentUser.uid,
          displayName: formData.name,
          email: auth.currentUser.email,
          photoURL: auth.currentUser.photoURL,
          role: 'Member', // Default role
          location: formData.location,
          educationLevel: formData.educationLevel,
          relationType: formData.relationType,
          maritalStatus: formData.maritalStatus,
          contact: formData.contact,
          dateOfBirth: formData.dateOfBirth,
          birthPosition: formData.birthPosition,
          bio: formData.bio,
          status: 'online',
          showOnlineStatus: true,
          blockedUsers: [],
          archivedChats: [],
          friends: [],
          relationships: []
        });
        onComplete();
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const fetchAiSuggestions = async () => {
    if (!formData.bio && !formData.name) return;
    setIsGenerating(true);
    try {
      const response = await fetch('/api/ai/profile-suggestions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: `${formData.name}. ${formData.bio}` }),
      });
      const data = await response.json();
      setAiSuggestions(data);
    } catch (error) {
      console.error("Error fetching AI suggestions:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-fb-bg flex items-center justify-center p-4 smokey-purple-edges">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-xl w-full bg-white rounded-xl shadow-2xl overflow-hidden magical-glow"
      >
        <div className="bg-brand-purple p-6 text-white">
          <h2 className="text-2xl font-serif font-bold">Family Census</h2>
          <p className="text-purple-200 text-sm">Complete your profile to join the family tree.</p>
          <div className="flex gap-2 mt-4">
            {[1, 2, 3].map((i) => (
              <div 
                key={i} 
                className={`h-1.5 flex-1 rounded-full transition-all ${i <= step ? 'bg-brand-orange' : 'bg-white/20'}`}
              />
            ))}
          </div>
        </div>

        <div className="p-8">
          {step === 1 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
              <h3 className="text-xl font-bold text-stone-800 mb-6">Basic Information</h3>
              <div>
                <label className="block text-xs font-bold text-stone-500 uppercase tracking-widest mb-2">Full Name</label>
                <input 
                  type="text" 
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full p-4 bg-stone-50 border border-stone-200 rounded-lg focus:ring-2 focus:ring-brand-purple outline-none"
                  placeholder="Enter your full name"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-500 uppercase tracking-widest mb-2">Location</label>
                <input 
                  type="text" 
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="w-full p-4 bg-stone-50 border border-stone-200 rounded-lg focus:ring-2 focus:ring-brand-purple outline-none"
                  placeholder="City, Country"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-500 uppercase tracking-widest mb-2">Contact Number</label>
                <input 
                  type="tel" 
                  value={formData.contact}
                  onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                  className="w-full p-4 bg-stone-50 border border-stone-200 rounded-lg focus:ring-2 focus:ring-brand-purple outline-none"
                  placeholder="+1234567890"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-500 uppercase tracking-widest mb-2">Date of Birth</label>
                <input 
                  type="date" 
                  value={formData.dateOfBirth}
                  onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                  className="w-full p-4 bg-stone-50 border border-stone-200 rounded-lg focus:ring-2 focus:ring-brand-purple outline-none"
                />
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
              <h3 className="text-xl font-bold text-stone-800 mb-6">Family Role</h3>
              <div>
                <label className="block text-xs font-bold text-stone-500 uppercase tracking-widest mb-2">Your Relation</label>
                <select 
                  value={formData.relationType}
                  onChange={(e) => setFormData({ ...formData, relationType: e.target.value as FamilyRelation })}
                  className="w-full p-4 bg-stone-50 border border-stone-200 rounded-lg focus:ring-2 focus:ring-brand-purple outline-none"
                >
                  <option value="">Select your role...</option>
                  {relations.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-500 uppercase tracking-widest mb-2">Marital Status</label>
                <select 
                  value={formData.maritalStatus}
                  onChange={(e) => setFormData({ ...formData, maritalStatus: e.target.value as any })}
                  className="w-full p-4 bg-stone-50 border border-stone-200 rounded-lg focus:ring-2 focus:ring-brand-purple outline-none"
                >
                  <option value="">Select status...</option>
                  <option value="Single">Single</option>
                  <option value="Married">Married</option>
                  <option value="Divorced">Divorced</option>
                  <option value="Widowed">Widowed</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-500 uppercase tracking-widest mb-2">Birth Position</label>
                <input 
                  type="number" 
                  min="1"
                  value={formData.birthPosition}
                  onChange={(e) => setFormData({ ...formData, birthPosition: parseInt(e.target.value) })}
                  className="w-full p-4 bg-stone-50 border border-stone-200 rounded-lg focus:ring-2 focus:ring-brand-purple outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-500 uppercase tracking-widest mb-2">Education Level</label>
                <input 
                  type="text" 
                  value={formData.educationLevel}
                  onChange={(e) => setFormData({ ...formData, educationLevel: e.target.value })}
                  className="w-full p-4 bg-stone-50 border border-stone-200 rounded-lg focus:ring-2 focus:ring-brand-purple outline-none"
                  placeholder="e.g. Master's Degree"
                />
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
              <h3 className="text-xl font-bold text-stone-800 mb-6">Final Touches</h3>
              <div>
                <label className="block text-xs font-bold text-stone-500 uppercase tracking-widest mb-2">Bio</label>
                <textarea 
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  className="w-full h-32 p-4 bg-stone-50 border border-stone-200 rounded-lg focus:ring-2 focus:ring-brand-purple outline-none"
                  placeholder="Tell the family a bit about yourself..."
                />
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-stone-500 uppercase tracking-widest">AI Profile Suggestions</label>
                  <button 
                    onClick={fetchAiSuggestions}
                    disabled={isGenerating || (!formData.bio && !formData.name)}
                    className="flex items-center gap-2 text-xs font-bold text-brand-purple hover:text-purple-700 disabled:opacity-50"
                  >
                    {isGenerating ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                    Generate Suggestions
                  </button>
                </div>
                
                {aiSuggestions.length > 0 && (
                  <div className="grid grid-cols-1 gap-2">
                    {aiSuggestions.map((suggestion, i) => (
                      <div key={i} className="p-3 bg-purple-50 border border-purple-100 rounded-lg text-xs text-purple-800 italic">
                        "{suggestion}"
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="p-4 bg-purple-50 rounded-lg border border-purple-100">
                <p className="text-sm text-purple-700">
                  <strong>Note:</strong> Your relationships will be automatically identified based on your role and parents' information in the tree.
                </p>
              </div>
            </motion.div>
          )}

          <div className="flex gap-4 mt-10">
            {step > 1 && (
              <button 
                onClick={() => setStep(step - 1)}
                className="flex-1 py-4 px-6 rounded-lg font-bold text-stone-500 hover:bg-stone-50 transition-all"
              >
                Back
              </button>
            )}
            <button 
              onClick={handleNext}
              disabled={isSubmitting || (step === 1 && !formData.name)}
              className="flex-2 py-4 px-6 bg-brand-purple text-white rounded-lg font-bold hover:bg-purple-700 transition-all shadow-lg disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isSubmitting && <Loader2 className="w-5 h-5 animate-spin" />}
              {step === 3 ? 'Complete Registration' : 'Next Step'}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
