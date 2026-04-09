import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Video, Image as ImageIcon, Smile, 
  MoreHorizontal, Heart, MessageCircle, Share2,
  Music, FileText, History, BookOpen
} from 'lucide-react';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { doc, onSnapshot } from 'firebase/firestore';
import { UserProfile } from '../types';
import TodoList from './TodoList';

export default function Dashboard() {
  const [user, setUser] = useState<UserProfile | null>(null);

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

  const posts = [
    {
      id: '1',
      author: 'Sarah Miller',
      relation: 'Sister',
      content: "Just booked the venue for the 2026 Family Reunion! Can't wait to see everyone. 🏡✨",
      image: 'https://picsum.photos/seed/reunion/600/400',
      likes: 12,
      comments: 3,
      time: '2h',
    },
    {
      id: '2',
      author: 'John Doe',
      relation: 'Brother',
      content: "Check out this old photo of Grandpa I found in the attic! Anyone know where this was taken?",
      image: 'https://picsum.photos/seed/vintage/600/400',
      likes: 24,
      comments: 8,
      time: '5h',
    }
  ];

  const suggestions = [
    { name: 'Emily Chen', relation: 'Cousin', photo: 'https://picsum.photos/seed/emily/100/100' },
    { name: 'Michael Ross', relation: 'Uncle', photo: 'https://picsum.photos/seed/michael/100/100' },
  ];

  return (
    <div className="space-y-6 pb-20 md:pb-6">
      {/* Legacy Sections */}
      <div className="grid grid-cols-2 gap-4">
        <motion.div 
          whileHover={{ scale: 1.02 }}
          className="fb-card p-4 bg-gradient-to-br from-brand-purple to-purple-700 text-white cursor-pointer shadow-lg"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-lg">
              <History className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-sm">Family Legacy</h3>
              <p className="text-[10px] opacity-80">Explore our history</p>
            </div>
          </div>
        </motion.div>
        <motion.div 
          whileHover={{ scale: 1.02 }}
          className="fb-card p-4 bg-gradient-to-br from-brand-orange to-orange-600 text-white cursor-pointer shadow-lg"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-lg">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-sm">Feeling Legacy</h3>
              <p className="text-[10px] opacity-80">Share your story</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Family Tasks */}
      <TodoList />

      {/* Create Post */}
      <div className="fb-card p-4">
        <div className="flex gap-3 mb-4">
          <div className="w-10 h-10 bg-stone-200 rounded-full overflow-hidden">
            <img src={user?.photoURL || "https://picsum.photos/seed/me/100/100"} alt="Me" referrerPolicy="no-referrer" />
          </div>
          <button className="flex-1 bg-stone-100 hover:bg-stone-200 rounded-full px-4 py-2 text-left text-stone-500 transition-colors text-sm">
            What's on your mind, {user?.displayName?.split(' ')[0] || 'User'}?
          </button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 border-t border-stone-100 pt-3 gap-1">
          <button className="flex items-center justify-center gap-2 py-2 hover:bg-stone-50 rounded-lg transition-colors text-stone-600 font-semibold text-xs">
            <Video className="w-4 h-4 text-red-500" />
            Video
          </button>
          <button className="flex items-center justify-center gap-2 py-2 hover:bg-stone-50 rounded-lg transition-colors text-stone-600 font-semibold text-xs">
            <ImageIcon className="w-4 h-4 text-emerald-500" />
            Photo
          </button>
          <button className="flex items-center justify-center gap-2 py-2 hover:bg-stone-50 rounded-lg transition-colors text-stone-600 font-semibold text-xs">
            <Music className="w-4 h-4 text-fb-blue" />
            Audio
          </button>
          <button className="flex items-center justify-center gap-2 py-2 hover:bg-stone-50 rounded-lg transition-colors text-stone-600 font-semibold text-xs">
            <FileText className="w-4 h-4 text-brand-orange" />
            Doc
          </button>
        </div>
      </div>

      {/* Friend Suggestions (Mobile/Tablet) */}
      <div className="lg:hidden fb-card p-4">
        <h3 className="font-bold text-stone-500 text-sm mb-4 uppercase tracking-wider">People You May Know</h3>
        <div className="flex gap-4 overflow-x-auto pb-2">
          {suggestions.map((s) => (
            <div key={s.name} className="flex-shrink-0 w-40 bg-stone-50 rounded-xl border border-stone-200 overflow-hidden">
              <img src={s.photo} alt={s.name} className="w-full h-32 object-cover" />
              <div className="p-3">
                <p className="font-bold text-sm truncate">{s.name}</p>
                <p className="text-[10px] text-stone-500 uppercase font-bold mb-2">{s.relation}</p>
                <button className="w-full bg-fb-blue text-white py-1.5 rounded-lg text-xs font-bold">Add Friend</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Feed */}
      {posts.map((post, i) => (
        <motion.div 
          key={post.id} 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.1 }}
          className="fb-card magical-glow"
        >
          <div className="p-4 flex justify-between items-start">
            <div className="flex gap-3">
              <div className="w-10 h-10 bg-stone-200 rounded-full overflow-hidden">
                <img src={`https://picsum.photos/seed/${post.author}/100/100`} alt={post.author} />
              </div>
              <div>
                <h4 className="font-bold text-sm hover:underline cursor-pointer">{post.author}</h4>
                <div className="flex items-center gap-1 text-stone-500 text-xs">
                  <span>{post.time}</span>
                  <span>•</span>
                  <span className="font-bold text-brand-purple">{post.relation}</span>
                </div>
              </div>
            </div>
            <button className="p-2 hover:bg-stone-100 rounded-full transition-colors">
              <MoreHorizontal className="w-5 h-5 text-stone-500" />
            </button>
          </div>

          <div className="px-4 pb-3">
            <p className="text-sm leading-relaxed">{post.content}</p>
          </div>

          {post.image && (
            <div className="border-y border-stone-100">
              <img src={post.image} alt="Post content" className="w-full h-auto" />
            </div>
          )}

          <div className="p-4">
            <div className="flex justify-between items-center mb-4 text-xs text-stone-500">
              <div className="flex items-center gap-1">
                <div className="w-4 h-4 bg-fb-blue rounded-full flex items-center justify-center">
                  <Heart className="w-2.5 h-2.5 text-white fill-white" />
                </div>
                <span>{post.likes}</span>
              </div>
              <span>{post.comments} comments</span>
            </div>

            <div className="flex border-t border-stone-100 pt-1">
              <button className="flex-1 flex items-center justify-center gap-2 py-2 hover:bg-stone-50 rounded-lg transition-colors text-stone-600 font-semibold text-sm">
                <Heart className="w-5 h-5" />
                Like
              </button>
              <button className="flex-1 flex items-center justify-center gap-2 py-2 hover:bg-stone-50 rounded-lg transition-colors text-stone-600 font-semibold text-sm">
                <MessageCircle className="w-5 h-5" />
                Comment
              </button>
              <button className="flex-1 flex items-center justify-center gap-2 py-2 hover:bg-stone-50 rounded-lg transition-colors text-stone-600 font-semibold text-sm">
                <Share2 className="w-5 h-5" />
                Share
              </button>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
