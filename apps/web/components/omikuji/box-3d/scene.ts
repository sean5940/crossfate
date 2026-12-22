/**
 * 육각 산통 3D 장면이다 (ADR-0069 2.1·2.2·6절).
 *
 * three·GLTFLoader·meshopt 해독기·Rapier 를 정적으로 부르는 유일한 파일이다.
 * 이 모듈은 `load.ts` 의 `import("./scene")` 한 곳에서만 불러 별도 청크로 떨어진다.
 *
 * 구성: 투명 배경 렌더러(그림자 없음, 해상도 비율 1~1.5), 반구광 하나와 방향광 둘, GLB 상자와 막대 24개.
 * 물리는 상자 몸에 붙은 좌표에서 돈다. 상자가 기울면 중력 방향만 상자 좌표로 돌려 넣는다.
 * 장면과 난수는 번호·등급을 정하지 않는다. 번호는 `playFlip` 이 받은 서버 응답 값만 쓴다.
 */

import RAPIER, { type Collider, type RigidBody } from "@dimforge/rapier3d-compat";
import {
  Box3,
  CanvasTexture,
  DirectionalLight,
  Euler,
  Group,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  Quaternion,
  SRGBColorSpace,
  Scene,
  Vector3,
  WebGLRenderer,
  type BufferGeometry,
  type Material,
} from "three";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

import { stickFaceLabel } from "../copy";
import { hexWallPose, yawQuaternion } from "./hex-walls";
import { EXIT_AT_MS, GRIP_PITCH_DEG, OPEN_AT_MS, STICK_COUNT } from "./proto-constants";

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

/** 상자 칸 크기를 아직 못 읽을 때 쓰는 폭·높이(px)다. 명세의 폭 390 칸과 같다. */
const FALLBACK_SIZE = { width: 300, height: 300 } as const;
/** SwiftShader 에서도 프레임 하한을 넘게 해상도 비율을 1.5 로 묶는다(판정 요약). */
const MAX_PIXEL_RATIO = 1.5;

/** 상자 안쪽 치수(GLB 장면 단위). 몸통 메시 범위(반폭 약 0.057, 반높이 0.125)에서 벽 두께를 뺐다. */
const INNER = { apothem: 0.044, floorY: -0.104, ceilY: 0.098 } as const;
/** 입구 자리(상자 좌표). GLB `Box_HoleShadow`·`Box_Washer` 의 자리다. */
const HOLE = { x: 0, z: 0.024, innerY: 0.092, outerY: 0.13, radius: 0.012 } as const;
/** 물리 계산은 장면 단위 10배로 한다. 막대 두께가 1mm 아래라 그대로는 Rapier 가 흔들린다. */
const PHYS = 10;
const GRAVITY = 9.81 * PHYS;
const FIXED_STEP = 1 / 60;

/** 뒤집기 한 번에 걸리는 시간(ms)이다. 다 뒤집힌 뒤 막대가 입구로 미끄러진다. */
const FLIP_MS = 520;
/** 이때까지 감지 충돌체에 닿은 막대가 없으면 가장 가까운 막대를 끌어낸다. */
const PICK_DEADLINE_MS = EXIT_AT_MS - 280;
/** 번호가 보일 때까지 입구 밖으로 나오는 길이(장면 단위). */
const PROTRUDE = 0.11;

const toRad = (deg: number): number => (deg * Math.PI) / 180;
const clamp01 = (t: number): number => Math.min(Math.max(t, 0), 1);
const easeInOut = (t: number): number => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
};
const easeOut = (t: number): number => 1 - (1 - clamp01(t)) ** 3;

/** 막대 번호 텍스처의 바탕(옅은 나무)과 글자(먹) 색이다. 빛 색과 같은 숫자 꼴로 둔다. */
const STICK_PAPER = 0xe9d9b4;
const STICK_INK = 0x2b1d12;
/** 캔버스 fillStyle 이 받는 `#rrggbb` 꼴로 바꾼다. */
const cssHex = (color: number): string => `#${color.toString(16).padStart(6, "0")}`;

/** 산가지 번호 숫자만 세로로 쓴 캔버스 텍스처다. 페이지 글꼴 파일을 새로 받지 않고 시스템 명조(`serif`)를 쓴다. */
function stickNumberTexture(stickNo: number): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx !== null) {
    ctx.fillStyle = cssHex(STICK_PAPER);
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = cssHex(STICK_INK);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const glyphs = stickFaceLabel(stickNo).split("");
    const step = canvas.height / (glyphs.length + 0.5);
    // 한 자리 번호는 세로 칸이 남아 글자가 면 폭을 넘는다. 숫자 폭이 글자 크기의 절반쯤이라 폭의 1.4배에서 묶는다.
    ctx.font = `600 ${Math.floor(Math.min(step * 0.82, canvas.width * 1.4))}px serif`;
    glyphs.forEach((glyph, index) => ctx.fillText(glyph, canvas.width / 2, step * (index + 0.75)));
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

interface Stick {
  /** 배율 1 인 감싸개다. 번호판을 막대 배율(0.1)과 상관없이 장면 단위로 붙인다. */
  mesh: Object3D;
  body: RigidBody;
  collider: Collider;
}

interface Flip {
  t0: number;
  exitAt: number;
  openAt: number;
  stickNo: number;
  picked: Stick | null;
  pickedAt: number;
  from: { pos: Vector3; quat: Quaternion } | null;
  exitMarked: boolean;
}

export async function createBoxScene(host: HTMLElement, opts: BoxSceneOptions): Promise<BoxScene> {
  await RAPIER.init();

  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const gltf = await loader.loadAsync(opts.glbUrl);

  const box = gltf.scene.getObjectByName("OmikujiBox");
  const stickTemplate = gltf.scene.getObjectByName("Stick");
  if (box === undefined || stickTemplate === undefined) throw new Error("omikuji box glb: missing nodes");
  // 글리프 묶음은 시제품이 번호를 메시로 그리던 자리다. 번호는 캔버스 텍스처로 쓰므로 떼어 낸다.
  gltf.scene.getObjectByName("Glyphs")?.removeFromParent();
  // 시제품 상자 앞면에는 일본 제비뽑기 이름이 새겨져 있다. 한국 산통으로 보이게 글씨 메시를 떼어 낸다.
  gltf.scene.getObjectByName("Box_Label")?.removeFromParent();

  const canvas = document.createElement("canvas");
  canvas.style.display = "block";
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "low-power" });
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

  // hand(쥔 손목) → pivot(상자 좌표) 차례다. 상자와 막대는 모두 pivot 아래에 있어 물리 좌표와 같다.
  const hand = new Group();
  const pivot = new Group();
  hand.add(pivot);
  scene.add(hand);
  box.position.set(0, 0, 0);
  box.rotation.set(0, 0, 0);
  box.scale.set(1, 1, 1);
  pivot.add(box);

  // 막대 틀의 크기를 읽는다. 길이는 y 축이다.
  stickTemplate.removeFromParent();
  stickTemplate.position.set(0, 0, 0);
  stickTemplate.rotation.set(0, 0, 0);
  stickTemplate.updateMatrixWorld(true);
  const stickBounds = new Box3().setFromObject(stickTemplate);
  const stickSize = stickBounds.getSize(new Vector3());
  // 메시 가운데가 원점이 아닐 수 있어 감싸개 안에서 가운데를 원점으로 옮긴다.
  stickTemplate.position.copy(stickBounds.getCenter(new Vector3()).negate());
  const half = { x: stickSize.x / 2, y: stickSize.y / 2, z: stickSize.z / 2 };

  // 물리: 상자 좌표 고정 몸체(육각 벽·바닥·천장)와 막대 24개.
  const world = new RAPIER.World({ x: 0, y: -GRAVITY, z: 0 });
  world.timestep = FIXED_STEP;
  const wallHalf = { thick: 0.01, height: (INNER.ceilY - INNER.floorY) / 2 + 0.02 };
  const sideHalf = INNER.apothem * Math.tan(Math.PI / 6) + 0.004;
  const midY = (INNER.ceilY + INNER.floorY) / 2;
  for (let side = 0; side < 6; side += 1) {
    // 벽 중심이 놓인 방향과 벽 법선이 같아야 한다. 부호가 어긋나면 네 벽이 틀어져 막대가 통 밖으로 샌다.
    const pose = hexWallPose(side, INNER.apothem + wallHalf.thick);
    world.createCollider(
      RAPIER.ColliderDesc.cuboid(sideHalf * PHYS, wallHalf.height * PHYS, wallHalf.thick * PHYS)
        .setTranslation(pose.x * PHYS, midY * PHYS, pose.z * PHYS)
        .setRotation(yawQuaternion(pose.yaw))
        .setFriction(0.3),
    );
  }
  const capHalf = INNER.apothem + 0.02;
  world.createCollider(
    RAPIER.ColliderDesc.cuboid(capHalf * PHYS, 0.01 * PHYS, capHalf * PHYS).setTranslation(0, (INNER.floorY - 0.01) * PHYS, 0),
  );
  world.createCollider(
    RAPIER.ColliderDesc.cuboid(capHalf * PHYS, 0.01 * PHYS, capHalf * PHYS).setTranslation(0, (INNER.ceilY + 0.01) * PHYS, 0),
  );
  const holeSensor = world.createCollider(
    RAPIER.ColliderDesc.ball(HOLE.radius * PHYS)
      .setTranslation(HOLE.x * PHYS, HOLE.innerY * PHYS, HOLE.z * PHYS)
      .setSensor(true),
  );

  const sticks: Stick[] = [];
  const spread = INNER.apothem * 0.62;
  for (let index = 0; index < STICK_COUNT; index += 1) {
    // 처음 놓임은 연출이라 시드 없는 Math.random 을 쓴다(ADR-0069 2.1).
    const angle = Math.random() * Math.PI * 2;
    const radius = Math.sqrt(Math.random()) * spread;
    const lean = new Quaternion().setFromEuler(new Euler((Math.random() - 0.5) * 0.3, Math.random() * Math.PI, (Math.random() - 0.5) * 0.3));
    const y = INNER.floorY + half.y + 0.002 + index * 0.0004;
    const body = world.createRigidBody(
      RAPIER.RigidBodyDesc.dynamic()
        .setTranslation(Math.cos(angle) * radius * PHYS, y * PHYS, Math.sin(angle) * radius * PHYS)
        .setRotation({ x: lean.x, y: lean.y, z: lean.z, w: lean.w })
        .setLinearDamping(0.4)
        .setAngularDamping(0.6)
        .setCcdEnabled(true),
    );
    const collider = world.createCollider(
      RAPIER.ColliderDesc.cuboid(half.x * PHYS, half.y * PHYS, half.z * PHYS).setDensity(0.6).setFriction(0.35).setRestitution(0.05),
      body,
    );
    const mesh = new Group();
    mesh.add(stickTemplate.clone(true));
    pivot.add(mesh);
    sticks.push({ mesh, body, collider });
  }

  const geometries: BufferGeometry[] = [];
  const materials: Material[] = [];
  const textures: CanvasTexture[] = [];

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
    // 좁은 칸에서도 상자와 나온 막대가 잘리지 않게 세로 시야를 넓힌다.
    camera.fov = camera.aspect < 0.85 ? 34 : 30;
    camera.updateProjectionMatrix();
  };
  resize();
  const observer = typeof ResizeObserver === "function" ? new ResizeObserver(resize) : null;
  observer?.observe(host);

  let disposed = false;
  const onLost = (event: Event): void => {
    event.preventDefault();
    if (disposed) return;
    opts.onContextLost();
  };
  canvas.addEventListener("webglcontextlost", onLost);

  const shake = { tilt: 0, strength: 0, liveTilt: 0, phase: 0 };
  let flip: Flip | null = null;

  const pitch = toRad(GRIP_PITCH_DEG);
  const handQuat = new Quaternion();
  const gravityLocal = new Vector3();
  const tmpEuler = new Euler();

  /** 상자 기울기와 손목 꺾임이다. 뒤집기는 x 축으로 반 바퀴 돈다. */
  const poseHand = (now: number, dt: number): void => {
    shake.liveTilt += (shake.tilt - shake.liveTilt) * (1 - Math.exp(-dt / 120));
    shake.phase += (dt / 1000) * (6 + 8 * shake.strength) * Math.PI * 2;
    const wrist = shake.strength * 0.12 * Math.sin(shake.phase);
    let flipAngle = 0;
    if (flip !== null) flipAngle = Math.PI * easeInOut((now - flip.t0) / FLIP_MS);
    const settle = flip === null ? 1 : 1 - easeOut((now - flip.t0) / FLIP_MS);
    tmpEuler.set(pitch + flipAngle + wrist, 0, -toRad(shake.liveTilt) * settle, "XYZ");
    hand.quaternion.setFromEuler(tmpEuler);
    hand.position.set(0, flip === null ? 0 : 0.06 * easeInOut((now - flip.t0) / FLIP_MS), 0);
    handQuat.copy(hand.quaternion);
    gravityLocal.set(0, -GRAVITY, 0).applyQuaternion(handQuat.clone().invert());
    // 흔드는 동안 손목 꺾임의 관성을 옆으로 준다.
    gravityLocal.x += shake.strength * GRAVITY * 0.8 * Math.cos(shake.phase);
    world.gravity = { x: gravityLocal.x, y: gravityLocal.y, z: gravityLocal.z };
  };

  /** 감지 충돌체에 처음 닿은 막대, 없으면 입구에 가장 가까운 막대다. */
  const pickStick = (allowNearest: boolean): Stick | null => {
    const touched: Stick[] = [];
    world.intersectionPairsWith(holeSensor, (other) => {
      const stick = sticks.find((item) => item.collider.handle === other.handle);
      if (stick !== undefined) touched.push(stick);
    });
    const first = touched[0];
    if (first !== undefined) return first;
    if (!allowNearest) return null;
    let nearest: Stick | null = null;
    let best = Number.POSITIVE_INFINITY;
    for (const stick of sticks) {
      const t = stick.body.translation();
      const d = Math.hypot(t.x - HOLE.x * PHYS, t.y - HOLE.innerY * PHYS, t.z - HOLE.z * PHYS);
      if (d < best) {
        best = d;
        nearest = stick;
      }
    }
    return nearest;
  };

  const takeStick = (current: Flip, stick: Stick, now: number): void => {
    const t = stick.body.translation();
    const r = stick.body.rotation();
    current.picked = stick;
    current.pickedAt = now;
    current.from = { pos: new Vector3(t.x / PHYS, t.y / PHYS, t.z / PHYS), quat: new Quaternion(r.x, r.y, r.z, r.w) };
    stick.body.setBodyType(RAPIER.RigidBodyType.KinematicPositionBased, true);
    // 나머지 막대가 따라 나오지 않게 입구를 고정 충돌체로 막는다.
    world.createCollider(
      RAPIER.ColliderDesc.cuboid(0.02 * PHYS, 0.006 * PHYS, 0.02 * PHYS).setTranslation(HOLE.x * PHYS, (INNER.ceilY - 0.012) * PHYS, HOLE.z * PHYS),
    );

    const texture = stickNumberTexture(current.stickNo);
    textures.push(texture);
    const material = new MeshStandardMaterial({ map: texture, roughness: 0.8, metalness: 0 });
    materials.push(material);
    const plateHeight = Math.min(half.y * 0.7, 0.07);
    const geometry = new PlaneGeometry(Math.max(half.x * 2, 0.012), plateHeight);
    geometries.push(geometry);
    const plate = new Mesh(geometry, material);
    // 상자 좌표에서 막대 앞끝(+y)이 입구 밖으로 나간다. 그 끝 앞면(+z)에 번호를 붙인다.
    plate.position.set(0, half.y - plateHeight / 2 - 0.004, half.z + 0.0006);
    stick.mesh.add(plate);
  };

  const homeQuat = new Quaternion();
  const exitPos = new Vector3(HOLE.x, HOLE.outerY - half.y, HOLE.z);
  const openPos = new Vector3(HOLE.x, HOLE.outerY - half.y + PROTRUDE, HOLE.z);
  const pathPos = new Vector3();
  const pathQuat = new Quaternion();

  /** 고른 막대를 운동학 몸체로 움직인다. `EXIT_AT_MS` 에 앞끝이 입구를 지나고 `OPEN_AT_MS` 에 다 나온다. */
  const driveStick = (current: Flip, now: number): void => {
    const stick = current.picked;
    if (stick === null || current.from === null) return;
    if (now < current.exitAt) {
      const span = Math.max(current.exitAt - current.pickedAt, 1);
      const k = easeInOut((now - current.pickedAt) / span);
      pathPos.lerpVectors(current.from.pos, exitPos, k);
      pathQuat.slerpQuaternions(current.from.quat, homeQuat, Math.min(k * 1.4, 1));
    } else {
      const k = easeOut((now - current.exitAt) / (current.openAt - current.exitAt));
      pathPos.lerpVectors(exitPos, openPos, k);
      pathQuat.copy(homeQuat);
    }
    stick.body.setNextKinematicTranslation({ x: pathPos.x * PHYS, y: pathPos.y * PHYS, z: pathPos.z * PHYS });
    stick.body.setNextKinematicRotation({ x: pathQuat.x, y: pathQuat.y, z: pathQuat.z, w: pathQuat.w });
    stick.mesh.position.copy(pathPos);
    stick.mesh.quaternion.copy(pathQuat);
  };

  const syncMeshes = (): void => {
    for (const stick of sticks) {
      if (flip?.picked === stick) continue;
      const t = stick.body.translation();
      const r = stick.body.rotation();
      stick.mesh.position.set(t.x / PHYS, t.y / PHYS, t.z / PHYS);
      stick.mesh.quaternion.set(r.x, r.y, r.z, r.w);
    }
  };

  let accumulator = 0;
  let lastAt: number | null = null;
  let rafId = 0;

  const frame = (now: number): void => {
    if (disposed) return;
    const dt = lastAt === null ? 16 : Math.min(Math.max(now - lastAt, 0), 250);
    lastAt = now;

    poseHand(now, dt);
    const current = flip;
    if (current !== null && current.picked === null && now - current.t0 >= FLIP_MS * 0.7) {
      const stick = pickStick(now - current.t0 >= PICK_DEADLINE_MS);
      if (stick !== null) takeStick(current, stick, now);
    }
    if (current !== null) driveStick(current, now);

    accumulator += dt / 1000;
    let steps = 0;
    while (accumulator >= FIXED_STEP && steps < 3) {
      world.step();
      accumulator -= FIXED_STEP;
      steps += 1;
    }
    if (steps === 3) accumulator = 0;
    syncMeshes();

    renderer.render(scene, camera);
    if (current !== null && !current.exitMarked && current.picked !== null && now >= current.exitAt) {
      current.exitMarked = true;
      performance.mark("omikuji:stick-exit");
    }
    opts.onFrame(dt > 0 ? 1000 / dt : 60);
    rafId = requestAnimationFrame(frame);
  };
  rafId = requestAnimationFrame(frame);

  return {
    setShake(sample) {
      if (flip !== null) return;
      shake.tilt = Number.isFinite(sample.tilt) ? sample.tilt : 0;
      shake.strength = Number.isFinite(sample.strength) ? clamp01(sample.strength) : 0;
    },
    playFlip(stickNo, t0) {
      const timeline = { exitAt: t0 + EXIT_AT_MS, openAt: t0 + OPEN_AT_MS };
      if (flip !== null) return { exitAt: flip.exitAt, openAt: flip.openAt };
      shake.strength = 0;
      flip = { t0, ...timeline, stickNo, picked: null, pickedAt: t0, from: null, exitMarked: false };
      return timeline;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(rafId);
      observer?.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
      world.free();
      for (const texture of textures) texture.dispose();
      for (const geometry of geometries) geometry.dispose();
      for (const material of materials) material.dispose();
      // 막대 복제본은 틀과 기하·재질을 함께 쓴다. 틀과 GLB 장면만 돌면 다 풀린다.
      for (const root of [gltf.scene, stickTemplate]) {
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
