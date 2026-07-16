// WebGL Renderer module
export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!this.gl) {
      throw new Error('WebGL not supported');
    }
    
    this.currentProgram = null;
    this.startTime = Date.now();
    this.frameCount = 0;
    this.animationId = null;
    
    this.init();
  }
  
  init() {
    const gl = this.gl;
    
    // Create buffer
    this.buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
    
    // Vertex shader source
    this.vertSrc = `#version 300 es
    in vec2 a_position;
    out vec2 v_uv;
    void main() {
      v_uv = a_position * 0.5 + 0.5;
      gl_Position = vec4(a_position, 0.0, 1.0);
    }`;
    
    // Handle resize
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }
  
  resize() {
    const dpr = Math.min(window.devicePixelRatio, 2);
    this.canvas.width = this.canvas.clientWidth * dpr;
    this.canvas.height = this.canvas.clientHeight * dpr;
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }
  
  compileShader(src, type) {
    const gl = this.gl;
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.error(gl.getShaderInfoLog(s));
      return null;
    }
    return s;
  }
  
  linkProgram(vs, fs) {
    const gl = this.gl;
    const p = gl.createProgram();
    gl.attachShader(p, vs);
    gl.attachShader(p, fs);
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(p));
      return null;
    }
    return p;
  }
  
  loadShader(shader) {
    const gl = this.gl;
    
    const vs = this.compileShader(this.vertSrc, gl.VERTEX_SHADER);
    const fs = this.compileShader(shader.fs, gl.FRAGMENT_SHADER);
    
    if (!vs || !fs) return false;
    
    this.currentProgram = this.linkProgram(vs, fs);
    if (!this.currentProgram) return false;
    
    gl.useProgram(this.currentProgram);
    
    const posLoc = gl.getAttribLocation(this.currentProgram, 'a_position');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
    
    this.startTime = Date.now();
    this.frameCount = 0;
    
    return true;
  }
  
  render() {
    if (!this.currentProgram) return;
    
    const gl = this.gl;
    const t = (Date.now() - this.startTime) * 0.001;
    
    gl.uniform1f(gl.getUniformLocation(this.currentProgram, 'u_time'), t);
    gl.uniform2f(gl.getUniformLocation(this.currentProgram, 'u_resolution'), this.canvas.width, this.canvas.height);
    gl.uniform2f(gl.getUniformLocation(this.currentProgram, 'u_mouse'), 0, 0);
    gl.uniform1i(gl.getUniformLocation(this.currentProgram, 'u_frame'), this.frameCount);
    
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    this.frameCount++;
    
    this.animationId = requestAnimationFrame(() => this.render());
  }
  
  start() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
    this.render();
  }
  
  stop() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }
  
  getStats() {
    return {
      frame: this.frameCount,
      time: ((Date.now() - this.startTime) * 0.001).toFixed(2)
    };
  }
}
