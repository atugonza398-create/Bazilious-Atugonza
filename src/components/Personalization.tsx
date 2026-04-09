import React from 'react';
import { motion } from 'motion/react';
import { Palette, Sparkles, Image as ImageIcon, Check } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

export default function Personalization() {
  const { theme, setTheme } = useTheme();

  const themes = [
    { 
      id: 'purple', 
      name: 'Classic Magical', 
      colors: ['#6b21a8', '#ffffff', '#f97316'],
      description: 'The default magical experience with purple and orange accents.'
    },
    { 
      id: 'sunset', 
      name: 'Sunset Glow', 
      colors: ['#ef4444', '#f97316', '#f59e0b'],
      description: 'A warm theme with red, orange, and yellow tones.'
    },
    { 
      id: 'dark', 
      name: 'Midnight Portal', 
      colors: ['#1a1a1a', '#3b82f6', '#ffffff'],
      description: 'A sleek dark mode for night-time family browsing.'
    }
  ];

  return (
    <div className="space-y-6">
      <div className="fb-card p-8 bg-gradient-to-br from-brand-purple to-purple-900 text-white">
        <div className="flex items-center gap-4 mb-4">
          <Palette className="w-10 h-10 text-brand-orange" />
          <h2 className="text-3xl font-serif font-bold">Personalization</h2>
        </div>
        <p className="text-purple-200">Make the portal truly yours with magical themes and wallpapers.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Theme Selection */}
        <div className="fb-card p-6">
          <h3 className="font-bold text-stone-800 mb-6 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500" />
            Magical Themes
          </h3>
          <div className="space-y-4">
            {themes.map((t) => (
              <button
                key={t.id}
                onClick={() => setTheme(t.id as any)}
                className={`w-full p-4 rounded-xl border-2 transition-all text-left flex items-center justify-between ${
                  theme === t.id ? 'border-brand-purple bg-purple-50' : 'border-stone-100 hover:border-stone-200'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className="flex -space-x-2">
                    {t.colors.map((c, i) => (
                      <div key={i} className="w-6 h-6 rounded-full border-2 border-white" style={{ backgroundColor: c }} />
                    ))}
                  </div>
                  <div>
                    <p className="font-bold text-sm">{t.name}</p>
                    <p className="text-[10px] text-stone-500">{t.description}</p>
                  </div>
                </div>
                {theme === t.id && <Check className="w-5 h-5 text-brand-purple" />}
              </button>
            ))}
          </div>
        </div>

        {/* Wallpaper Selection */}
        <div className="fb-card p-6">
          <h3 className="font-bold text-stone-800 mb-6 flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-emerald-500" />
            Default Wallpapers
          </h3>
          <div className="grid grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="aspect-video bg-stone-100 rounded-lg overflow-hidden cursor-pointer border-2 border-transparent hover:border-brand-purple transition-all relative group">
                <img src={`https://picsum.photos/seed/wall${i}/400/225`} alt={`Wallpaper ${i}`} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <span className="text-white text-[10px] font-bold uppercase tracking-widest">Apply</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Magical Edge Animation Toggle */}
      <div className="fb-card p-6 flex items-center justify-between">
        <div>
          <h3 className="font-bold text-stone-800">Smokey Edge Animations</h3>
          <p className="text-xs text-stone-500">Toggle the magical purple smoke around the screen edges.</p>
        </div>
        <div className="w-12 h-6 bg-brand-purple rounded-full relative cursor-pointer">
          <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div>
        </div>
      </div>
    </div>
  );
}
