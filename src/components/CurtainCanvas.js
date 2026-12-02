"use client";

import { useEffect, useRef } from "react";

const TRAIL_LENGTH = 28;

const VERTEX_SHADER = `
  attribute vec2 aPosition;
  varying vec2 vUv;

  void main() {
    vUv = aPosition * 0.5 + 0.5;
    vUv.y = 1.0 - vUv.y;
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;
  varying vec2 vUv;

  uniform sampler2D uBackdrop;
  uniform vec2 uResolution;
  uniform float uTime;
  uniform float uFluteCount;
  uniform vec2 uMouse;
  uniform float uEnergy;
  uniform vec4 uTrail[${TRAIL_LENGTH}];

  vec2 computeAmbientWave(vec2 uv, float t) {
    float w1 = sin(uv.x * 4.2 + t * 0.78 + cos(uv.y * 2.6 - t * 0.52));
    float w2 = cos(uv.x * 7.4 - t * 0.58 + uv.y * 3.5);
    float w3 = sin(uv.y * 4.8 + t * 0.66 + uv.x * 2.4);
    return vec2(w3 * 0.013 + w2 * 0.006, w1 * 0.048 + w2 * 0.022);
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 cursorWake = vec2(0.0);
    float wakeIntensity = 0.0;

    for (int i = 0; i < ${TRAIL_LENGTH}; i++) {
      float age = float(i) / float(${TRAIL_LENGTH});
      float weight = pow(1.0 - age, 1.65);
      vec2 nodePos = uTrail[i].xy;
      vec2 nodeVel = uTrail[i].zw;
      vec2 delta = uv - nodePos;
      delta.x *= aspect;
      float radius = mix(0.11, 0.24, age);
      float falloff = exp(-dot(delta, delta) / (2.0 * radius * radius));
      float speedMag = length(nodeVel);
      float streakPull = (nodeVel.y * 1.45 + abs(nodeVel.x) * 0.55) * falloff * weight;
      float sidePush = nodeVel.x * 0.85 * falloff * weight;
      cursorWake.x += sidePush;
      cursorWake.y += streakPull;
      wakeIntensity += falloff * weight * min(1.0, speedMag * 16.0);
    }

    vec2 ambientOffset = computeAmbientWave(uv, uTime);
    float columnFlex = sin(uv.y * 3.1 + uTime * 0.65) * 0.06 + cursorWake.x * 2.4;
    float fluteCoord = uv.x * uFluteCount + columnFlex;
    float fluteIndex = floor(fluteCoord);
    float localX = fract(fluteCoord);
    float centeredX = localX * 2.0 - 1.0;
    float lensCurve = centeredX * centeredX;
    float meniscusArch = 1.0 - sqrt(max(0.02, 1.0 - lensCurve * 0.86));
    float refractX = -centeredX * (0.52 / uFluteCount);
    float columnPhase = sin(fluteIndex * 1.18 + uTime * 0.88) * 0.0085;
    float refractY = meniscusArch * 0.046 + columnPhase;
    vec2 sampleUv = uv + vec2(refractX, refractY) + ambientOffset + cursorWake;

    float dispersion = centeredX * 0.0022;
    vec2 uvR = clamp(sampleUv + vec2(dispersion, 0.0), 0.002, 0.998);
    vec2 uvG = clamp(sampleUv, 0.002, 0.998);
    vec2 uvB = clamp(sampleUv - vec2(dispersion, 0.0), 0.002, 0.998);
    vec3 refractedColor = vec3(
      texture2D(uBackdrop, uvR).r,
      texture2D(uBackdrop, uvG).g,
      texture2D(uBackdrop, uvB).b
    );

    float ambientShimmer = 0.85 + 0.15 * sin(uv.x * 3.5 - uv.y * 2.2 + uTime * 0.85);
    refractedColor *= ambientShimmer;
    float leftSeam = 1.0 - smoothstep(0.0, 0.09, localX);
    float rightSeam = smoothstep(0.91, 1.0, localX);
    float seamShadow = max(leftSeam * 0.58, rightSeam * 0.48);
    refractedColor *= 1.0 - seamShadow;
    refractedColor *= 1.0 - 0.16 * lensCurve;

    float primaryRidge = exp(-pow((localX - 0.82) / 0.068, 2.0));
    float secondaryRim = exp(-pow((localX - 0.14) / 0.055, 2.0));
    float luma = dot(refractedColor, vec3(0.2126, 0.7152, 0.0722));
    vec2 mouseDelta = uv - uMouse;
    mouseDelta.x *= aspect;
    float cursorProx = exp(-dot(mouseDelta, mouseDelta) / (2.0 * 0.22 * 0.22));
    float specStrength = 0.065 + luma * 0.34 + cursorProx * (0.12 + uEnergy * 0.22) + wakeIntensity * 0.12;
    vec3 specularHighlight =
      vec3(0.76, 0.88, 1.0) * primaryRidge * specStrength +
      vec3(0.55, 0.74, 1.0) * secondaryRim * (specStrength * 0.42);
    float diagWave = sin((uv.x * 0.85 + uv.y * 0.55) * 6.2831 - uTime * 0.32);
    float diagSheen = smoothstep(0.35, 1.0, diagWave) * 0.045;
    vec3 cursorHalo = vec3(0.14, 0.45, 0.95) * cursorProx * (0.07 + uEnergy * 0.09);
    vec3 finalColor = refractedColor + specularHighlight + vec3(0.45, 0.72, 1.0) * diagSheen + cursorHalo;
    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error(
      "Curtain shader compilation failed:",
      gl.getShaderInfoLog(shader),
    );
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(gl) {
  const vertexShader = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  if (!vertexShader || !fragmentShader) return null;

  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  gl.deleteShader(vertexShader);
  gl.deleteShader(fragmentShader);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error(
      "Curtain shader linking failed:",
      gl.getProgramInfoLog(program),
    );
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

export default function CurtainCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: true,
      powerPreference: "high-performance",
    });
    if (!gl) {
      console.warn(
        "WebGL is unavailable; the hero background will be used instead.",
      );
      return undefined;
    }

    const program = createProgram(gl);
    if (!program) return undefined;
    gl.useProgram(program);

    const quadBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );
    const positionLocation = gl.getAttribLocation(program, "aPosition");
    gl.enableVertexAttribArray(positionLocation);
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

    const uniform = (name) => gl.getUniformLocation(program, name);
    const backdropLocation = uniform("uBackdrop");
    const resolutionLocation = uniform("uResolution");
    const timeLocation = uniform("uTime");
    const fluteCountLocation = uniform("uFluteCount");
    const mouseLocation = uniform("uMouse");
    const energyLocation = uniform("uEnergy");
    const trailLocation = uniform("uTrail[0]");

    const backdropCanvas = document.createElement("canvas");
    const backdropContext = backdropCanvas.getContext("2d");
    const backdropTexture = gl.createTexture();
    if (!backdropContext || !backdropTexture) return undefined;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, backdropTexture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.uniform1i(backdropLocation, 0);

    let width = 0;
    let height = 0;
    let frameId = 0;
    let lastTime = performance.now();
    const pointer = {
      x: 0.5,
      y: 0.5,
      smoothX: 0.5,
      smoothY: 0.5,
      prevX: 0.5,
      prevY: 0.5,
      energy: 0,
      initialized: false,
    };
    const trailData = new Float32Array(TRAIL_LENGTH * 4);
    for (let i = 0; i < TRAIL_LENGTH; i += 1) {
      trailData[i * 4] = 0.5;
      trailData[i * 4 + 1] = 0.5;
    }

    const buildBackdrop = (textureWidth, textureHeight) => {
      backdropCanvas.width = textureWidth;
      backdropCanvas.height = textureHeight;
      const ctx = backdropContext;
      ctx.fillStyle = "#03060f";
      ctx.fillRect(0, 0, textureWidth, textureHeight);

      const blueX = textureWidth * 0.76;
      const blueY = textureHeight * 0.16;
      const blueRadius = Math.max(textureWidth, textureHeight) * 0.78;
      const blueGlow = ctx.createRadialGradient(
        blueX,
        blueY,
        0,
        blueX,
        blueY,
        blueRadius,
      );
      blueGlow.addColorStop(0, "#0668f0");
      blueGlow.addColorStop(0.32, "#0445ad");
      blueGlow.addColorStop(0.65, "#021c52");
      blueGlow.addColorStop(1, "rgba(2, 28, 82, 0)");
      ctx.fillStyle = blueGlow;
      ctx.fillRect(0, 0, textureWidth, textureHeight);

      const violetX = textureWidth * 0.08;
      const violetY = textureHeight * 0.92;
      const violetRadius = Math.max(textureWidth, textureHeight) * 0.56;
      const violetGlow = ctx.createRadialGradient(
        violetX,
        violetY,
        0,
        violetX,
        violetY,
        violetRadius,
      );
      violetGlow.addColorStop(0, "#312b78");
      violetGlow.addColorStop(0.45, "#1a1745");
      violetGlow.addColorStop(1, "rgba(26, 23, 69, 0)");
      ctx.fillStyle = violetGlow;
      ctx.fillRect(0, 0, textureWidth, textureHeight);

      const grid = document.createElement("canvas");
      grid.width = textureWidth;
      grid.height = textureHeight;
      const gridContext = grid.getContext("2d");
      if (gridContext) {
        const cellSize = Math.max(
          36,
          Math.round(Math.min(textureWidth, textureHeight) * 0.055),
        );
        gridContext.strokeStyle = "rgba(74, 134, 232, 0.36)";
        gridContext.lineWidth = 1;
        gridContext.beginPath();
        for (let x = 0.5; x <= textureWidth; x += cellSize) {
          gridContext.moveTo(x, 0);
          gridContext.lineTo(x, textureHeight);
        }
        for (let y = 0.5; y <= textureHeight; y += cellSize) {
          gridContext.moveTo(0, y);
          gridContext.lineTo(textureWidth, y);
        }
        gridContext.stroke();

        const mask = document.createElement("canvas");
        mask.width = textureWidth;
        mask.height = textureHeight;
        const maskContext = mask.getContext("2d");
        if (maskContext) {
          const topLeftRadius = Math.max(textureWidth, textureHeight) * 0.36;
          const topLeft = maskContext.createRadialGradient(
            0,
            0,
            0,
            0,
            0,
            topLeftRadius,
          );
          topLeft.addColorStop(0, "rgba(255,255,255,1)");
          topLeft.addColorStop(0.55, "rgba(255,255,255,0.55)");
          topLeft.addColorStop(1, "rgba(255,255,255,0)");
          maskContext.fillStyle = topLeft;
          maskContext.fillRect(0, 0, textureWidth, textureHeight);

          const bottomRightRadius =
            Math.max(textureWidth, textureHeight) * 0.38;
          const bottomRight = maskContext.createRadialGradient(
            textureWidth,
            textureHeight,
            0,
            textureWidth,
            textureHeight,
            bottomRightRadius,
          );
          bottomRight.addColorStop(0, "rgba(255,255,255,1)");
          bottomRight.addColorStop(0.55, "rgba(255,255,255,0.55)");
          bottomRight.addColorStop(1, "rgba(255,255,255,0)");
          maskContext.fillStyle = bottomRight;
          maskContext.fillRect(0, 0, textureWidth, textureHeight);
          gridContext.globalCompositeOperation = "destination-in";
          gridContext.drawImage(mask, 0, 0);
          ctx.drawImage(grid, 0, 0);
        }
      }

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, backdropTexture);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        backdropCanvas,
      );
    };

    const resize = () => {
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      buildBackdrop(
        Math.max(1, Math.floor(width)),
        Math.max(1, Math.floor(height)),
      );
      gl.uniform2f(resolutionLocation, canvas.width, canvas.height);
      gl.uniform1f(
        fluteCountLocation,
        Math.max(10, Math.min(26, Math.round(width / 64))),
      );
    };

    const updatePointer = (clientX, clientY) => {
      const rect = canvas.getBoundingClientRect();
      const nx = Math.max(
        0,
        Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)),
      );
      const ny = Math.max(
        0,
        Math.min(1, (clientY - rect.top) / Math.max(1, rect.height)),
      );
      if (!pointer.initialized) {
        pointer.x = pointer.smoothX = pointer.prevX = nx;
        pointer.y = pointer.smoothY = pointer.prevY = ny;
        for (let i = 0; i < TRAIL_LENGTH; i += 1) {
          trailData[i * 4] = nx;
          trailData[i * 4 + 1] = ny;
        }
        pointer.initialized = true;
        return;
      }
      pointer.energy = Math.min(
        1,
        pointer.energy + Math.hypot(nx - pointer.x, ny - pointer.y) * 4.5,
      );
      pointer.x = nx;
      pointer.y = ny;
    };

    const onPointerMove = (event) =>
      updatePointer(event.clientX, event.clientY);
    const onTouch = (event) => {
      if (event.touches?.length)
        updatePointer(event.touches[0].clientX, event.touches[0].clientY);
    };

    const animate = (now) => {
      if (document.hidden) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001));
      lastTime = now;
      const followRate = 1 - Math.exp(-18 * dt);
      pointer.smoothX += (pointer.x - pointer.smoothX) * followRate;
      pointer.smoothY += (pointer.y - pointer.smoothY) * followRate;
      pointer.energy *= Math.exp(-2.8 * dt);

      const vx = Math.max(
        -0.08,
        Math.min(0.08, pointer.smoothX - pointer.prevX),
      );
      const vy = Math.max(
        -0.08,
        Math.min(0.08, pointer.smoothY - pointer.prevY),
      );
      pointer.prevX = pointer.smoothX;
      pointer.prevY = pointer.smoothY;
      trailData[0] = pointer.smoothX;
      trailData[1] = pointer.smoothY;
      trailData[2] = trailData[2] * Math.exp(-8 * dt) + vx * 0.65;
      trailData[3] = trailData[3] * Math.exp(-8 * dt) + vy * 0.65;

      const chainLerp = 1 - Math.exp(-24 * dt);
      const velocityDecay = Math.exp(-4.2 * dt);
      for (let i = 1; i < TRAIL_LENGTH; i += 1) {
        const previous = (i - 1) * 4;
        const current = i * 4;
        trailData[current] +=
          (trailData[previous] - trailData[current]) * chainLerp;
        trailData[current + 1] +=
          (trailData[previous + 1] - trailData[current + 1]) * chainLerp;
        trailData[current + 2] =
          (trailData[current + 2] +
            (trailData[previous + 2] - trailData[current + 2]) * chainLerp) *
          velocityDecay;
        trailData[current + 3] =
          (trailData[current + 3] +
            (trailData[previous + 3] - trailData[current + 3]) * chainLerp) *
          velocityDecay;
      }

      gl.uniform1f(timeLocation, now * 0.001);
      gl.uniform2f(mouseLocation, pointer.smoothX, pointer.smoothY);
      gl.uniform1f(energyLocation, pointer.energy);
      gl.uniform4fv(trailLocation, trailData);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      frameId = window.requestAnimationFrame(animate);
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        window.cancelAnimationFrame(frameId);
      } else {
        lastTime = performance.now();
        frameId = window.requestAnimationFrame(animate);
      }
    };

    resize();
    frameId = window.requestAnimationFrame(animate);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("touchmove", onTouch, { passive: true });
    window.addEventListener("touchstart", onTouch, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("touchmove", onTouch);
      window.removeEventListener("touchstart", onTouch);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      gl.deleteTexture(backdropTexture);
      gl.deleteBuffer(quadBuffer);
      gl.deleteProgram(program);
    };
  }, []);

  return (
    <canvas ref={canvasRef} className="curtain-canvas" aria-hidden="true" />
  );
}
