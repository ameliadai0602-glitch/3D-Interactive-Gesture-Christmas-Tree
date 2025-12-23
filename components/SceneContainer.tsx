
import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars, Environment, Float, PerspectiveCamera } from '@react-three/drei';
import { EffectComposer, Bloom, Noise, Vignette } from '@react-three/postprocessing';
import { ParticleMode, Theme, PhotoData } from '../types';
import { THEMES, CAMERA_DISTANCE } from '../constants';
import ParticleSystem from './ParticleSystem';
import PhotoFrame from './PhotoFrame';
import TreeDecoration from './TreeDecoration';
import Fireworks from './Fireworks';

interface SceneContainerProps {
  mode: ParticleMode;
  theme: Theme;
  photos: PhotoData[];
  activePhotoIndex: number;
  isVictory: boolean;
}

const SceneContainer: React.FC<SceneContainerProps> = ({ 
  mode, 
  theme, 
  photos, 
  activePhotoIndex,
  isVictory 
}) => {
  const themeConfig = THEMES[theme];

  return (
    <div className="w-full h-full bg-black">
      <Canvas shadows dpr={[1, 2]}>
        <PerspectiveCamera makeDefault position={[0, 1, CAMERA_DISTANCE]} fov={50} />
        <color attach="background" args={[themeConfig.background]} />
        <fog attach="fog" args={[themeConfig.background, 5, 20]} />
        
        <ambientLight intensity={0.4} />
        <pointLight position={[10, 10, 10]} intensity={1.5} color={themeConfig.primary} />
        <spotLight position={[-10, 15, 10]} angle={0.3} penumbra={1} intensity={2} castShadow />

        <Suspense fallback={null}>
          <ParticleSystem mode={mode} theme={theme} activePhoto={photos[activePhotoIndex]} />
          
          <TreeDecoration mode={mode} theme={theme} />

          {mode === ParticleMode.PHOTO && (
            <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5}>
              <PhotoFrame photo={photos[activePhotoIndex]} theme={theme} />
            </Float>
          )}

          {isVictory && <Fireworks theme={theme} />}

          <Environment preset="night" />
        </Suspense>

        <OrbitControls 
          enablePan={false} 
          minDistance={3} 
          maxDistance={12} 
          maxPolarAngle={Math.PI / 1.8}
          makeDefault 
        />

        {/* Fix: changed disableNormalPass to enableNormalPass={false} to resolve TypeScript error */}
        <EffectComposer enableNormalPass={false}>
          <Bloom 
            luminanceThreshold={0.4} 
            mipmapBlur 
            intensity={themeConfig.bloomIntensity} 
            radius={0.4} 
          />
          <Noise opacity={0.05} />
          <Vignette eskil={false} offset={0.1} darkness={1.1} />
        </EffectComposer>
      </Canvas>
    </div>
  );
};

export default SceneContainer;
