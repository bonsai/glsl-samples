// Pattern shaders
import { commonLib } from './common.js';

export const checker = {
  name: 'Checker',
  desc: 'Checkered pattern using floor()',
  fs: commonLib + `
void main() {
  vec2 st = v_uv * 8.0;
  float checker = mod(floor(st.x) + floor(st.y), 2.0);
  gl_FragColor = vec4(vec3(checker), 1.0);
}`
};

export const circles = {
  name: 'Circles',
  desc: 'Concentric circles with distance falloff',
  fs: commonLib + `
void main() {
  vec2 p = aspectCorrect(v_uv, u_resolution);
  float d = length(p);
  float circle = 0.02 / abs(d - 0.5);
  float circle2 = 0.01 / abs(d - 0.3);
  vec3 col = vec3(circle) * vec3(0.3, 0.6, 1.0) + vec3(circle2) * vec3(1.0, 0.4, 0.2);
  gl_FragColor = vec4(col, 1.0);
}`
};

export const grid = {
  name: 'Grid',
  desc: 'Animated grid lines',
  fs: commonLib + `
void main() {
  vec2 p = aspectCorrect(v_uv, u_resolution);
  vec2 grid = abs(fract(p * 4.0) - 0.5);
  float line = min(grid.x, grid.y);
  float mask = 1.0 - smoothstep(0.0, 0.03, line);
  vec3 col = mask * vec3(0.2, 0.8, 0.4);
  gl_FragColor = vec4(col * 0.8, 1.0);
}`
};

export const diamond = {
  name: 'Diamond Tiles',
  desc: 'Diamond tile pattern',
  fs: commonLib + `
void main() {
  vec2 st = v_uv * 10.0;
  st.y += mod(floor(st.x), 2.0) * 0.5;
  vec2 f = fract(st) - 0.5;
  float d = abs(f.x) + abs(f.y);
  float diamond = 1.0 - smoothstep(0.3, 0.35, d);
  float border = smoothstep(0.28, 0.3, d) * (1.0 - smoothstep(0.35, 0.37, d));
  vec3 col = diamond * vec3(0.9, 0.3, 0.5) + border * vec3(1.0);
  gl_FragColor = vec4(col, 1.0);
}`
};
