// Main application
import { Renderer } from './renderer.js';
import { allShaders, categories } from './shaders/index.js';

export class App {
  constructor() {
    this.canvas = document.getElementById('c');
    this.renderer = new Renderer(this.canvas);
    this.currentShader = null;
    
    this.init();
  }
  
  init() {
    this.createUI();
    this.bindEvents();
    
    // Load default shader
    this.loadShader('checker');
  }
  
  createUI() {
    const sidebar = document.getElementById('sidebar');
    sidebar.innerHTML = '<h2>GLSL Samples</h2>';
    
    categories.forEach(category => {
      const catDiv = document.createElement('div');
      catDiv.className = 'category';
      catDiv.textContent = category.name;
      sidebar.appendChild(catDiv);
      
      category.shaders.forEach(shaderName => {
        const btn = document.createElement('button');
        btn.dataset.shader = shaderName;
        btn.textContent = allShaders[shaderName].name;
        sidebar.appendChild(btn);
      });
    });
  }
  
  bindEvents() {
    document.querySelectorAll('#sidebar button').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#sidebar button').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.loadShader(btn.dataset.shader);
      });
    });
  }
  
  loadShader(name) {
    const shader = allShaders[name];
    if (!shader) return;
    
    if (this.renderer.loadShader(shader)) {
      this.currentShader = name;
      document.getElementById('info-title').textContent = shader.name;
      document.getElementById('info-desc').textContent = shader.desc;
      this.renderer.start();
    }
  }
  
  getStats() {
    return this.renderer.getStats();
  }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  window.app = new App();
});
