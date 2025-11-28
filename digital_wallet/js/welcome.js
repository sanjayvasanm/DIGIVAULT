/**
 * DIGIVAULT - Welcome Screen Module
 * WebGL2 Plasma shader animation with fallback
 */

export class WelcomeScreen {
  constructor(onComplete) {
    this.onComplete = onComplete;
    this.isAnimating = false;
    this.animationId = null;
  }

  show() {
    const welcomeDiv = document.createElement('div');
    welcomeDiv.id = 'welcomeScreen';
    welcomeDiv.className = 'welcome-screen active';
    welcomeDiv.innerHTML = `
      <canvas id="lightRaysCanvas" class="light-rays-canvas"></canvas>
      <div class="welcome-content">
        <div class="welcome-logo-pulse">
          <svg class="welcome-logo-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <rect x="3" y="7" width="18" height="13" rx="2" stroke-width="2"/>
            <path d="M3 11h18" stroke-width="2"/>
            <circle cx="7" cy="15" r="1" fill="currentColor"/>
          </svg>
        </div>
        <h1 class="welcome-title">Welcome to DIGIVAULT</h1>
        <p class="welcome-subtitle">Your secure digital wallet for managing finances</p>
        <div class="welcome-features">
          <div class="welcome-feature">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            </svg>
            <span>Secure</span>
          </div>
          <div class="welcome-feature">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
            </svg>
            <span>Fast</span>
          </div>
          <div class="welcome-feature">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/><path d="M9 10h.01M15 10h.01M9.5 15a3.5 3.5 0 005 0"/>
            </svg>
            <span>Easy</span>
          </div>
        </div>
        <button class="welcome-btn" id="getStartedBtn">
          <span>Get Started</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M5 12h14M12 5l7 7-7 7"/>
          </svg>
        </button>
      </div>
    `;
    
    document.body.appendChild(welcomeDiv);
    this.initLightRays();
    
    document.getElementById('getStartedBtn').addEventListener('click', () => {
      if (!this.isAnimating) {
        this.isAnimating = true;
        this.hide();
      }
    });
  }

  initLightRays() {
    const canvas = document.getElementById('lightRaysCanvas');
    if (!canvas) return;

    const gl = canvas.getContext('webgl2');
    if (!gl) {
      this.initSimpleFallback(canvas);
      return;
    }

    const program = this.createPlasmaProgram(gl);
    if (!program) {
      this.initSimpleFallback(canvas);
      return;
    }

    const { buffer } = this.setupGeometry(gl, program);
    const uniforms = this.setupUniforms(gl, program);
    
    const resize = () => this.resizeCanvas(canvas, gl, uniforms.iResolutionLoc);
    resize();
    window.addEventListener('resize', resize);

    this.startPlasmaAnimation(gl, uniforms.iTimeLoc);

    this.cleanup = () => {
      window.removeEventListener('resize', resize);
      if (program) gl.deleteProgram(program);
      if (buffer) gl.deleteBuffer(buffer);
    };
  }

  createPlasmaProgram(gl) {
    const vertexShaderSource = `#version 300 es
      in vec2 position;
      void main() {
        gl_Position = vec4(position, 0.0, 1.0);
      }
    `;

    const fragmentShaderSource = `#version 300 es
      precision mediump float;
      uniform vec2 iResolution;
      uniform float iTime;
      out vec4 fragColor;

      void mainImage(out vec4 o, vec2 C) {
        vec2 center = iResolution.xy * 0.5;
        float i, d, z, T = iTime * 0.4;
        vec3 O, p, S;

        for (vec2 r = iResolution.xy, Q; ++i < 30.; O += o.w/d*o.xyz) {
          p = z*normalize(vec3(C-.5*r,r.y)); 
          p.z -= 4.; 
          S = p;
          d = p.y-T;
          
          p.x += .4*(1.+p.y)*sin(d + p.x*0.1)*cos(.34*d + p.x*0.05); 
          Q = p.xz *= mat2(cos(p.y+vec4(0,11,33,0)-T)); 
          z+= d = abs(sqrt(length(Q*Q)) - .25*(5.+S.y))/3.+8e-4; 
          o = 1.+sin(S.y+p.z*.5+S.z-length(S-p)+vec4(2,1,0,8));
        }
        
        o.xyz = tanh(O/1e4);
      }

      void main() {
        vec4 o = vec4(0.0);
        mainImage(o, gl_FragCoord.xy);
        vec3 rgb = clamp(o.rgb, 0.0, 1.0);
        float alpha = length(rgb) * 0.8;
        fragColor = vec4(rgb, alpha);
      }
    `;

    const vertexShader = this.compileShader(gl, vertexShaderSource, gl.VERTEX_SHADER);
    const fragmentShader = this.compileShader(gl, fragmentShaderSource, gl.FRAGMENT_SHADER);
    
    if (!vertexShader || !fragmentShader) return null;

    const program = gl.createProgram();
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);

    gl.deleteShader(vertexShader);
    gl.deleteShader(fragmentShader);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error('Program link error:', gl.getProgramInfoLog(program));
      gl.deleteProgram(program);
      return null;
    }

    return program;
  }

  compileShader(gl, source, type) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error('Shader compile error:', gl.getShaderInfoLog(shader));
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  setupGeometry(gl, program) {
    const positions = new Float32Array([-1, -1, 3, -1, -1, 3]);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);

    const positionLoc = gl.getAttribLocation(program, 'position');
    gl.enableVertexAttribArray(positionLoc);
    gl.vertexAttribPointer(positionLoc, 2, gl.FLOAT, false, 0, 0);

    return { buffer, positionLoc };
  }

  setupUniforms(gl, program) {
    const iTimeLoc = gl.getUniformLocation(program, 'iTime');
    const iResolutionLoc = gl.getUniformLocation(program, 'iResolution');
    gl.useProgram(program);
    return { iTimeLoc, iResolutionLoc };
  }

  resizeCanvas(canvas, gl, iResolutionLoc) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(iResolutionLoc, canvas.width, canvas.height);
  }

  startPlasmaAnimation(gl, iTimeLoc) {
    const startTime = performance.now();
    const animate = (currentTime) => {
      const time = (currentTime - startTime) * 0.001;
      gl.uniform1f(iTimeLoc, time);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      
      if (!this.isAnimating) {
        this.animationId = requestAnimationFrame(animate);
      }
    };
    this.animationId = requestAnimationFrame(animate);
  }

  initSimpleFallback(canvas) {
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    let time = 0;
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      time += 0.02;

      const radius = 100 + Math.sin(time) * 20;
      const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius * 2);
      gradient.addColorStop(0, 'rgba(120, 89, 100, 0.3)');
      gradient.addColorStop(0.5, 'rgba(93, 53, 67, 0.15)');
      gradient.addColorStop(1, 'rgba(93, 53, 67, 0)');
      
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius * 2, 0, Math.PI * 2);
      ctx.fill();

      if (!this.isAnimating) {
        this.animationId = requestAnimationFrame(animate);
      }
    };

    animate();
  }

  hide() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
    
    if (this.cleanup) {
      this.cleanup();
    }
    
    const screen = document.getElementById('welcomeScreen');
    if (screen) {
      screen.classList.add('fade-out');
      setTimeout(() => {
        screen.remove();
        this.onComplete();
      }, 1000);
    }
  }
}
