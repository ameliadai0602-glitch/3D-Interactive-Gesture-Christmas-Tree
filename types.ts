
export enum ParticleMode {
  TREE = 'TREE',
  NEBULA = 'NEBULA',
  PHOTO = 'PHOTO'
}

export enum Theme {
  CLASSIC = 'CLASSIC',
  ICE = 'ICE',
  NEON = 'NEON'
}

export enum Gesture {
  IDLE = 'IDLE',
  FIST = 'FIST',
  PALM = 'PALM',
  PINCH = 'PINCH',
  VICTORY = 'VICTORY',
  THUMB_UP = 'THUMB_UP'
}

export interface PhotoData {
  url: string;
  aspect: number;
}

export interface ThemeConfig {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  starColor: string;
  bloomIntensity: number;
}
