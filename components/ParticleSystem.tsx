
import React, { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ParticleMode, Theme, PhotoData } from '../types';
import { THEMES, PARTICLE_COUNT } from '../constants';

interface ParticleSystemProps {
  mode: ParticleMode;
  theme: Theme;
  activePhoto: PhotoData;
}

const ParticleSystem: React.FC<ParticleSystemProps> = ({ mode, theme, activePhoto }) => {
  const pointsRef = useRef<THREE.Points>(null!);
  const themeConfig = THEMES[theme];

  // Helper to generate different shapes
  const targets = useMemo(() => {
    const tree = new Float32Array(PARTICLE_COUNT * 3);
    const nebula = new Float32Array(PARTICLE_COUNT * 3);
    const photo = new Float32Array(PARTICLE_COUNT * 3);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const idx = i * 3;

      // Tree Shape: Cone with spiral
      const y = (i / PARTICLE_COUNT) * 6 - 2; // -2 to 4
      const radius = (1 - (y + 2) / 6) * 2;
      const angle = (y * 10) + (i * 0.1);
      tree[idx] = Math.cos(angle) * radius * (0.8 + Math.random() * 0.4);
      tree[idx + 1] = y;
      tree[idx + 2] = Math.sin(angle) * radius * (0.8 + Math.random() * 0.4);

      // Nebula Shape: Random Sphere with noise
      const r = 4 + Math.random() * 2;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      nebula[idx] = r * Math.sin(phi) * Math.cos(theta);
      nebula[idx + 1] = r * Math.sin(phi) * Math.sin(theta);
      nebula[idx + 2] = r * Math.cos(phi);

      // Photo Shape: Rectangular halo
      const aspect = activePhoto?.aspect || 1;
      const rectWidth = 3;
      const rectHeight = 3 / aspect;
      const side = i % 4;
      const t = Math.random();
      if (side === 0) { // Top
        photo[idx] = (t - 0.5) * rectWidth * 1.2;
        photo[idx + 1] = rectHeight * 0.6;
        photo[idx + 2] = (Math.random() - 0.5) * 0.5;
      } else if (side === 1) { // Bottom
        photo[idx] = (t - 0.5) * rectWidth * 1.2;
        photo[idx + 1] = -rectHeight * 0.6;
        photo[idx + 2] = (Math.random() - 0.5) * 0.5;
      } else if (side === 2) { // Left
        photo[idx] = -rectWidth * 0.6;
        photo[idx + 1] = (t - 0.5) * rectHeight * 1.2;
        photo[idx + 2] = (Math.random() - 0.5) * 0.5;
      } else { // Right
        photo[idx] = rectWidth * 0.6;
        photo[idx + 1] = (t - 0.5) * rectHeight * 1.2;
        photo[idx + 2] = (Math.random() - 0.5) * 0.5;
      }
    }

    return { tree, nebula, photo };
  }, [activePhoto]);

  const initialPositions = useMemo(() => {
    const pos = new Float32Array(PARTICLE_COUNT * 3);
    for (let i = 0; i < pos.length; i++) pos[i] = (Math.random() - 0.5) * 20;
    return pos;
  }, []);

  const initialColors = useMemo(() => {
    const colors = new Float32Array(PARTICLE_COUNT * 3);
    const colorA = new THREE.Color(themeConfig.primary);
    const colorB = new THREE.Color(themeConfig.secondary);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const mixed = colorA.clone().lerp(colorB, Math.random());
      colors[i * 3] = mixed.r;
      colors[i * 3 + 1] = mixed.g;
      colors[i * 3 + 2] = mixed.b;
    }
    return colors;
  }, [themeConfig]);

  useFrame((state, delta) => {
    const currentPos = pointsRef.current.geometry.attributes.position.array as Float32Array;
    const target = mode === ParticleMode.TREE ? targets.tree : (mode === ParticleMode.NEBULA ? targets.nebula : targets.photo);
    
    const lerpSpeed = delta * 2.5;
    
    for (let i = 0; i < currentPos.length; i++) {
      currentPos[i] += (target[i] - currentPos[i]) * lerpSpeed;
      // Add a bit of jitter/float
      currentPos[i] += Math.sin(state.clock.elapsedTime + i) * 0.002;
    }
    
    pointsRef.current.geometry.attributes.position.needsUpdate = true;
    pointsRef.current.rotation.y += delta * 0.1;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={PARTICLE_COUNT}
          array={initialPositions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={PARTICLE_COUNT}
          array={initialColors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial 
        size={0.05} 
        vertexColors 
        transparent 
        opacity={0.8} 
        sizeAttenuation 
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};

export default ParticleSystem;
