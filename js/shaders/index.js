// Shader index - exports all shaders
import { checker, circles, grid, diamond } from './patterns.js';
import { valueNoise, gradientNoise, fbm, voronoi } from './noise.js';
import { sdfCircle, sdfBox, sdfBlend } from './sdf.js';
import { basicRT, pathTracing, glass } from './raytracing.js';
import { glow, distortion, kira } from './effects.js';

export const allShaders = {
  // Patterns
  checker,
  circles,
  grid,
  diamond,
  
  // Noise
  valueNoise,
  gradientNoise,
  fbm,
  voronoi,
  
  // SDF
  sdfCircle,
  sdfBox,
  sdfBlend,
  
  // Ray Tracing
  basicRT,
  pathTracing,
  glass,
  
  // Effects
  glow,
  distortion,
  kira
};

export const categories = [
  { name: 'Pattern', shaders: ['checker', 'circles', 'grid', 'diamond'] },
  { name: 'Noise', shaders: ['valueNoise', 'gradientNoise', 'fbm', 'voronoi'] },
  { name: 'SDF', shaders: ['sdfCircle', 'sdfBox', 'sdfBlend'] },
  { name: 'Ray Tracing', shaders: ['basicRT', 'pathTracing', 'glass'] },
  { name: 'Effect', shaders: ['glow', 'distortion', 'kira'] }
];
