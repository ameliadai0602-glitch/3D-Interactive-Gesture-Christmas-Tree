
import { Theme, ThemeConfig } from './types';

export const THEMES: Record<Theme, ThemeConfig> = {
  [Theme.CLASSIC]: {
    primary: '#d4af37', // Gold
    secondary: '#b22222', // Firebrick Red
    accent: '#ffffff',
    background: '#0a0a0a',
    starColor: '#ffdf00',
    bloomIntensity: 1.5,
  },
  [Theme.ICE]: {
    primary: '#e0f7fa', // Cyan 50
    secondary: '#00bcd4', // Cyan 500
    accent: '#ffffff',
    background: '#001a2c',
    starColor: '#b2ebf2',
    bloomIntensity: 2.5,
  },
  [Theme.NEON]: {
    primary: '#ff00ff', // Magenta
    secondary: '#00ffff', // Cyan
    accent: '#ffffff',
    background: '#120012',
    starColor: '#ff00ff',
    bloomIntensity: 3.0,
  }
};

export const PARTICLE_COUNT = 4000;
export const CAMERA_DISTANCE = 8;
