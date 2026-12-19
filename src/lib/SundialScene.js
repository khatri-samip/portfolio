import {
  BufferGeometry,
  Color,
  ColorManagement,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  LinearSRGBColorSpace,
  Mesh,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  Plane,
  Raycaster,
  Scene,
  ShaderMaterial,
  ShadowMaterial,
  ShapePath,
  SpotLight,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import glyphData from '../data/glyphs.json';
import { clamp01, paletteAt } from './palette';
import { degrees, sunAt } from './sun';

// The scene is flat and graphic: colours go to screen exactly as authored.
ColorManagement.enabled = false;

const CAP = glyphData.cap;
const DEPTH = 0.4;
const ROW_GAP = 0.2;
const LAMP_HEIGHT = 1.35;

const letterVertex = /* glsl */ `
  varying vec3 vWorld;
  varying vec3 vNormalW;
  varying float vRise;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    vRise = position.z;
    vNormalW = normalize(mat3(modelMatrix) * vec3(normal.xy, 0.0) + vec3(0.0, 0.0, normal.z));
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

const letterFragment = /* glsl */ `
  uniform vec3 uTop;
  uniform vec3 uSide;
  uniform vec3 uLampTop;
  uniform vec3 uSun;
  uniform vec3 uLamp;
  uniform float uNight;
  varying vec3 vWorld;
  varying vec3 vNormalW;
  varying float vRise;
  void main() {
    vec3 toLamp = uLamp - vWorld;
    float reach = uNight * (1.0 - smoothstep(0.2, 3.4, length(toLamp.xy)));
    vec3 light = normalize(mix(uSun, toLamp, uNight));
    vec3 top = mix(uTop, uLampTop, reach);
    float facing = smoothstep(-0.1, 0.9, dot(vNormalW, light));
    vec3 side = mix(uSide, top * 0.94, facing * 0.62) * mix(0.8, 1.0, vRise);
    gl_FragColor = vec4(mix(side, top, step(0.5, vNormalW.z)), 1.0);
  }
`;

const glowFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uLamp;
  uniform float uNight;
  varying vec2 vPos;
  void main() {
    float d = length(vPos - uLamp.xy);
    float a = exp(-d * d * 0.55);
    gl_FragColor = vec4(uColor, a * 0.85 * uNight);
  }
`;

function shapesFrom(commands) {
  const path = new ShapePath();
  for (const [op, ...n] of commands) {
    const p = n.map((v) => v / CAP);
    if (op === 'M') path.moveTo(p[0], p[1]);
    else if (op === 'L') path.lineTo(p[0], p[1]);
    else if (op === 'Q') path.quadraticCurveTo(p[0], p[1], p[2], p[3]);
  }
  return path.toShapes();
}

export class SundialScene {
  constructor(canvas, { narrow }) {
    this.narrow = narrow;
    this.renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.outputColorSpace = LinearSRGBColorSpace;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFShadowMap;
    // Shadows are redrawn only when a letter or the light has moved.
    this.renderer.shadowMap.autoUpdate = false;

    this.scene = new Scene();
    this.scene.background = new Color();
    this.camera = new PerspectiveCamera(26, 1, 1, 120);
    this.raycaster = new Raycaster();
    this.ground = new Plane(new Vector3(0, 0, 1), 0);

    this.pointer = new Vector2(0.35, 0.1);
    this.pointerActive = false;
    this.camOffset = new Vector2();
    this.hit = new Vector3(1.5, 0, 0);
    this.lamp = new Vector3(1.5, 0.2, LAMP_HEIGHT);
    this.sun = new Vector3(0, 0, 1);
    this.needsRender = true;

    this.uniforms = {
      uTop: { value: new Color() },
      uSide: { value: new Color() },
      uLampTop: { value: new Color('#ff6a3d') },
      uSun: { value: this.sun },
      uLamp: { value: this.lamp },
      uNight: { value: 0 },
      uColor: { value: new Color('#e08a2e') },
    };

    this.buildLetters();
    this.buildGround();

    // One light plays both parts: a distant sun by day, a hand lamp by night.
    this.light = new SpotLight('#ffffff', 1, 0, 0.24, 0, 0);
    this.light.castShadow = true;
    const size = 2048;
    this.light.shadow.mapSize.set(size, size);
    this.light.shadow.normalBias = 0.015;
    this.light.shadow.bias = -0.0004;
    this.scene.add(this.light, this.light.target);
  }

  buildLetters() {
    const rows = glyphData[this.narrow ? 'narrow' : 'wide'];
    const stretch = this.narrow ? 1.75 : 1;
    this.blockWidth = rows[0].width / CAP;
    this.blockHeight = stretch * 2 + ROW_GAP;
    this.letters = [];
    this.group = new Group();
    const material = new ShaderMaterial({ vertexShader: letterVertex, fragmentShader: letterFragment, uniforms: this.uniforms });
    material.shadowSide = DoubleSide;

    rows.forEach((row, r) => {
      const baseline = r === 0 ? ROW_GAP / 2 : -stretch - ROW_GAP / 2;
      row.glyphs.forEach((glyph) => {
        const geometry = new ExtrudeGeometry(shapesFrom(glyph.cmds), { depth: 1, bevelEnabled: false, curveSegments: 8 });
        const mesh = new Mesh(geometry, material);
        mesh.castShadow = true;
        mesh.position.set(glyph.x / CAP - this.blockWidth / 2, baseline, 0);
        mesh.scale.set(1, stretch, 0.001);
        geometry.computeBoundingBox();
        const { min, max } = geometry.boundingBox;
        this.letters.push({
          mesh,
          rise: 0, // driven by the intro timeline
          lift: 0, // driven by the pointer
          cx: mesh.position.x + (min.x + max.x) / 2,
          cy: baseline + stretch / 2,
        });
        this.group.add(mesh);
      });
    });
    this.scene.add(this.group);
  }

  buildGround() {
    const plane = new PlaneGeometry(60, 40);
    this.glow = new Mesh(
      plane,
      new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: this.uniforms,
        vertexShader: 'varying vec2 vPos; void main(){ vPos = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: glowFragment,
      }),
    );
    this.glow.position.z = -0.004;
    this.glow.renderOrder = 1;
    this.shadowPlane = new Mesh(plane, new ShadowMaterial({ transparent: true, depthWrite: false }));
    this.shadowPlane.receiveShadow = true;
    this.shadowPlane.renderOrder = 2;
    this.scene.add(this.glow, this.shadowPlane);
  }

  /** Move the sun. Returns the palette so the page around the canvas can match. */
  setMinutes(minutes) {
    const { altitude, azimuth } = sunAt(minutes);
    const alt = degrees(altitude);
    // Shadows stretch to infinity at the horizon, so hold the light a little above it.
    const held = Math.max(altitude, 0.16);
    this.sun.set(Math.sin(azimuth) * Math.cos(held), Math.cos(azimuth) * Math.cos(held), Math.sin(held));

    const palette = paletteAt(alt);
    this.scene.background.setRGB(...palette.ground);
    this.uniforms.uTop.value.setRGB(...palette.letter);
    this.uniforms.uSide.value.setRGB(...palette.side);
    this.shadowPlane.material.color.setRGB(...palette.shadow);

    this.night = clamp01((-2.5 - alt) / 4);
    this.uniforms.uNight.value = this.night;
    const day = clamp01((alt + 1.5) / 5);
    this.shadowPlane.material.opacity = Math.max(day * 0.86, this.night * 0.8);
    this.placeLight();
    this.shadowsStale = true;
    this.needsRender = true;
    return { palette, alt, shadow: [-this.sun.x / this.sun.z, this.sun.y / this.sun.z] };
  }

  placeLight() {
    const { light } = this;
    const cam = light.shadow.camera;
    if (this.night > 0) {
      light.position.copy(this.lamp);
      light.target.position.set(this.lamp.x, this.lamp.y, 0);
      light.angle = 1.36;
      cam.near = 0.2;
      cam.far = 14;
    } else {
      light.position.copy(this.sun).multiplyScalar(40);
      light.target.position.set(0, 0, 0);
      light.angle = this.narrow ? 0.11 : 0.15;
      cam.near = 22;
      cam.far = 60;
    }
    cam.updateProjectionMatrix();
  }

  /** Pointer in normalised device coordinates, or null when it leaves. */
  setPointer(x, y) {
    this.pointerActive = x !== null;
    if (this.pointerActive) this.pointer.set(x, y);
    this.needsRender = true;
  }

  /** `floor` is how far down the canvas the free space reaches, in pixels. */
  resize(width, height, floor) {
    const ceiling = Math.min(100, height * 0.14);
    const free = Math.max(80, floor - ceiling);
    const aspect = width / height;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, this.narrow ? 2 : 1.5));
    this.renderer.setSize(width, height, false);
    this.camera.aspect = aspect;
    const tan = Math.tan((this.camera.fov * Math.PI) / 360);
    const forWidth = this.blockWidth / (this.narrow ? 0.84 : 0.76) / (2 * tan * aspect);
    const forHeight = this.blockHeight / Math.min(this.narrow ? 0.38 : 0.4, (0.74 * free) / height) / (2 * tan);
    this.distance = Math.max(forWidth, forHeight) + DEPTH;
    // Centre the block in that free space.
    this.lookY = -2 * this.distance * tan * (0.5 - (ceiling + free / 2) / height);
    this.camera.updateProjectionMatrix();
    this.needsRender = true;
  }

  /** Called every frame by the GSAP ticker; draws only when something changed. */
  tick(still, deltaMs = 16.7) {
    // Same glide at 60, 120 or 144 Hz.
    const ease = still ? 1 : 1 - Math.exp(-Math.min(deltaMs, 50) / 210);
    const tx = this.pointerActive && !still ? this.pointer.x : 0;
    const ty = this.pointerActive && !still ? this.pointer.y : 0;
    let moving = false;
    const approach = (from, to) => {
      const next = from + (to - from) * ease;
      if (Math.abs(to - next) > 0.0006) moving = true;
      return next;
    };
    this.camOffset.set(approach(this.camOffset.x, tx), approach(this.camOffset.y, ty));
    this.camera.position.set(this.camOffset.x * 0.9, this.lookY - this.distance * 0.2 + this.camOffset.y * 0.5, this.distance);
    this.camera.lookAt(0, this.lookY, 0);
    this.camera.updateMatrixWorld();

    this.raycaster.setFromCamera(this.pointer, this.camera);
    this.raycaster.ray.intersectPlane(this.ground, this.hit);
    // The lamp stays over the name, so its light never washes out the text below.
    const reachX = this.blockWidth / 2 + 0.3;
    const reachY = this.blockHeight / 2 + 0.1;
    this.lamp.x = approach(this.lamp.x, Math.max(-reachX, Math.min(reachX, this.hit.x)));
    this.lamp.y = approach(this.lamp.y, Math.max(-reachY, Math.min(reachY, this.hit.y)));

    for (const l of this.letters) {
      const d = Math.hypot(l.cx - this.hit.x, l.cy - this.hit.y);
      const target = this.pointerActive && !still && !this.narrow ? Math.max(0, 1 - d / 1.7) ** 2 : 0;
      l.lift = approach(l.lift, target);
      const z = Math.max(0.001, l.rise * DEPTH * (1 + l.lift * 0.9));
      if (Math.abs(l.mesh.scale.z - z) > 0.0005) {
        l.mesh.scale.z = z;
        this.shadowsStale = true;
        moving = true;
      }
    }

    if (!moving && !this.needsRender) return;
    if (this.night > 0) {
      this.placeLight();
      this.shadowsStale = true;
    }
    if (this.shadowsStale) this.renderer.shadowMap.needsUpdate = true;
    this.shadowsStale = false;
    this.needsRender = false;
    this.renderer.render(this.scene, this.camera);
  }

  destroy() {
    this.scene.traverse((o) => {
      if (o.geometry instanceof BufferGeometry) o.geometry.dispose();
      o.material?.dispose?.();
    });
    this.light.dispose();
    this.renderer.dispose();
  }
}
