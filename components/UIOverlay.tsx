
import React from 'react';
import { ParticleMode, Theme, PhotoData, Gesture } from '../types';
import { THEMES } from '../constants';
import { Maximize2, Sparkles, Image as ImageIcon, Music, RefreshCw, Upload, Heart, ChevronRight, ChevronLeft } from 'lucide-react';

interface UIOverlayProps {
  mode: ParticleMode;
  theme: Theme;
  photos: PhotoData[];
  activePhotoIndex: number;
  setMode: (mode: ParticleMode) => void;
  setTheme: (theme: Theme) => void;
  setActivePhotoIndex: (index: number) => void;
  handlePhotoUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  toggleMusic: () => void;
  isMusicPlaying: boolean;
  currentGesture: Gesture;
}

const UIOverlay: React.FC<UIOverlayProps> = ({
  mode, theme, photos, activePhotoIndex,
  setMode, setTheme, setActivePhotoIndex,
  handlePhotoUpload, toggleMusic, isMusicPlaying,
  currentGesture
}) => {
  const themeConfig = THEMES[theme];

  return (
    <div className="absolute inset-x-0 bottom-0 p-6 pointer-events-none flex flex-col md:flex-row items-end justify-between gap-6">
      
      {/* Left Panel: Mode & Theme */}
      <div className="w-full md:w-80 space-y-4 pointer-events-auto">
        <div className="bg-black/40 backdrop-blur-xl border border-white/10 p-4 rounded-3xl shadow-2xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold uppercase tracking-widest text-white/40">Visual Mode</h3>
            <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded-full text-white/80">{mode}</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: ParticleMode.TREE, icon: Sparkles, label: 'Tree' },
              { id: ParticleMode.NEBULA, icon: Maximize2, label: 'Nebula' },
              { id: ParticleMode.PHOTO, icon: ImageIcon, label: 'Photos' },
            ].map((m) => (
              <button
                key={m.id}
                onClick={() => setMode(m.id)}
                className={`flex flex-col items-center justify-center p-3 rounded-2xl transition-all ${
                  mode === m.id 
                  ? 'bg-white text-black shadow-lg shadow-white/20' 
                  : 'bg-white/5 text-white hover:bg-white/10'
                }`}
              >
                <m.icon size={20} className="mb-1" />
                <span className="text-[10px] font-medium">{m.label}</span>
              </button>
            ))}
          </div>

          <div className="mt-6 flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold uppercase tracking-widest text-white/40">Theme</h3>
            <div className="flex gap-1">
              {[Theme.CLASSIC, Theme.ICE, Theme.NEON].map(t => (
                <button
                  key={t}
                  onClick={() => setTheme(t)}
                  className={`w-6 h-6 rounded-full border-2 transition-all ${
                    theme === t ? 'border-white scale-110 shadow-lg' : 'border-transparent opacity-50'
                  }`}
                  style={{ backgroundColor: THEMES[t].secondary }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Music & Control Row */}
        <div className="flex gap-3">
          <button 
            onClick={toggleMusic}
            className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-2xl border transition-all pointer-events-auto ${
              isMusicPlaying 
              ? 'bg-white text-black border-white' 
              : 'bg-black/40 text-white border-white/10 backdrop-blur-lg'
            }`}
          >
            <Music size={18} className={isMusicPlaying ? 'animate-bounce' : ''} />
            <span className="text-xs font-bold uppercase tracking-wider">Soundtrack</span>
          </button>
          
          <label className="flex items-center justify-center p-3 bg-black/40 text-white border border-white/10 backdrop-blur-lg rounded-2xl cursor-pointer hover:bg-white/10 transition-all pointer-events-auto">
            <Upload size={18} />
            <input type="file" multiple accept="image/*" className="hidden" onChange={handlePhotoUpload} />
          </label>
        </div>
      </div>

      {/* Center Feedback (Current Gesture) */}
      <div className="hidden md:flex flex-col items-center justify-center space-y-2 mb-10">
        <div className={`px-6 py-2 rounded-full border-2 bg-black/40 backdrop-blur-md transition-all flex items-center gap-3 ${
          currentGesture !== Gesture.IDLE ? 'border-white scale-110 shadow-[0_0_20px_rgba(255,255,255,0.4)]' : 'border-white/10 opacity-30'
        }`}>
          <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
          <span className="text-xs font-black uppercase tracking-[0.2em]">Gesture: {currentGesture}</span>
        </div>
        <p className="text-[10px] text-white/30 uppercase tracking-widest font-bold">State Machine Active</p>
      </div>

      {/* Right Panel: Photo Navigation (Only in Photo Mode) */}
      <div className={`w-full md:w-80 transition-all duration-500 pointer-events-auto ${
        mode === ParticleMode.PHOTO ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0 pointer-events-none'
      }`}>
        <div className="bg-black/40 backdrop-blur-xl border border-white/10 p-4 rounded-3xl shadow-2xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold uppercase tracking-widest text-white/40">Gallery</h3>
            <span className="text-[10px] text-white/60">{activePhotoIndex + 1} / {photos.length}</span>
          </div>
          
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setActivePhotoIndex((activePhotoIndex - 1 + photos.length) % photos.length)}
              className="p-2 bg-white/5 hover:bg-white/10 rounded-xl text-white transition-all"
            >
              <ChevronLeft size={24} />
            </button>
            
            <div className="flex-1 flex gap-2 overflow-x-auto py-2 scrollbar-hide">
              {photos.map((p, i) => (
                <button
                  key={i}
                  onClick={() => setActivePhotoIndex(i)}
                  className={`w-12 h-12 flex-shrink-0 rounded-lg overflow-hidden border-2 transition-all ${
                    activePhotoIndex === i ? 'border-white scale-110 shadow-lg' : 'border-transparent opacity-40 grayscale'
                  }`}
                >
                  <img src={p.url} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>

            <button 
              onClick={() => setActivePhotoIndex((activePhotoIndex + 1) % photos.length)}
              className="p-2 bg-white/5 hover:bg-white/10 rounded-xl text-white transition-all"
            >
              <ChevronRight size={24} />
            </button>
          </div>
          
          <div className="mt-4 p-3 bg-white/5 rounded-2xl text-[10px] text-white/50 text-center flex items-center justify-center gap-2">
            <RefreshCw size={12} />
            <span>Swipe Right or Pinch to browse photos</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UIOverlay;
