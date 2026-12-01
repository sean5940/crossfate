/**
 * three 로 그리는 3D 산통 장면이다 (ADR-0057 2.1·2.5·6절). three 를 정적으로 import 하는 유일한 파일이다.
 * 이 파일은 `load.ts` 의 `import('./scene')` 로만 불린다. 다른 곳에서 import 하지 않는다.
 *
 * 구성(2.5): 투명 배경 렌더러, 그림자 지도 512 하나, 약 18도 내려다보는 원근 카메라, 왼쪽 위 방향광(그림자) 하나와 옅은 반구광.
 * 그림자만 받는 바닥, 위가 조금 넓은 열린 통과 띠 둘, 막대 일곱. 환경 지도와 후처리는 쓰지 않는다.
 * 그리기는 슬롯이 `renderFrame` 을 부를 때만 한다. 슬롯은 준비 구간과 움직이는 동안에만 부른다.
 */

import {
  BoxGeometry,
  CircleGeometry,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  Group,
  HemisphereLight,
  Mesh,
  MeshLambertMaterial,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShadowMaterial,
  WebGLRenderer,
  type BufferGeometry,
  type Material,
} from "three";

import { BUCKET_3D_COLORS } from "./palette";
import { STICKS_ROLL, STICK_COUNT, liveStickPose, shakeStickPose, stickPullOffsetPx } from "./sticks-roll";

export interface BucketScene {
  renderFrame(nowMs: number): void;
  setLiveTilt(deg: number): void;
  /** 확정 직전 각도로 280ms 오감 + shakeStickPose */
  playShake(angleDeg: number): void;
  /** SETTLE_MS 동안 서고 막대 하나가 stickPullOffsetPx 궤적 */
  settleAndPull(stickIndex: number): void;
  /** idle·오류·소진: 통이 서고 막대 제자리 */
  standStill(): void;
  /** 그린 프레임 시각(fps 재기용). 값을 밖으로 보내지 않는다. */
  onFrame(cb: (nowMs: number) => void): () => void;
  /** webglcontextlost */
  onContextLost(cb: () => void): () => void;
  dispose(): void;
}

const WIDTH = 200;
const HEIGHT = 208;
const SHADOW_MAP = 512;
const SHAKE_PERIOD_MS = 280;

/** 통 치수(장면 단위). SVG 산통의 통 몸 62px 를 높이 1.5 로 옮겼다. */
const BUCKET = { radiusTop: 0.62, radiusBottom: 0.56, height: 1.5 } as const;
/** SVG 1px 이 장면에서 얼마인지다. 막대 궤적(px)을 옮길 때 쓴다. */
const PX = BUCKET.height / 62;
const STICK = { width: 0.075, length: 1.6, tip: 16 * PX } as const;
/** 막대 일곱의 통 속 가로 자리다. SVG 산통처럼 가운데가 높게 꽂혀 있다. */
const STICK_X: readonly number[] = [-0.3, -0.2, -0.1, 0, 0.1, 0.2, 0.3];
const STICK_RISE: readonly number[] = [0, 0.1, 0.03, 0.13, 0.05, 0.08, 0.01];

const toRad = (deg: number): number => (deg * Math.PI) / 180;
const easeOut = (t: number): number => 1 - (1 - Math.min(Math.max(t, 0), 1)) ** 3;

type Mode =
  | { kind: "still" }
  | { kind: "shake"; angleDeg: number; startedAt: number | null }
  | { kind: "pull"; stickIndex: number; startedAt: number | null; fromTiltDeg: number };

/** 200×208, 2.5 의 구성이다. */
export function createBucketScene(canvas: HTMLCanvasElement, opts: { pixelRatio: number }): BucketScene {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.setPixelRatio(opts.pixelRatio);
  renderer.setSize(WIDTH, HEIGHT, false);
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, WIDTH / HEIGHT, 0.1, 30);
  // 약 18도 내려다본다: atan((2.4 - 0.75) / 5.1) ≈ 17.9도.
  camera.position.set(0, 2.4, 5.1);
  camera.lookAt(0, 0.75, 0);

  const sun = new DirectionalLight(0xffffff, 2.2);
  sun.position.set(-2.2, 4, 2.4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(SHADOW_MAP, SHADOW_MAP);
  sun.shadow.camera.left = -1.6;
  sun.shadow.camera.right = 1.6;
  sun.shadow.camera.top = 1.6;
  sun.shadow.camera.bottom = -1.6;
  sun.shadow.camera.near = 0.5;
  sun.shadow.camera.far = 10;
  scene.add(sun, new HemisphereLight(0xffffff, BUCKET_3D_COLORS.band, 0.9));

  const geometries: BufferGeometry[] = [];
  const materials: Material[] = [];
  const keep = <G extends BufferGeometry>(geometry: G): G => (geometries.push(geometry), geometry);
  const lambert = (color: string): MeshLambertMaterial => {
    const material = new MeshLambertMaterial({ color, side: DoubleSide });
    materials.push(material);
    return material;
  };

  const shadowMaterial = new ShadowMaterial({ color: BUCKET_3D_COLORS.shadow, opacity: 0.14 });
  materials.push(shadowMaterial);
  const floor = new Mesh(keep(new PlaneGeometry(6, 6)), shadowMaterial);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // 통은 바닥 가운데를 축으로 기운다(SVG 산통의 TILT_MOTION.PIVOT 과 같은 자리).
  const bucket = new Group();
  scene.add(bucket);
  const bodyMaterial = lambert(BUCKET_3D_COLORS.body);
  const body = new Mesh(keep(new CylinderGeometry(BUCKET.radiusTop, BUCKET.radiusBottom, BUCKET.height, 48, 1, true)), bodyMaterial);
  body.position.y = BUCKET.height / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  const bottom = new Mesh(keep(new CircleGeometry(BUCKET.radiusBottom, 48)), bodyMaterial);
  bottom.rotation.x = -Math.PI / 2;
  bottom.position.y = 0.01;
  bucket.add(body, bottom);
  const bandMaterial = lambert(BUCKET_3D_COLORS.band);
  for (const y of [0.42, 1.08]) {
    const radius = BUCKET.radiusBottom + ((BUCKET.radiusTop - BUCKET.radiusBottom) * y) / BUCKET.height + 0.006;
    const band = new Mesh(keep(new CylinderGeometry(radius, radius, 0.035, 48, 1, true)), bandMaterial);
    band.position.y = y;
    bucket.add(band);
  }

  // 막대마다 아래 끝을 축으로 눕고 들썩인다. 끝 16px 만 stickTip 색이다.
  const stickMaterial = lambert(BUCKET_3D_COLORS.stick);
  const tipMaterial = lambert(BUCKET_3D_COLORS.stickTip);
  const stickGeometry = keep(new BoxGeometry(STICK.width, STICK.length - STICK.tip, STICK.width));
  const tipGeometry = keep(new BoxGeometry(STICK.width, STICK.tip, STICK.width));
  const sticks: Group[] = [];
  for (let index = 0; index < STICK_COUNT; index += 1) {
    const stick = new Group();
    const shaft = new Mesh(stickGeometry, stickMaterial);
    shaft.position.y = (STICK.length - STICK.tip) / 2;
    const tip = new Mesh(tipGeometry, tipMaterial);
    tip.position.y = STICK.length - STICK.tip / 2;
    shaft.castShadow = true;
    tip.castShadow = true;
    stick.add(shaft, tip);
    stick.position.set(STICK_X[index] ?? 0, 0.08 + (STICK_RISE[index] ?? 0), ((index % 2) - 0.5) * 0.12);
    bucket.add(stick);
    sticks.push(stick);
  }
  const baseY = sticks.map((stick) => stick.position.y);

  const frameListeners = new Set<(nowMs: number) => void>();
  const lostListeners = new Set<() => void>();
  const onLost = (event: Event): void => {
    event.preventDefault();
    for (const listener of [...lostListeners]) listener();
  };
  canvas.addEventListener("webglcontextlost", onLost);

  let mode: Mode = { kind: "still" };
  let targetTiltDeg = 0;
  let tiltDeg = 0;
  let lastAt: number | null = null;
  let disposed = false;

  const poseStick = (index: number, leanDeg: number, liftPx: number): void => {
    const stick = sticks[index];
    if (stick === undefined) return;
    stick.rotation.z = -toRad(leanDeg);
    stick.position.y = (baseY[index] ?? 0) + liftPx * PX;
  };

  const step = (now: number): void => {
    const dt = lastAt === null ? 16 : Math.max(now - lastAt, 0);
    lastAt = now;
    if (mode.kind === "shake") {
      mode.startedAt ??= now;
      const elapsed = now - mode.startedAt;
      tiltDeg = mode.angleDeg * Math.sin((elapsed / SHAKE_PERIOD_MS) * Math.PI * 2);
      for (let index = 0; index < STICK_COUNT; index += 1) {
        const pose = shakeStickPose(index, elapsed);
        poseStick(index, pose.leanDeg, pose.liftPx);
      }
    } else if (mode.kind === "pull") {
      mode.startedAt ??= now;
      const elapsed = now - mode.startedAt;
      tiltDeg = mode.fromTiltDeg * (1 - easeOut(elapsed / STICKS_ROLL.SETTLE_MS));
      for (let index = 0; index < STICK_COUNT; index += 1) poseStick(index, 0, index === mode.stickIndex ? stickPullOffsetPx(elapsed) : 0);
    } else {
      // 손으로 준 기울기를 FOLLOW_MS 로 따라간다. 막대는 반대쪽으로 늦게 눕는다.
      tiltDeg += (targetTiltDeg - tiltDeg) * (1 - Math.exp(-dt / STICKS_ROLL.FOLLOW_MS));
      for (let index = 0; index < STICK_COUNT; index += 1) {
        const pose = liveStickPose(index, tiltDeg);
        poseStick(index, pose.leanDeg, pose.liftPx);
      }
    }
    bucket.rotation.z = -toRad(tiltDeg);
  };

  return {
    renderFrame(nowMs) {
      if (disposed) return;
      step(nowMs);
      renderer.render(scene, camera);
      for (const listener of [...frameListeners]) listener(nowMs);
    },
    setLiveTilt(deg) {
      if (mode.kind === "still") targetTiltDeg = deg;
    },
    playShake(angleDeg) {
      mode = { kind: "shake", angleDeg, startedAt: null };
    },
    settleAndPull(stickIndex) {
      mode = { kind: "pull", stickIndex, startedAt: null, fromTiltDeg: tiltDeg };
    },
    standStill() {
      mode = { kind: "still" };
      targetTiltDeg = 0;
    },
    onFrame(cb) {
      frameListeners.add(cb);
      return () => frameListeners.delete(cb);
    },
    onContextLost(cb) {
      lostListeners.add(cb);
      return () => lostListeners.delete(cb);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      canvas.removeEventListener("webglcontextlost", onLost);
      frameListeners.clear();
      lostListeners.clear();
      for (const geometry of geometries) geometry.dispose();
      for (const material of materials) material.dispose();
      renderer.dispose();
    },
  };
}
