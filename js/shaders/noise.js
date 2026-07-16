// Noise shaders
import { commonLib } from './common.js';

export const valueNoise = {
  name: 'Value Noise',
  desc: 'Value noise with smooth interpolation',
  fs: commonLib + `
float valueNoise(vec2 st) {
  vec2 i = floor(st);
  vec2 f = fract(st);
  float a = random(i);
  float b = random(i + vec2(1.0, 0.0));
  float c = random(i + vec2(0.0, 1.0));
  float d = random(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
}
void main() {
  vec2 st = v_uv * 8.0;
  float n = valueNoise(st);
  gl_FragColor = vec4(vec3(n), 1.0);
}`
};

export const gradientNoise = {
  name: 'Gradient Noise',
  desc: 'Perlin-style gradient noise',
  fs: commonLib + `
vec2 random2(vec2 st) {
  st = vec2(dot(st, vec2(127.1, 311.7)), dot(st, vec2(269.5, 183.3)));
  return -1.0 + 2.0 * fract(sin(st) * 43758.5453123);
}
float gradientNoise(vec2 st) {
  vec2 i = floor(st);
  vec2 f = fract(st);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(dot(random2(i + vec2(0,0)), f - vec2(0,0)),
                 dot(random2(i + vec2(1,0)), f - vec2(1,0)), u.x),
             mix(dot(random2(i + vec2(0,1)), f - vec2(0,1)),
                 dot(random2(i + vec2(1,1)), f - vec2(1,1)), u.x), u.y) * 0.5 + 0.5;
}
void main() {
  vec2 st = v_uv * 6.0;
  float n = gradientNoise(st);
  gl_FragColor = vec4(vec3(n), 1.0);
}`
};

export const fbm = {
  name: 'FBM (Fractal)',
  desc: 'Fractal Brownian Motion (layered noise)',
  fs: commonLib + `
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x),
             mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  mat2 rot = mat2(cos(0.5), sin(0.5), -sin(0.5), cos(0.5));
  for (int i = 0; i < 6; i++) {
    v += a * noise(p);
    p = rot * p * 2.0;
    a *= 0.5;
  }
  return v;
}
void main() {
  vec2 st = v_uv * 4.0;
  st += u_time * 0.1;
  float n = fbm(st);
  vec3 col = mix(vec3(0.1, 0.2, 0.5), vec3(0.8, 0.3, 0.1), n);
  gl_FragColor = vec4(col, 1.0);
}`
};

export const voronoi = {
  name: 'Voronoi',
  desc: 'Voronoi (Worley) noise cells',
  fs: commonLib + `
vec2 random2(vec2 p) {
  return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453);
}
void main() {
  vec2 st = v_uv * 6.0;
  vec2 i_st = floor(st);
  vec2 f_st = fract(st);
  float min_dist = 10.0;
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 neighbor = vec2(float(x), float(y));
      vec2 point = random2(i_st + neighbor);
      point = 0.5 + 0.5 * sin(u_time + 6.2831 * point);
      float d = length(neighbor + point - f_st);
      min_dist = min(min_dist, d);
    }
  }
  vec3 col = vec3(min_dist) * vec3(0.3, 0.7, 1.0);
  gl_FragColor = vec4(col, 1.0);
}`
};
