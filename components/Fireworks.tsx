
import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Theme } from '../types';
import { THEMES } from '../constants';

const FIREWORK_PARTICLES = 1000;

const Fireworks: React.FC<{ theme: Theme }> = ({ theme }) => {
  const ref = useRef<THREE.Points>(null!);
  const themeConfig = THEMES[theme];

  const { positions, velocities, colors } = useMemo(() => {
    const pos = new Float32Array(FIREWORK_PARTICLES * 3);
    const vel = new Float32Array(FIREWORK_PARTICLES * 3);
    const col = new Float32Array(FIREWORK_PARTICLES * 3);
    
    const colorA = new THREE.Color(themeConfig.primary);
    const colorB = new THREE.Color(themeConfig.secondary);

    for (let i = 0; i < FIREWORK_PARTICLES; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = 0.1 + Math.random() * 0.4;

      pos[i * 3] = 0;
      pos[i * 3 + 1] = 0;
      pos[i * 3 + 2] = 0;

      vel[i * 3] = Math.sin(phi) * Math.cos(theta) * speed;
      vel[i * 3 + 1] = Math.sin(phi) * Math.sin(theta) * speed;
      vel[i * 3 + 2] = Math.cos(phi) * speed;

      const c = colorA.clone().lerp(colorB, Math.random());
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    return { positions: pos, velocities: vel, colors: col };
  }, [themeConfig]);

  useFrame((state, delta) => {
    const pos = ref.current.geometry.attributes.position.array as Float32Array;
    for (let i = 0; i < FIREWORK_PARTICLES; i++) {
      pos[i * 3] += velocities[i * 3];
      pos[i * 3 + 1] += velocities[i * 3 + 1];
      pos[i * 3 + 2] += velocities[i * 3 + 2];
      
      // Gravity
      velocities[i * 3 + 1] -= 0.01;
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
    // Fix: cast material to THREE.PointsMaterial to access opacity property
    (ref.current.material as THREE.PointsMaterial).opacity -= delta * 0.4;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={FIREWORK_PARTICLES} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-color" count={FIREWORK_PARTICLES} array={colors} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial 
        size={0.15} 
        vertexColors 
        transparent 
        opacity={1} 
        blending={THREE.AdditiveBlending} 
        depthWrite={false} 
      />
    </points>
  );
};

export default Fireworks;
