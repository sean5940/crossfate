/** 한 장을 여러 번 겹쳐 그려(가장자리 다듬기와 그늘) 그림으로 뽑는다. 브라우저 안에서 돈다. */
import * as THREE from "three";

import { bellGeometry, strikerGeometry } from "./geometry.mjs";
import { paintPattern } from "./pattern.mjs";
import { DEPTH_FRAG, DEPTH_VERT, FRAG, VERT } from "./shader.mjs";

const QUAD_VERT = "varying vec2 v; void main(){ v = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }";

export function createStudio({ patternScale = 1500 } = {}) {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, preserveDrawingBuffer: true, premultipliedAlpha: true });
  renderer.setPixelRatio(1);
  renderer.autoClear = false;
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  document.body.append(renderer.domElement);
  const pattern = paintPattern(patternScale);
  const tex = (canvas, smooth) => {
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.NoColorSpace;
    t.generateMipmaps = smooth;
    t.minFilter = smooth ? THREE.LinearMipmapLinearFilter : THREE.NearestFilter;
    t.magFilter = smooth ? THREE.LinearFilter : THREE.NearestFilter;
    t.anisotropy = smooth ? 16 : 1;
    return t;
  };
  const uniforms = {
    uMask: { value: tex(pattern.mask, true) }, uId: { value: tex(pattern.id, false) }, uShadow: { value: null },
    uLight: { value: new THREE.Matrix4() }, uLightDir: { value: new THREE.Vector3() }, uTexel: { value: new THREE.Vector2(1 / pattern.mask.width, 1 / pattern.mask.height) },
    uSteps: { value: 33 }, uOut: { value: 0 }, uPhase: { value: 0.0 }, uTilt: { value: new THREE.Vector2() }, uJitter: { value: new THREE.Vector2() },
  };
  const material = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms, side: THREE.DoubleSide });
  const depthMaterial = new THREE.ShaderMaterial({ vertexShader: DEPTH_VERT, fragmentShader: DEPTH_FRAG, side: THREE.DoubleSide });
  const bell = new THREE.Mesh(bellGeometry(), material);
  const striker = new THREE.Mesh(strikerGeometry(0.42), material);
  const scene = new THREE.Scene();
  scene.add(bell, striker);

  const shadowSize = 2048;
  const shadow = new THREE.WebGLRenderTarget(shadowSize, shadowSize, { depthTexture: new THREE.DepthTexture(shadowSize, shadowSize, THREE.FloatType) });
  const lightCam = new THREE.OrthographicCamera(-2.1, 2.1, 2.1, -2.1, 0.5, 12);
  const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const copy = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    vertexShader: QUAD_VERT, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
    uniforms: { t: { value: null }, k: { value: 1 } }, fragmentShader: "varying vec2 v; uniform sampler2D t; uniform float k; void main(){ gl_FragColor = texture2D(t, v) * k; }",
  }));
  const tone = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    vertexShader: QUAD_VERT, depthTest: false, blending: THREE.NoBlending, uniforms: { t: { value: null }, raw: { value: 0 } },
    fragmentShader: `varying vec2 v; uniform sampler2D t; uniform float raw;
      vec3 aces(vec3 x){ return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14), 0.0, 1.0); }
      void main(){ vec4 c = texture2D(t, v); if (raw > 0.5) { gl_FragColor = c; return; }
        vec3 l = c.rgb / max(c.a, 1e-4); l = aces(l * 1.05); vec3 s = mix(12.92*l, 1.055*pow(l, vec3(1.0/2.4))-0.055, step(0.0031308, l));
        gl_FragColor = vec4(s * c.a, c.a); }`,
  }));
  const copyScene = new THREE.Scene().add(copy), toneScene = new THREE.Scene().add(tone);

  /** 준난수. 같은 그림이 다시 나오게 고정된 수열을 쓴다. */
  const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };

  function render({ width, height, fov = 20, eye = [0, 1.75, 12], target = [0, 1.62, 0], steps = 33, show = "bell", passes = 64, out = 0, phase = 0, tilt = [0, 0], shift = [0, 0] }) {
    renderer.setSize(width, height, false);
    const cam = new THREE.PerspectiveCamera(fov, width / height, 0.5, 40);
    cam.position.set(...eye);
    cam.lookAt(...target);
    cam.updateMatrixWorld();
    if (shift[0] || shift[1]) cam.setViewOffset(width, height, shift[0] * width, shift[1] * height, width, height);
    const type = THREE.FloatType;
    const one = new THREE.WebGLRenderTarget(width, height, { type, depthBuffer: true });
    const sum = new THREE.WebGLRenderTarget(width, height, { type, depthBuffer: false });
    uniforms.uSteps.value = steps;
    uniforms.uOut.value = out;
    uniforms.uPhase.value = phase;
    uniforms.uTilt.value.set(...tilt);
    renderer.setClearColor(0, 0);
    renderer.setRenderTarget(sum);
    renderer.clear();
    const n = out ? 1 : passes;
    for (let i = 0; i < n; i += 1) {
      const u = halton(i + 1, 2), w = halton(i + 1, 3), ph = w * Math.PI * 2;
      const y = Math.sqrt(1 - u) * 0.96 + 0.02, r = Math.sqrt(1 - y * y);
      // 빛은 위쪽 반구에서 오되 보는 쪽으로 조금 기운다.
      const d = new THREE.Vector3(Math.cos(ph) * r, y * 0.85, Math.sin(ph) * r + 0.45).normalize();
      lightCam.position.copy(d).multiplyScalar(6).add(new THREE.Vector3(0, 1.7, 0));
      lightCam.up.set(0, 1, 0);
      if (Math.abs(d.y) > 0.98) lightCam.up.set(0, 0, 1);
      lightCam.lookAt(0, 1.7, 0);
      lightCam.updateMatrixWorld();
      bell.visible = true;
      striker.visible = show !== "bell";
      scene.overrideMaterial = depthMaterial;
      renderer.setRenderTarget(shadow);
      renderer.clear();
      renderer.render(scene, lightCam);
      scene.overrideMaterial = null;
      uniforms.uShadow.value = shadow.depthTexture;
      uniforms.uLight.value.multiplyMatrices(lightCam.projectionMatrix, lightCam.matrixWorldInverse);
      uniforms.uLightDir.value.copy(d);
      uniforms.uJitter.value.set(out ? 0 : ((halton(i + 1, 5) - 0.5) * 2) / width, out ? 0 : ((halton(i + 1, 7) - 0.5) * 2) / height);
      bell.visible = show !== "striker";
      renderer.setRenderTarget(one);
      renderer.clear();
      renderer.render(scene, cam);
      renderer.setRenderTarget(sum);
      copy.material.uniforms.t.value = one.texture;
      copy.material.uniforms.k.value = 1 / n;
      renderer.render(copyScene, ortho);
    }
    renderer.setRenderTarget(null);
    renderer.clear();
    tone.material.uniforms.t.value = sum.texture;
    tone.material.uniforms.raw.value = out ? 1 : 0;
    renderer.render(toneScene, ortho);
    one.dispose();
    sum.dispose();
    return renderer.domElement;
  }
  /** 화면에 그린 것을 파일 바이트(base64)로 준다. bg 를 주면 그 색 위에 얹는다. */
  function encode(canvas, type, quality, bg, paint) {
    const c = document.createElement("canvas");
    c.width = canvas.width;
    c.height = canvas.height;
    const g = c.getContext("2d");
    if (bg) { g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); }
    if (paint) paint(g, c);
    g.drawImage(canvas, 0, 0);
    return c.toDataURL(type, quality).split(",")[1];
  }
  return { render, encode, pattern, renderer };
}
