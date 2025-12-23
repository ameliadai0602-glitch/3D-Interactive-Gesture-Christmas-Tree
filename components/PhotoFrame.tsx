
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { PhotoData, Theme } from '../types';
import { THEMES } from '../constants';

interface PhotoFrameProps {
  photo: PhotoData;
  theme: Theme;
}

const PhotoFrame: React.FC<PhotoFrameProps> = ({ photo, theme }) => {
  const texture = useMemo(() => new THREE.TextureLoader().load(photo.url), [photo.url]);
  const themeConfig = THEMES[theme];

  const aspect = photo.aspect || 1;
  const frameWidth = 2.4;
  const frameHeight = 2.4 / aspect;
  const thickness = 0.15;

  return (
    <group position={[0, 0, 0]}>
      {/* Golden Frame */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[frameWidth + 0.2, frameHeight + 0.2, thickness]} />
        <meshStandardMaterial 
          color={themeConfig.primary} 
          metalness={0.9} 
          roughness={0.1} 
          envMapIntensity={2} 
        />
      </mesh>

      {/* Photo Surface */}
      <mesh position={[0, 0, thickness / 2 + 0.01]}>
        <planeGeometry args={[frameWidth, frameHeight]} />
        <meshBasicMaterial map={texture} side={THREE.DoubleSide} />
      </mesh>

      {/* Glow Backlight */}
      <mesh position={[0, 0, -thickness / 2 - 0.05]}>
        <planeGeometry args={[frameWidth * 1.1, frameHeight * 1.1]} />
        <meshBasicMaterial color={themeConfig.secondary} transparent opacity={0.3} />
      </mesh>
    </group>
  );
};

export default PhotoFrame;
