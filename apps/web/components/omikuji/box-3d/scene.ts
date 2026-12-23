/**
 * 산통 3D 장면이다 (ADR-0069 2.1·2.2·6절, ADR-0078 2.8).
 *
 * three·GLTFLoader·meshopt 해독기를 정적으로 부르는 유일한 파일이다. 1.5MB 인 Rapier 는 통을 먼저 그린 뒤 `startRapier` 가 따로 받는다.
 * 이 모듈은 `load.ts` 의 `import("./scene")` 한 곳에서만 불러 별도 청크로 떨어진다.
 *
 * 구성: 투명 배경 렌더러(그림자 없음, 해상도 비율 1~1.5), 반구광 하나와 방향광 둘, GLB 산통과 산가지 24개.
 * 산가지의 움직임은 `santong-physics.ts` 가 계산하고 이 파일은 그 자리를 그리기만 한다.
 * 장면과 난수는 번호·등급을 정하지 않는다. 번호는 `playFlip` 이 받은 서버 응답 값만 쓴다.
 */

import {
  CanvasTexture,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  SRGBColorSpace,
  Scene,
  WebGLRenderer,
  type BufferGeometry,
  type Material,
} from "three";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

import { SANTONG_SCENE, stickGlyphText } from "../santong-scene";
import { SCENE_CONTEXT_ATTRIBUTES, takeWebGL2Canvas } from "../webgl-support";
import { STICK_COUNT } from "./proto-constants";
import { RENDER_LIMITS } from "../render-variant";
import {
  STICK_HALF,
  advanceSantongSim,
  createSantongSim,
  santongStickPoses,
  setSantongShake,
  startSantongFlip,
  type RapierModule,
  type StickPose,
} from "./santong-physics";

/** 막대가 상자 입구를 나오는 시각과 번호가 보이는 시각이다. 둘 다 `performance.now()` 기준 밀리초다. */
export interface BoxFlipTimeline {
  exitAt: number;
  openAt: number;
}

export interface BoxSceneOptions {
  glbUrl: string;
  onFrame(fps: number): void;
  onContextLost(): void;
}

/**
 * `setShake` 의 `tilt` 는 좌우 기울기(도, `liveTiltDeg`), `strength` 는 흔드는 세기(0~1, `shakeStrength`)다.
 * `playFlip` 은 `t0` 부터 뒤집기를 시작해 막대 하나를 `EXIT_AT_MS` 프레임에 입구 밖으로 낸다.
 */
export interface BoxScene {
  setShake(sample: { tilt: number; strength: number }): void;
  playFlip(stickNo: number, t0: number): BoxFlipTimeline;
  dispose(): void;
}

export interface BoxSceneModule {
  createBoxScene(host: HTMLElement, opts: BoxSceneOptions): Promise<BoxScene>;
}

/** 장면 칸 크기를 아직 못 읽을 때 쓰는 폭·높이(px)다. 폭 390 화면의 칸과 같다. */
const FALLBACK_SIZE = { width: 294, height: 330 } as const;
/** SwiftShader 에서도 프레임 하한을 넘게 해상도 비율을 1.5 로 묶는다(판정 요약). */
const MAX_PIXEL_RATIO = 1.5;

/** 산통 전체 높이를 장면에서 0.25 로 맞추는 배율이다. 모델·벽·구멍·막대에 똑같이 곱해진다. */
const MODEL_SCALE = 0.25 / SANTONG_SCENE.box.H;
/** GLB 는 확정 단위의 10분의 1 크기로 저장돼 있다(산통 높이 0.22, 막대 길이 0.17). */
const GLB_SCALE = 10;

/** 막대 번호 텍스처의 바탕(옅은 대나무)과 글자(먹) 색이다. 빛 색과 같은 숫자 꼴로 둔다. */
const STICK_PAPER = 0xe9d9b4;
const STICK_INK = 0x2b1d12;
/** 캔버스 fillStyle 이 받는 `#rrggbb` 꼴로 바꾼다. */
const cssHex = (color: number): string => `#${color.toString(16).padStart(6, "0")}`;

/** 번호 글자를 세로로 쓴 캔버스 텍스처다. 페이지 글꼴 파일을 새로 받지 않고 시스템 명조(`serif`)를 쓴다. */
function stickNumberTexture(stickNo: number): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx !== null) {
    ctx.fillStyle = cssHex(STICK_PAPER);
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = cssHex(STICK_INK);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const glyphs = stickGlyphText(stickNo).split("");
    const step = canvas.height / (glyphs.length + 0.5);
    // 한글은 글자 폭이 글자 크기와 거의 같아 면 폭의 0.9배에서 묶는다.
    ctx.font = `600 ${Math.floor(Math.min(step * 0.9, canvas.width * 0.9))}px serif`;
    glyphs.forEach((glyph, index) => ctx.fillText(glyph, canvas.width / 2, step * (index + 0.75)));
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

/** 첫 프레임 뒤 이만큼 지나 Rapier 를 받는다. wasm 준비가 슬롯의 프레임 준비 구간을 흔들지 않게 한다. */
const RAPIER_DELAY_MS = RENDER_LIMITS.warmupMs + 100;

/** Rapier 를 따로 받는다. 받지 못하거나 wasm 을 시작하지 못하는 기기에서는 null 을 내 용수철 판으로 둔다. */
async function startRapier(): Promise<RapierModule | null> {
  try {
    const { default: rapier } = await import("@dimforge/rapier3d-compat");
    await rapier.init();
    return rapier;
  } catch {
    return null;
  }
}

export async function createBoxScene(host: HTMLElement, opts: BoxSceneOptions): Promise<BoxScene> {
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const gltf = await loader.loadAsync(opts.glbUrl);

  const box = gltf.scene.getObjectByName(SANTONG_SCENE.boxNode);
  const stickTemplate = gltf.scene.getObjectByName(SANTONG_SCENE.stickNode);
  if (box === undefined || stickTemplate === undefined) throw new Error("santong glb: missing nodes");
  // GLB 의 글자 메시는 쓰지 않는다. 번호는 캔버스 텍스처로 쓴다.
  gltf.scene.getObjectByName(SANTONG_SCENE.glyphNode)?.removeFromParent();

  // 물리는 캔버스를 이어받기 전에 시작한다. 여기서 실패하면 슬롯의 `releaseWebGL2Canvas()` 가 WebGL 문맥을 놓는다.
  // 막대는 닫힌 통 안이라 처음에는 가벼운 용수철 판으로 돌리고 Rapier 가 오면 바꾼다.
  let sim = createSantongSim({ rapier: null, random: Math.random });

  const canvas = takeWebGL2Canvas() ?? document.createElement("canvas");
  canvas.style.display = "block";
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  const renderer = new WebGLRenderer({ canvas, ...SCENE_CONTEXT_ATTRIBUTES });
  renderer.setPixelRatio(Math.min(Math.max(window.devicePixelRatio || 1, 1), MAX_PIXEL_RATIO));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = SRGBColorSpace;
  host.appendChild(canvas);

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.05, 10);
  camera.position.set(0, 0.04, 1.05);
  camera.lookAt(0, 0, 0);

  scene.add(new HemisphereLight(0xfff4e2, 0x3b2a1c, 1.1));
  const key = new DirectionalLight(0xffffff, 2.1);
  key.position.set(-1.2, 1.8, 1.6);
  const rim = new DirectionalLight(0xffe3b8, 0.9);
  rim.position.set(1.4, 0.6, -1.2);
  scene.add(key, rim);

  // world(배율) → hand(쥔 손목) 차례다. 산통과 막대는 모두 hand 아래에 있어 물리 좌표와 같다.
  const world = new Group();
  world.scale.setScalar(MODEL_SCALE);
  const hand = new Group();
  world.add(hand);
  scene.add(world);
  box.position.set(0, 0, 0);
  box.scale.setScalar(GLB_SCALE);
  hand.add(box);

  stickTemplate.removeFromParent();
  stickTemplate.position.set(0, 0, 0);
  stickTemplate.scale.setScalar(GLB_SCALE);
  const sticks = Array.from({ length: STICK_COUNT }, () => {
    // 배율 1 인 감싸개에 넣어 번호판을 막대 배율과 상관없이 붙인다.
    const holder = new Group();
    holder.add(stickTemplate.clone(true));
    hand.add(holder);
    return holder;
  });

  let flipStickNo: number | null = null;
  let plate: { mesh: Mesh<PlaneGeometry, MeshStandardMaterial>; texture: CanvasTexture } | null = null;
  let exitMarked = false;

  /** 고른 막대의 윗끝 앞면에 번호를 붙인다. */
  const attachPlate = (holder: Group, stickNo: number): void => {
    const texture = stickNumberTexture(stickNo);
    const width = STICK_HALF.x * 2;
    const height = width * 8;
    const mesh = new Mesh(new PlaneGeometry(width, height), new MeshStandardMaterial({ map: texture, roughness: 0.8, metalness: 0 }));
    mesh.position.set(0, STICK_HALF.y - height / 2 - 0.035, STICK_HALF.z + 0.005);
    holder.add(mesh);
    plate = { mesh, texture };
  };

  const applyPose = (target: Group, { position, rotation }: StickPose): void => {
    target.position.set(...position);
    target.quaternion.set(...rotation);
  };

  let width = 0;
  let height = 0;
  const resize = (): void => {
    const nextWidth = Math.round(host.clientWidth) || FALLBACK_SIZE.width;
    const nextHeight = Math.round(host.clientHeight) || FALLBACK_SIZE.height;
    if (nextWidth === width && nextHeight === height) return;
    width = nextWidth;
    height = nextHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // 좁은 칸에서도 산통과 나온 막대가 잘리지 않게 세로 시야를 넓힌다.
    camera.fov = camera.aspect < 0.85 ? 34 : 30;
    camera.updateProjectionMatrix();
  };
  resize();
  // 크기를 바꾸면 캔버스가 비므로 다음 프레임을 기다리지 않고 바로 다시 그린다. 숨겼던 자리를 보일 때 깜박이지 않는다.
  const observer =
    typeof ResizeObserver === "function"
      ? new ResizeObserver(() => {
          resize();
          renderer.render(scene, camera);
        })
      : null;
  observer?.observe(host);

  let disposed = false;
  const onLost = (event: Event): void => {
    event.preventDefault();
    if (disposed) return;
    opts.onContextLost();
  };
  canvas.addEventListener("webglcontextlost", onLost);

  let lastAt: number | null = null;
  let rafId = 0;
  let rapierTimer: ReturnType<typeof setTimeout> | null = null;

  /** 용수철 판을 Rapier 판으로 바꾼다. 이미 뒤집기 시작했으면 그대로 끝까지 간다. */
  const upgradePhysics = async (): Promise<void> => {
    const rapier = await startRapier();
    if (rapier === null || disposed || sim.flip !== null) return;
    try {
      const next = createSantongSim({ rapier, random: Math.random });
      next.shake = sim.shake;
      next.hand = sim.hand;
      sim.engine.dispose();
      sim = next;
    } catch {
      // Rapier 세계를 만들지 못하면 용수철 판으로 계속 돈다.
    }
  };

  const frame = (now: number): void => {
    if (disposed) return;
    rapierTimer ??= setTimeout(() => void upgradePhysics(), RAPIER_DELAY_MS);
    const dt = lastAt === null ? 16 : Math.min(Math.max(now - lastAt, 0), 250);
    lastAt = now;

    advanceSantongSim(sim, now, dt);
    applyPose(hand, sim.hand);
    santongStickPoses(sim, now).forEach((pose, index) => {
      const holder = sticks[index];
      if (holder !== undefined) applyPose(holder, pose);
    });
    const picked = sim.flip?.picked ?? null;
    const pickedHolder = picked === null ? undefined : sticks[picked];
    if (pickedHolder !== undefined && plate === null && flipStickNo !== null) attachPlate(pickedHolder, flipStickNo);

    renderer.render(scene, camera);
    if (sim.flip !== null && picked !== null && !exitMarked && now >= sim.flip.exitAt) {
      exitMarked = true;
      performance.mark("omikuji:stick-exit");
    }
    opts.onFrame(dt > 0 ? 1000 / dt : 60);
    rafId = requestAnimationFrame(frame);
  };
  rafId = requestAnimationFrame(frame);

  return {
    setShake(sample) {
      setSantongShake(sim, sample);
    },
    playFlip(stickNo, t0) {
      flipStickNo ??= stickNo;
      return startSantongFlip(sim, t0);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(rafId);
      if (rapierTimer !== null) clearTimeout(rapierTimer);
      observer?.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
      sim.engine.dispose();
      plate?.texture.dispose();
      plate?.mesh.geometry.dispose();
      plate?.mesh.material.dispose();
      // 막대 복제본은 틀과 기하·재질을 함께 쓴다. 산통·GLB 장면·막대 틀만 돌면 다 풀린다.
      for (const root of [box, gltf.scene, stickTemplate]) {
        root.traverse((node) => {
          if (!(node instanceof Mesh)) return;
          (node.geometry as BufferGeometry).dispose();
          const list = Array.isArray(node.material) ? node.material : [node.material];
          for (const material of list as Material[]) material.dispose();
        });
      }
      renderer.dispose();
      // 문맥 잃음 리스너를 뗀 뒤라 onContextLost 가 다시 나가지 않는다. GC 를 기다리지 않고 WebGL 문맥을 돌려준다.
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
