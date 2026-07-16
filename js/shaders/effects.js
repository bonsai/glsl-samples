// Effect shaders
import { commonLib } from './common.js';

export const glow = {
  name: 'Glow',
  desc: 'Glow effect with distance field',
  fs: commonLib + `
void main() {
  vec2 p = aspectCorrect(v_uv, u_resolution);
  float d = length(p) - 0.3;
  float glow = 0.02 / max(abs(d), 0.001);
  glow = pow(glow * 0.3, 1.5);
  vec3 col = glow * vec3(0.2, 0.5, 1.0);
  float core = 1.0 - smoothstep(0.0, 0.01, abs(d));
  col += core * vec3(1.0);
  gl_FragColor = vec4(col, 1.0);
}`
};

export const distortion = {
  name: 'Distortion',
  desc: 'UV distortion effect',
  fs: commonLib + `
void main() {
  vec2 p = aspectCorrect(v_uv, u_resolution);
  float t = u_time;
  vec2 q = p + 0.1 * sin(t + p.yx * 5.0);
  float d1 = length(q) - 0.3;
  float d2 = length(q - vec2(0.3 * sin(t), 0.2 * cos(t))) - 0.15;
  vec3 col = 0.02 / max(abs(d1), 0.001) * vec3(0.5, 0.2, 0.8)
           + 0.02 / max(abs(d2), 0.001) * vec3(0.2, 0.8, 0.5);
  gl_FragColor = vec4(col * 0.3, 1.0);
}`
};

export const kira = {
  name: 'Kira Kira',
  desc: 'Sparkle / twinkle shader',
  fs: commonLib + `
float random(vec2 st) {
  return fract(sin(dot(st, vec2(12.9898, 78.233))) * 43758.5453);
}
void main() {
  vec2 st = v_uv * 20.0;
  st.y += mod(floor(st.x), 2.0) * 0.5;
  vec2 i_st = floor(st);
  vec2 f_st = fract(st) - 0.5;
  float sparkle = random(i_st + floor(u_time * 2.0));
  sparkle = step(0.92, sparkle);
  float d = length(f_st);
  float shape = sparkle * (1.0 - smoothstep(0.0, 0.2, d));
  float cross = sparkle * (1.0 - smoothstep(0.0, 0.04, min(abs(f_st.x), abs(f_st.y)))) * (1.0 - smoothstep(0.15, 0.2, d));
  float glow = sparkle * 0.15 / max(d, 0.05);
  vec3 col = (shape + cross) * vec3(1.0, 0.95, 0.8) + glow * vec3(0.5, 0.7, 1.0);
  col *= 0.8 + 0.2 * sin(u_time * 3.0 + random(i_st) * 6.28);
  gl_FragColor = vec4(col, 1.0);
}`
};
