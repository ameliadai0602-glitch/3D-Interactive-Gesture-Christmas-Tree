
import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Float } from '@react-three/drei';
import { ParticleMode, Theme } from '../types';
import { THEMES } from '../constants';

interface TreeDecorationProps {
  mode: ParticleMode;
  theme: Theme;
}

const TreeDecoration: React.FC<TreeDecorationProps> = ({ mode, theme }) => {
  const starRef = useRef<THREE.Mesh>(null!);
  const trunkRef = useRef<THREE.Mesh>(null!);
  const themeConfig = THEMES[theme];

  const visible = mode === ParticleMode.TREE;
  const opacity = visible ? 1 : 0;

  useFrame((state, delta) => {
    // Fix: cast material to THREE.MeshStandardMaterial to access opacity
    if (starRef.current) {
      const material = starRef.current.material as THREE.MeshStandardMaterial;
      starRef.current.rotation.y += delta * 2;
      material.opacity = THREE.MathUtils.lerp(material.opacity, opacity, 0.1);
    }
    if (trunkRef.current) {
      const material = trunkRef.current.material as THREE.MeshStandardMaterial;
      material.opacity = THREE.MathUtils.lerp(material.opacity, opacity, 0.1);
    }
  });

  // Create a 5-pointed star shape
  const starShape = React.useMemo(() => {
    const shape = new THREE.Shape();
    const outerRadius = 0.5;
    const innerRadius = 0.2;
    for (let i = 0; i < 10; i++) {
      const radius = i % 2 === 0 ? outerRadius : innerRadius;
      const angle = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
    return shape;
  }, []);

  const extrudeSettings = {
    steps: 1,
    depth: 0.2,
    bevelEnabled: true,
    bevelThickness: 0.1,
    bevelSize: 0.1,
    bevelOffset: 0,
    bevelSegments: 3,
  };

  return (
    <>
      <Float speed={2} rotationIntensity={1} floatIntensity={1}>
        <mesh ref={starRef} position={[0, 4.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <extrudeGeometry args={[starShape, extrudeSettings]} />
          <meshStandardMaterial 
            color={themeConfig.starColor} 
            emissive={themeConfig.starColor} 
            emissiveIntensity={4} 
            transparent 
            opacity={0}
          />
        </mesh>
      </Float>

      <mesh ref={trunkRef} position={[0, -2.5, 0]}>
        <cylinderGeometry args={[0.3, 0.4, 1, 16]} />
        <meshStandardMaterial 
          color="#3d2b1f" 
          roughness={1} 
          transparent 
          opacity={0} 
        />
      </mesh>
    </>
  );
};

export default TreeDecoration;
