
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { ParticleMode, Theme, PhotoData, Gesture } from './types';
import { THEMES } from './constants';
import SceneContainer from './components/SceneContainer';
import UIOverlay from './components/UIOverlay';
import CameraPreview from './components/CameraPreview';
import { Github, Music, Camera, Info } from 'lucide-react';

const DEFAULT_PHOTOS: PhotoData[] = [
  { url: 'https://picsum.photos/seed/xmas1/800/600', aspect: 4/3 },
  { url: 'https://picsum.photos/seed/xmas2/600/800', aspect: 3/4 },
  { url: 'https://picsum.photos/seed/xmas3/800/800', aspect: 1/1 },
  { url: 'https://picsum.photos/seed/xmas4/1000/600', aspect: 5/3 },
  { url: 'https://picsum.photos/seed/xmas5/600/1000', aspect: 3/5 },
];

const App: React.FC = () => {
  const [mode, setMode] = useState<ParticleMode>(ParticleMode.TREE);
  const [theme, setTheme] = useState<Theme>(Theme.CLASSIC);
  const [photos, setPhotos] = useState<PhotoData[]>(DEFAULT_PHOTOS);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [gesture, setGesture] = useState<Gesture>(Gesture.IDLE);
  const [isVictory, setIsVictory] = useState(false);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  
  // Audio ref
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const cycleTheme = useCallback(() => {
    setTheme(prev => {
      if (prev === Theme.CLASSIC) return Theme.ICE;
      if (prev === Theme.ICE) return Theme.NEON;
      return Theme.CLASSIC;
    });
  }, []);

  const nextPhoto = useCallback(() => {
    setActivePhotoIndex(prev => (prev + 1) % photos.length);
  }, [photos.length]);

  const prevPhoto = useCallback(() => {
    setActivePhotoIndex(prev => (prev - 1 + photos.length) % photos.length);
  }, [photos.length]);

  // Handle gesture-driven actions
  useEffect(() => {
    if (gesture === Gesture.FIST) setMode(ParticleMode.TREE);
    if (gesture === Gesture.PALM) setMode(ParticleMode.NEBULA);
    if (gesture === Gesture.PINCH) setMode(ParticleMode.PHOTO);
    if (gesture === Gesture.THUMB_UP) cycleTheme();
    if (gesture === Gesture.VICTORY) {
      setIsVictory(true);
      setTimeout(() => setIsVictory(false), 3000);
    }
  }, [gesture, cycleTheme]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newPhotos: PhotoData[] = [];
    Array.from(files).slice(0, 5).forEach(file => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        newPhotos.push({ url, aspect: img.width / img.height });
        if (newPhotos.length === Math.min(files.length, 5)) {
          setPhotos(newPhotos);
          setActivePhotoIndex(0);
        }
      };
      img.src = url;
    });
  };

  const toggleMusic = () => {
    if (!audioRef.current) {
      audioRef.current = new Audio('https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3');
      audioRef.current.loop = true;
    }
    if (isMusicPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsMusicPlaying(!isMusicPlaying);
  };

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden font-sans">
      {/* 3D Scene */}
      <SceneContainer 
        mode={mode} 
        theme={theme} 
        photos={photos} 
        activePhotoIndex={activePhotoIndex} 
        isVictory={isVictory} 
      />

      {/* UI Elements */}
      <UIOverlay 
        mode={mode} 
        theme={theme} 
        photos={photos} 
        activePhotoIndex={activePhotoIndex}
        setMode={setMode}
        setTheme={setTheme}
        setActivePhotoIndex={setActivePhotoIndex}
        handlePhotoUpload={handlePhotoUpload}
        toggleMusic={toggleMusic}
        isMusicPlaying={isMusicPlaying}
        currentGesture={gesture}
      />

      {/* Camera Feed */}
      <CameraPreview 
        onGestureRecognized={setGesture} 
        onSwipeRight={nextPhoto}
        onSwipeLeft={prevPhoto}
        isPinchMode={mode === ParticleMode.PHOTO}
      />

      {/* Victory Overlay */}
      {isVictory && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-50 animate-pulse">
          <h1 className="text-6xl md:text-9xl font-bold text-white drop-shadow-[0_0_20px_rgba(255,255,255,0.8)] text-center px-4">
            Merry Christmas!
          </h1>
        </div>
      )}

      {/* Logo/Info */}
      <div className="absolute top-6 left-6 flex items-center gap-2 text-white/80 pointer-events-none">
        <div className="w-10 h-10 bg-gradient-to-tr from-red-600 to-yellow-500 rounded-lg flex items-center justify-center shadow-lg">
          <span className="font-bold text-xl">🎄</span>
        </div>
        <div>
          <h2 className="font-bold text-lg leading-none">X-MAS INTERACTIVE</h2>
          <p className="text-xs opacity-60">Gesture Driven Experience</p>
        </div>
      </div>
    </div>
  );
};

export default App;
