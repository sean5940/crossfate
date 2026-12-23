/**
 * 산통 안 산가지의 움직임이다(ADR-0078 2.8). three 와 브라우저에 기대지 않는다.
 *
 * 화면(`scene.ts`)과 브라우저 없이 도는 검사(`santong-scene.ts` 의 `simulateDraw`)가 이 파일의
 * `createSantongSim`·`advanceSantongSim` 을 함께 쓴다. 자리는 모두 통에 붙은 좌표이고 단위는 `SANTONG_SCENE` 과 같다.
 * 통이 기울면 중력 방향만 통 좌표로 돌려 넣는다.
 *
 * 판은 둘이다. 강체 판은 Rapier 로 돌고 용수철 판은 Rapier wasm 을 시작하지 못하는 기기에서 쓴다.
 */
import type RAPIER from "@dimforge/rapier3d-compat";

import { SANTONG_SCENE } from "../santong-scene";
import { EXIT_AT_MS, GRIP_PITCH_DEG, OPEN_AT_MS, STICK_COUNT } from "./proto-constants";

export type RapierModule = typeof RAPIER;
export type Vec3 = readonly [number, number, number];
export type Quat = readonly [number, number, number, number];
/** 0 이상 1 미만의 난수를 낸다. 화면은 `Math.random` 을, 검사는 seed 로 만든 함수를 넣는다. */
export type RandomFn = () => number;

export interface StickPose {
  position: Vec3;
  rotation: Quat;
}

const { APO_IN, H, HALF_IN } = SANTONG_SCENE.box;
const { capOffset, hole, spawnRadius, walls } = SANTONG_SCENE.rapier;

/** 막대의 가로·세로·두께 절반이다. GLB `Stick` 메시 범위의 10배와 같다. */
export const STICK_HALF = { x: 0.0375, y: SANTONG_SCENE.stick.L / 2, z: 0.014 } as const;

/** 화면에서 산통 전체 높이가 0.25 가 되는 중력 가속도다. */
const GRAVITY = 9.81 * (H / 0.25);
const FIXED_STEP = 1 / 60;
const MAX_STEPS = 3;
/** 물리 한 걸음을 나누는 수다. 두 판이 같이 쓴다. */
const SUBSTEPS = 2;
const WALL_HALF_THICK = 0.1;
/** 벽이 이만큼 앞에서 막대를 받아 낸다. */
const WALL_SKIN = 0.02;
/** 막대 축의 끝이 통 가운데에서 갈 수 있는 거리다. 벽보다 조금 안쪽이다. */
const AXIS_LIMIT = APO_IN - 0.005;
/** 마개 두께의 절반이다. 마개 가운데 높이는 안쪽 반높이 + `capOffset` + 이 값이라 아랫면이 윗판 겉면과 맞는다. */
const CAP_HALF = 0.06;

/** 뒤집기 한 번에 걸리는 시간(ms)이다. 다 뒤집힌 뒤 막대가 구멍으로 미끄러진다. */
const FLIP_MS = 520;
/** 뒤집기가 이만큼 지나면 구멍에 닿은 막대를 고른다. */
const PICK_FROM_MS = FLIP_MS * 0.7;
/** 이때까지 구멍에 닿은 막대가 없으면 가장 가까운 막대를 끌어낸다. */
const PICK_DEADLINE_MS = EXIT_AT_MS - 280;
const HOLE_TOUCH = 0.12;
/** 번호가 보일 때까지 구멍 밖으로 나오는 길이와 뒤집을 때 손이 올라가는 높이다. */
const PROTRUDE = 0.97;
const HAND_LIFT = 0.53;
const EXIT_Y = H / 2 + 0.04 - STICK_HALF.y;

const IDENTITY: Quat = [0, 0, 0, 1];
const clamp01 = (t: number): number => Math.min(Math.max(t, 0), 1);
const easeInOut = (t: number): number => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
};
const easeOut = (t: number): number => 1 - (1 - clamp01(t)) ** 3;
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;

export const conjugate = (q: Quat): Quat => [-q[0], -q[1], -q[2], q[3]];

export function rotate(v: Vec3, q: Quat): Vec3 {
  const [x, y, z, w] = q;
  const tx = 2 * (y * v[2] - z * v[1]);
  const ty = 2 * (z * v[0] - x * v[2]);
  const tz = 2 * (x * v[1] - y * v[0]);
  return [v[0] + w * tx + y * tz - z * ty, v[1] + w * ty + z * tx - x * tz, v[2] + w * tz + x * ty - y * tx];
}

function multiply(a: Quat, b: Quat): Quat {
  return [
    a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
    a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
    a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
    a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
  ];
}

const aboutX = (angle: number): Quat => [Math.sin(angle / 2), 0, 0, Math.cos(angle / 2)];
const aboutY = (angle: number): Quat => [0, Math.sin(angle / 2), 0, Math.cos(angle / 2)];
const aboutZ = (angle: number): Quat => [0, 0, Math.sin(angle / 2), Math.cos(angle / 2)];

function normalized(q: Quat): Quat {
  const length = Math.hypot(...q) || 1;
  return [q[0] / length, q[1] / length, q[2] / length, q[3] / length];
}

/** 두 방향 사이를 가까운 쪽으로 잇는다. */
function blend(a: Quat, b: Quat, k: number): Quat {
  const sign = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1;
  return normalized([lerp(a[0], b[0] * sign, k), lerp(a[1], b[1] * sign, k), lerp(a[2], b[2] * sign, k), lerp(a[3], b[3] * sign, k)]);
}

/** +y 를 `dir` 로 돌리는 가장 짧은 회전이다. 통 안 막대는 거꾸로 서지 못해 정반대 방향은 오지 않는다. */
const fromUp = (dir: Vec3): Quat => normalized([dir[2], 0, -dir[0], 1 + dir[1]]);

export interface SantongWallPose {
  x: number;
  z: number;
  /** y 축 회전각(라디안)이다. 벽 로컬 +z 가 통 바깥을 향한다. */
  yaw: number;
}

/** 옆벽의 자리와 방향이다. `reach` 는 통 가운데에서 벽 가운데까지 거리다. */
export function santongWallPoses(reach: number): SantongWallPose[] {
  return Array.from({ length: walls }, (_, side) => {
    const yaw = (side * Math.PI * 2) / walls;
    return { x: Math.sin(yaw) * reach, z: Math.cos(yaw) * reach, yaw };
  });
}

/** 판 하나가 갖추는 동작이다. 고른 막대는 `take` 뒤로 다른 막대를 밀지 않고 `drive` 가 준 자리를 따른다. */
interface StickEngine {
  setGravity(gravity: Vec3): void;
  step(): void;
  pose(index: number): StickPose;
  take(index: number): void;
  drive(index: number, pose: StickPose): void;
  dispose(): void;
}

function spawnPose(index: number, random: RandomFn): StickPose {
  const angle = random() * Math.PI * 2;
  const radius = Math.sqrt(random()) * spawnRadius;
  // 더 기울이면 가장자리 막대의 윗끝이 옆벽에 박힌 채 시작해 벽 밖으로 밀려난다.
  const lean = (): number => (random() - 0.5) * 0.08;
  const rotation = multiply(multiply(aboutX(lean()), aboutZ(lean())), aboutY(random() * Math.PI));
  return {
    position: [Math.cos(angle) * radius, -HALF_IN + STICK_HALF.y + 0.02 + index * 0.0035, Math.sin(angle) * radius],
    rotation,
  };
}

function createRapierEngine(rapier: RapierModule, random: RandomFn): StickEngine {
  const world = new rapier.World({ x: 0, y: -GRAVITY, z: 0 });
  // 뒤집을 때 막대 24개가 한쪽 벽에 쏠린다. 한 걸음을 통째로 돌면 그 순간 벽에 박혀 둘로 나눠 돈다.
  world.timestep = FIXED_STEP / SUBSTEPS;
  // 접촉은 이 진동수의 용수철처럼 눌린다. 기본값 30 에서는 겹쳐 쏠린 막대가 벽을 0.01 넘게 파고든다.
  world.integrationParameters.contact_natural_frequency = 60;

  const fixedBox = (half: Vec3, position: Vec3, rotation: Quat = IDENTITY): void => {
    world.createCollider(
      rapier.ColliderDesc.cuboid(half[0], half[1], half[2])
        .setTranslation(position[0], position[1], position[2])
        .setRotation({ x: rotation[0], y: rotation[1], z: rotation[2], w: rotation[3] })
        .setFriction(0.3)
        .setContactSkin(WALL_SKIN),
    );
  };
  const sideHalf = APO_IN * Math.tan(Math.PI / walls) + 0.03;
  for (const wall of santongWallPoses(APO_IN + WALL_HALF_THICK)) {
    fixedBox([sideHalf, HALF_IN + 0.2, WALL_HALF_THICK], [wall.x, 0, wall.z], aboutY(wall.yaw));
  }
  const lid = APO_IN + 0.15;
  fixedBox([lid, 0.1, lid], [0, -HALF_IN - 0.1, 0]);
  // 윗판은 구멍 둘레 네 조각이다. 구멍은 마개로 덮어 두고 고른 막대만 지나간다.
  const plateHalf = capOffset / 2;
  const plateY = HALF_IN + plateHalf;
  const [holeX, holeZ] = [hole[0] / 2, hole[1] / 2];
  const restX = (lid - holeX) / 2;
  const restZ = (lid - holeZ) / 2;
  for (const sign of [-1, 1]) {
    fixedBox([restX, plateHalf, lid], [sign * (holeX + restX), plateY, 0]);
    fixedBox([holeX, plateHalf, restZ], [0, plateY, sign * (holeZ + restZ)]);
  }
  fixedBox([lid, CAP_HALF, lid], [0, HALF_IN + capOffset + CAP_HALF, 0]);

  const bodies = Array.from({ length: STICK_COUNT }, (_, index) => {
    const { position, rotation } = spawnPose(index, random);
    const body = world.createRigidBody(
      rapier.RigidBodyDesc.dynamic()
        .setTranslation(position[0], position[1], position[2])
        .setRotation({ x: rotation[0], y: rotation[1], z: rotation[2], w: rotation[3] })
        .setLinearDamping(0.4)
        .setAngularDamping(0.6)
        .setCcdEnabled(true),
    );
    const collider = world.createCollider(
      rapier.ColliderDesc.cuboid(STICK_HALF.x, STICK_HALF.y, STICK_HALF.z).setDensity(0.6).setFriction(0.35).setRestitution(0.05),
      body,
    );
    return { body, collider };
  });
  const stick = (index: number) => {
    const found = bodies[index];
    if (found === undefined) throw new Error(`santong: no stick ${index}`);
    return found;
  };

  const normals = santongWallPoses(1);
  /** 여러 막대가 한꺼번에 눌러 축 끝이 벽을 넘은 막대를 넘은 만큼 안으로 옮긴다. */
  const keepInside = (): void => {
    for (const { body } of bodies) {
      if (!body.isDynamic()) continue;
      const at = body.translation();
      const r = body.rotation();
      const reach = rotate([0, STICK_HALF.y, 0], [r.x, r.y, r.z, r.w]);
      let [x, z] = [at.x, at.z];
      for (const normal of normals) {
        const over = x * normal.x + z * normal.z + Math.abs(reach[0] * normal.x + reach[2] * normal.z) - AXIS_LIMIT;
        if (over > 0) {
          x -= normal.x * over;
          z -= normal.z * over;
        }
      }
      if (x !== at.x || z !== at.z) body.setTranslation({ x, y: at.y, z }, true);
    }
  };

  return {
    setGravity(gravity) {
      world.gravity = { x: gravity[0], y: gravity[1], z: gravity[2] };
    },
    step() {
      for (let sub = 0; sub < SUBSTEPS; sub += 1) {
        world.step();
        keepInside();
      }
    },
    pose(index) {
      const t = stick(index).body.translation();
      const r = stick(index).body.rotation();
      return { position: [t.x, t.y, t.z], rotation: [r.x, r.y, r.z, r.w] };
    },
    take(index) {
      stick(index).body.setBodyType(rapier.RigidBodyType.KinematicPositionBased, true);
      // 끌려 나오는 막대가 옆 막대를 벽으로 밀어붙여 뚫게 하지 않는다.
      stick(index).collider.setSensor(true);
    },
    drive(index, { position, rotation }) {
      stick(index).body.setNextKinematicTranslation({ x: position[0], y: position[1], z: position[2] });
      stick(index).body.setNextKinematicRotation({ x: rotation[0], y: rotation[1], z: rotation[2], w: rotation[3] });
    },
    dispose: () => world.free(),
  };
}

type Point = [number, number, number];

/** 막대를 양 끝 두 점으로 본다. 두 점은 길이만큼 떨어지고 통 안에 갇히며 옆 막대와는 용수철로 서로 민다. */
interface SpringStick {
  ends: [Point, Point];
  velocity: [Point, Point];
  roll: number;
  held: StickPose | null;
}

const SPRING_STIFFNESS = 900;
const SPRING_GAP = 0.07;
const SPRING_WALL = APO_IN - 0.045;
const SPRING_HEIGHT = HALF_IN - 0.01;

function createSpringEngine(random: RandomFn): StickEngine {
  const normals = santongWallPoses(1);
  let gravity: Vec3 = [0, -GRAVITY, 0];

  const keepInside = (point: Point): void => {
    for (const { x, z } of normals) {
      const over = point[0] * x + point[2] * z - SPRING_WALL;
      if (over > 0) {
        point[0] -= x * over;
        point[2] -= z * over;
      }
    }
    point[1] = Math.min(Math.max(point[1], -SPRING_HEIGHT), SPRING_HEIGHT);
  };

  const sticks = Array.from({ length: STICK_COUNT }, (_, index): SpringStick => {
    const { position, rotation } = spawnPose(index, random);
    const reach = rotate([0, STICK_HALF.y, 0], rotation);
    const ends: [Point, Point] = [
      [position[0] - reach[0], position[1] - reach[1], position[2] - reach[2]],
      [position[0] + reach[0], position[1] + reach[1], position[2] + reach[2]],
    ];
    ends.forEach(keepInside);
    return { ends, velocity: [[0, 0, 0], [0, 0, 0]], roll: random() * Math.PI, held: null };
  });
  const stick = (index: number): SpringStick => {
    const found = sticks[index];
    if (found === undefined) throw new Error(`santong: no stick ${index}`);
    return found;
  };

  const pushApart = (dt: number): void => {
    for (let i = 0; i < sticks.length; i += 1) {
      for (let j = i + 1; j < sticks.length; j += 1) {
        const a = stick(i);
        const b = stick(j);
        if (a.held !== null || b.held !== null) continue;
        for (const end of [0, 1] as const) {
          const dx = a.ends[end][0] - b.ends[end][0];
          const dz = a.ends[end][2] - b.ends[end][2];
          const distance = Math.hypot(dx, dz);
          if (distance >= SPRING_GAP || distance < 1e-6) continue;
          const kick = (SPRING_STIFFNESS * (SPRING_GAP - distance) * dt) / distance;
          a.velocity[end][0] += dx * kick;
          a.velocity[end][2] += dz * kick;
          b.velocity[end][0] -= dx * kick;
          b.velocity[end][2] -= dz * kick;
        }
      }
    }
  };

  const move = (item: SpringStick, dt: number): void => {
    const before = item.ends.map((end) => [...end]) as [Point, Point];
    const drag = Math.exp(-1.2 * dt);
    for (const end of [0, 1] as const) {
      for (const axis of [0, 1, 2] as const) {
        item.velocity[end][axis] = (item.velocity[end][axis] + gravity[axis] * dt) * drag;
        item.ends[end][axis] += item.velocity[end][axis] * dt;
      }
    }
    const [low, high] = item.ends;
    for (let pass = 0; pass < 4; pass += 1) {
      const d: Vec3 = [high[0] - low[0], high[1] - low[1], high[2] - low[2]];
      const length = Math.hypot(...d) || 1;
      const fix = (length - STICK_HALF.y * 2) / length / 2;
      for (const axis of [0, 1, 2] as const) {
        low[axis] += d[axis] * fix;
        high[axis] -= d[axis] * fix;
      }
      keepInside(low);
      keepInside(high);
    }
    for (const end of [0, 1] as const) {
      for (const axis of [0, 1, 2] as const) item.velocity[end][axis] = (item.ends[end][axis] - before[end][axis]) / dt;
    }
  };

  return {
    setGravity(next) {
      gravity = next;
    },
    step() {
      const dt = FIXED_STEP / SUBSTEPS;
      for (let sub = 0; sub < SUBSTEPS; sub += 1) {
        pushApart(dt);
        for (const item of sticks) if (item.held === null) move(item, dt);
      }
    },
    pose(index) {
      const item = stick(index);
      if (item.held !== null) return item.held;
      const [low, high] = item.ends;
      const d: Vec3 = [high[0] - low[0], high[1] - low[1], high[2] - low[2]];
      const length = Math.hypot(...d) || 1;
      return {
        position: [(low[0] + high[0]) / 2, (low[1] + high[1]) / 2, (low[2] + high[2]) / 2],
        rotation: multiply(fromUp([d[0] / length, d[1] / length, d[2] / length]), aboutY(item.roll)),
      };
    },
    take(index) {
      stick(index).held = this.pose(index);
    },
    drive(index, pose) {
      stick(index).held = pose;
    },
    dispose() {},
  };
}

interface SantongFlip {
  t0: number;
  exitAt: number;
  openAt: number;
  /** 고른 막대의 차례다. 아직 고르지 않았으면 null 이다. */
  picked: number | null;
  pickedAt: number;
  from: StickPose;
}

export interface SantongSim {
  readonly engine: StickEngine;
  /** 흔드는 세기와 좌우 기울기(도)다. `liveTilt` 는 기울기를 늦게 따라간다. */
  shake: { tilt: number; strength: number; liveTilt: number; phase: number };
  /** 쥔 손의 자세다. 통과 막대가 함께 돈다. */
  hand: StickPose;
  flip: SantongFlip | null;
  accumulator: number;
}

/** `rapier` 는 `init()` 을 마친 모듈이다. null 이면 용수철 판을 쓴다. */
export function createSantongSim(options: { rapier: RapierModule | null; random: RandomFn }): SantongSim {
  return {
    engine: options.rapier === null ? createSpringEngine(options.random) : createRapierEngine(options.rapier, options.random),
    shake: { tilt: 0, strength: 0, liveTilt: 0, phase: 0 },
    hand: { position: [0, 0, 0], rotation: IDENTITY },
    flip: null,
    accumulator: 0,
  };
}

export function setSantongShake(sim: SantongSim, sample: { tilt: number; strength: number }): void {
  if (sim.flip !== null) return;
  sim.shake.tilt = Number.isFinite(sample.tilt) ? sample.tilt : 0;
  sim.shake.strength = Number.isFinite(sample.strength) ? clamp01(sample.strength) : 0;
}

/** 뒤집기를 시작한다. 이미 뒤집는 중이면 처음 정한 시각을 그대로 낸다. */
export function startSantongFlip(sim: SantongSim, t0: number): { exitAt: number; openAt: number } {
  if (sim.flip === null) {
    sim.shake.strength = 0;
    sim.flip = { t0, exitAt: t0 + EXIT_AT_MS, openAt: t0 + OPEN_AT_MS, picked: null, pickedAt: t0, from: sim.hand };
  }
  return { exitAt: sim.flip.exitAt, openAt: sim.flip.openAt };
}

/** 통 기울기와 손목 꺾임이다. 뒤집기는 x 축으로 반 바퀴 돈다. */
function poseHand(sim: SantongSim, now: number, dt: number): void {
  const { shake, flip } = sim;
  shake.liveTilt += (shake.tilt - shake.liveTilt) * (1 - Math.exp(-dt / 120));
  shake.phase += (dt / 1000) * (6 + 8 * shake.strength) * Math.PI * 2;
  const wrist = shake.strength * 0.12 * Math.sin(shake.phase);
  const turned = flip === null ? 0 : (now - flip.t0) / FLIP_MS;
  const pitch = (GRIP_PITCH_DEG * Math.PI) / 180 + Math.PI * easeInOut(turned) + wrist;
  const roll = ((-shake.liveTilt * Math.PI) / 180) * (1 - easeOut(turned));
  const rotation = multiply(aboutX(pitch), aboutZ(roll));
  sim.hand = { position: [0, HAND_LIFT * easeInOut(turned), 0], rotation };
  const [x, y, z] = rotate([0, -GRAVITY, 0], conjugate(rotation));
  // 흔드는 동안 손목 꺾임의 관성을 옆으로 준다.
  sim.engine.setGravity([x + shake.strength * GRAVITY * 0.8 * Math.cos(shake.phase), y, z]);
}

/** 윗끝이 구멍에 가장 가까운 막대다. `allowFar` 가 아니면 구멍에 닿은 막대만 고른다. */
function nearestToHole(engine: StickEngine, allowFar: boolean): number | null {
  let nearest: number | null = null;
  let best = allowFar ? Number.POSITIVE_INFINITY : HOLE_TOUCH;
  for (let index = 0; index < STICK_COUNT; index += 1) {
    const { position, rotation } = engine.pose(index);
    const tip = rotate([0, STICK_HALF.y, 0], rotation);
    const distance = Math.hypot(position[0] + tip[0], position[1] + tip[1] - HALF_IN, position[2] + tip[2]);
    if (distance < best) {
      best = distance;
      nearest = index;
    }
  }
  return nearest;
}

/** 고른 막대의 자리다. `exitAt` 에 윗끝이 구멍을 지나고 `openAt` 에 다 나온다. */
function pickedPose(flip: SantongFlip, now: number): StickPose {
  if (now >= flip.exitAt) {
    const k = easeOut((now - flip.exitAt) / (flip.openAt - flip.exitAt));
    return { position: [0, EXIT_Y + PROTRUDE * k, 0], rotation: IDENTITY };
  }
  const k = easeInOut((now - flip.pickedAt) / Math.max(flip.exitAt - flip.pickedAt, 1));
  const { position, rotation } = flip.from;
  return {
    position: [lerp(position[0], 0, k), lerp(position[1], EXIT_Y, k), lerp(position[2], 0, k)],
    rotation: blend(rotation, IDENTITY, Math.min(k * 1.4, 1)),
  };
}

/** 한 프레임을 돌린다. `now` 는 `startSantongFlip` 의 `t0` 와 같은 시계(ms), `dt` 는 지난 프레임과의 간격(ms)이다. */
export function advanceSantongSim(sim: SantongSim, now: number, dt: number): void {
  poseHand(sim, now, dt);
  const { engine, flip } = sim;
  if (flip !== null) {
    if (flip.picked === null && now - flip.t0 >= PICK_FROM_MS) {
      const index = nearestToHole(engine, now - flip.t0 >= PICK_DEADLINE_MS);
      if (index !== null) {
        flip.picked = index;
        flip.pickedAt = now;
        flip.from = engine.pose(index);
        engine.take(index);
      }
    }
    if (flip.picked !== null) engine.drive(flip.picked, pickedPose(flip, now));
  }

  sim.accumulator += dt / 1000;
  let steps = 0;
  while (sim.accumulator >= FIXED_STEP && steps < MAX_STEPS) {
    engine.step();
    sim.accumulator -= FIXED_STEP;
    steps += 1;
  }
  if (steps === MAX_STEPS) sim.accumulator = 0;
}

/** 지금 프레임에 그릴 막대 자리다. 고른 막대는 물리 걸음을 기다리지 않고 시각에 맞는 자리를 낸다. */
export function santongStickPoses(sim: SantongSim, now: number): StickPose[] {
  return Array.from({ length: STICK_COUNT }, (_, index) =>
    sim.flip !== null && sim.flip.picked === index ? pickedPose(sim.flip, now) : sim.engine.pose(index),
  );
}
