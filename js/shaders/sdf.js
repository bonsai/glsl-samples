// SDF (Signed Distance Function) shaders
import { commonLib } from './common.js';

export const sdfCircle = {
  name: 'SDF Circle',
  desc: 'Signed Distance Function - Circle',
  fs: commonLib + `
void main() {
  vec2 p = aspectCorrect(v_uv, u_resolution);
  float d = length(p) - 0.5;
  float edge = abs(d) - 0.01;
  float fill = 1.0 - smoothstep(-0.01, 0.01, d);
  float outline = 1.0 - smoothstep(0.0, 0.02, abs(d));
  vec3 col = fill * vec3(0.2, 0.5, 1.0) + outline * vec3(1.0);
  gl_FragColor = vec4(col, 1.0);
}`
};

export const sdfBox = {
  name: 'SDF Box',
  desc: 'Signed Distance Function - Rounded Box',
  fs: commonLib + `
float sdRoundedBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + vec2(r);
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
void main() {
  vec2 p = aspectCorrect(v_uv, u_resolution);
  float d = sdRoundedBox(p, vec2(0.4), 0.08);
  float fill = 1.0 - smoothstep(-0.01, 0.01, d);
  float outline = 1.0 - smoothstep(0.0, 0.02, abs(d));
  vec3 col = fill * vec3(0.1, 0.8, 0.4) + outline * vec3(1.0);
  gl_FragColor = vec4(col, 1.0);
}`
};

export const sdfBlend = {
  name: 'SDF Blend',
  desc: 'SDF Smooth Minimum (blend two shapes)',
  fs: commonLib + `
float sdCircle(vec2 p, float r) { return length(p) - r; }
float sdBox(vec2 p, vec2 b) {
  vec2 d = abs(p) - b;
  return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
}
float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}
void main() {
  vec2 p = aspectCorrect(v_uv, u_resolution);
  float t = u_time * 0.5;
  vec2 off1 = vec2(sin(t) * 0.3, 0.0);
  vec2 off2 = vec2(-sin(t) * 0.3, 0.0);
  float d = smin(sdCircle(p - off1, 0.25), sdCircle(p - off2, 0.25), 0.15);
  float fill = 1.0 - smoothstep(-0.01, 0.01, d);
  float outline = 1.0 - smoothstep(0.0, 0.02, abs(d));
  vec3 col = fill * vec3(0.8, 0.2, 0.6) + outline * vec3(1.0);
  gl_FragColor = vec4(col, 1.0);
}`
};
