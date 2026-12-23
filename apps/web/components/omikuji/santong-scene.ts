/**
 * 산통 장면의 확정 상수와 브라우저 없이 도는 뽑기 검사다(ADR-0078 2.8·6절).
 * 장면(`box-3d/scene.ts`)과 물리(`box-3d/santong-physics.ts`)가 이 상수를 읽는다.
 * 물리와 Rapier 는 `simulateDraw` 안에서만 동적으로 불러 첫 화면 묶음에 싣지 않는다.
 */
export const SANTONG_SCENE = {
  model: "/omikuji/santong/santong.glb",
  boxNode: "Santong",
  woodMaterial: "SantongWood",
  stickNode: "Stick",
  glyphNode: "Glyphs",
  box: { H: 2.2, HOLE: [0, 1.1, 0], APO_IN: 0.43, HALF_IN: 1.03, CAP: 0.022 },
  stick: { L: 1.7, glyphStart: 0.085, glyphGap: 0.074 },
  rapier: { walls: 14, hole: [0.13, 0.07], capOffset: 0.07, penetrationCap: 0.13, spawnRadius: 0.33 },
  fallback: {
    still: "/omikuji/santong/santong.webp",
    top: "/omikuji/santong/santong-top.webp",
    stick: "/omikuji/santong/sangaji.webp",
  },
} as const;

interface SimPose {
  /** 가운데 자리(x, y, z)다. */
  position: readonly [number, number, number];
  /** 방향 쿼터니언(x, y, z, w)이다. */
  rotation: readonly [number, number, number, number];
}

/** 어느 한 순간의 막대 자리와 통 자세다. 모두 장면 좌표다. */
export interface OmikujiSimState {
  sticks: readonly SimPose[];
  box: SimPose;
}

const DIGITS = ["", "일", "이", "삼", "사", "오", "육", "칠", "팔", "구"] as const;

/** 막대에 새기는 세로 글자다(15 면 `제십오첨`). 1~100 을 받는다. */
export function stickGlyphText(no: number): string {
  if (no === 100) return "제백첨";
  const tens = Math.floor(no / 10);
  const tensText = tens === 0 ? "" : `${tens === 1 ? "" : DIGITS[tens]}십`;
  return `제${tensText}${DIGITS[no % 10]}첨`;
}

type Point = [number, number, number];

/** 쿼터니언으로 벡터를 돌린다. */
function turn(v: SimPose["position"], [x, y, z, w]: SimPose["rotation"]): Point {
  const tx = 2 * (y * v[2] - z * v[1]);
  const ty = 2 * (z * v[0] - x * v[2]);
  const tz = 2 * (x * v[1] - y * v[0]);
  return [v[0] + w * tx + y * tz - z * ty, v[1] + w * ty + z * tx - x * tz, v[2] + w * tz + x * ty - y * tx];
}

type StickPlace = "inside" | "out" | "escaped";

/** 막대 축의 양 끝을 통 좌표로 옮겨 통 안인지, 윗구멍으로 나왔는지, 벽을 뚫었는지 가른다. */
function stickPlace(stick: SimPose, box: SimPose): StickPlace {
  const { APO_IN, H, HALF_IN } = SANTONG_SCENE.box;
  const { hole, penetrationCap, walls } = SANTONG_SCENE.rapier;
  const inverse = [-box.rotation[0], -box.rotation[1], -box.rotation[2], box.rotation[3]] as const;
  const [low, high] = [-1, 1]
    .map((side): Point => {
      const reach = turn([0, (side * SANTONG_SCENE.stick.L) / 2, 0], stick.rotation);
      const at = [0, 1, 2].map((axis) => (stick.position[axis] ?? 0) + (reach[axis] ?? 0) - (box.position[axis] ?? 0));
      return turn([at[0] ?? 0, at[1] ?? 0, at[2] ?? 0], inverse);
    })
    .sort((a, b) => a[1] - b[1]) as [Point, Point];

  const withinWalls = (point: Point): boolean =>
    Array.from({ length: walls }, (_, side) => (side * Math.PI * 2) / walls).every(
      (angle) => point[0] * Math.sin(angle) + point[2] * Math.cos(angle) <= APO_IN,
    );
  const limit = HALF_IN + penetrationCap;
  if (!withinWalls(low) || low[1] < -limit || low[1] > limit) return "escaped";
  if (high[1] <= limit) return withinWalls(high) ? "inside" : "escaped";
  // 윗끝이 통 위에 있으면 윗판을 지나는 자리가 구멍 안이어야 한다.
  const k = (H / 2 - low[1]) / (high[1] - low[1]);
  const crossX = low[0] + (high[0] - low[0]) * k;
  const crossZ = low[2] + (high[2] - low[2]) * k;
  return Math.abs(crossX) <= hole[0] / 2 && Math.abs(crossZ) <= hole[1] / 2 ? "out" : "escaped";
}

/** 옆벽·바닥·윗판을 뚫고 나간 막대 수다. 윗구멍으로 나온 막대는 세지 않는다. */
export function escapedSticks(state: OmikujiSimState): number {
  return state.sticks.filter((stick) => stickPlace(stick, state.box) === "escaped").length;
}

/** seed 하나로 0 이상 1 미만 난수를 잇는다. 브라우저 없이 도는 뽑기 검사만 쓴다. */
function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FRAME_MS = 1000 / 60;
const SHAKE_MS = 1500;
/** 막대가 다 나온 뒤 남은 막대가 가라앉는 모습까지 본다. */
const REST_MS = 500;

/**
 * 뽑기 한 번을 화면과 같은 물리로 끝까지 돌린다.
 * `sticksOut` 은 끝났을 때 윗구멍으로 나온 막대 수, `escaped` 는 도는 동안 한 프레임이라도 통을 뚫은 막대 수다.
 */
export async function simulateDraw(input: {
  engine: "rapier" | "spring";
  seed: number;
  action?: "shake" | "hold";
}): Promise<{ sticksOut: number; escaped: number }> {
  const physics = await import("./box-3d/santong-physics");
  let rapier: Parameters<typeof physics.createSantongSim>[0]["rapier"] = null;
  if (input.engine === "rapier") {
    rapier = (await import("@dimforge/rapier3d-compat")).default;
    await rapier.init();
  }
  const random = seededRandom(input.seed);
  const sim = physics.createSantongSim({ rapier, random });
  const box: SimPose = { position: [0, 0, 0], rotation: [0, 0, 0, 1] };
  const escaped = new Set<number>();
  let sticks: SimPose[] = [];
  try {
    let now = 0;
    let endAt = Number.POSITIVE_INFINITY;
    let sample = { tilt: 0, strength: 0 };
    for (let frame = 0; now < endAt; frame += 1) {
      now = frame * FRAME_MS;
      if (now >= SHAKE_MS) {
        if (sim.flip === null) endAt = physics.startSantongFlip(sim, now).openAt + REST_MS;
      } else {
        if (input.action === "hold") {
          // 꾹 누르기는 게이지가 차는 만큼 세지고 좌우로 고르게 흔든다.
          const strength = now / SHAKE_MS;
          sample = { tilt: 8 * strength * Math.sin(now / 60), strength };
        } else if (frame % 6 === 0) {
          // 흔들기는 0.1초마다 세기와 방향이 바뀐다.
          const strength = random();
          sample = { tilt: (random() < 0.5 ? -1 : 1) * (3 + 11 * strength), strength };
        }
        physics.setSantongShake(sim, sample);
      }
      physics.advanceSantongSim(sim, now, FRAME_MS);
      sticks = physics.santongStickPoses(sim, now);
      sticks.forEach((stick, index) => {
        if (stickPlace(stick, box) === "escaped") escaped.add(index);
      });
    }
  } finally {
    sim.engine.dispose();
  }
  return { sticksOut: sticks.filter((stick) => stickPlace(stick, box) === "out").length, escaped: escaped.size };
}
