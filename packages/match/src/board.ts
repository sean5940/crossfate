/**
 * 여러 사람과 본 궁합을 한자리에 모아 갈래마다 누구와 가장 잘 맞는지 고른다.
 * 점수와 등수는 내지 않는다. 화면이 순위를 보이지 않게 하려는 것이다.
 */
import type { MatchReading, MatchVerdict } from "./index";
import { matchTier } from "./score";

/** 좋고 나쁨을 말하는 다섯 갈래다. 맥락만 말하는 M6 은 없다. */
export type BoardAxis = "M1" | "M2" | "M3" | "M4" | "M5";

export interface BoardReading {
  /** 궁합 아이디 */
  id: string;
  /** 궁합을 본 시각(ISO) */
  createdAt: string;
  reading: MatchReading;
}

export interface BoardSlot {
  axis: BoardAxis;
  /** 가장 잘 맞는 궁합의 아이디다. 같은 값이면 여럿이고 가장 큰 값도 낮으면 비어 있다. */
  ids: string[];
}

export interface BoardLine {
  /** `fit` 은 잘 맞는 갈래, `closest` 는 잘 맞는 갈래가 없을 때 그중 가장 가까운 갈래다. */
  kind: "fit" | "closest";
  axis: BoardAxis;
}

export interface BoardPick {
  slots: BoardSlot[];
  /** 궁합 아이디마다 한 줄이다. */
  lines: Record<string, BoardLine>;
}

/** 자리를 놓는 차례다. 사람이 늘어도 바뀌지 않는다. */
const SLOT_ORDER: readonly BoardAxis[] = ["M2", "M5", "M3", "M4", "M1"];
/** 높게 나오는 일이 드문 갈래부터다. 앞의 것이 그 사람만의 이야기에 가깝다. */
const RARE_FIRST: readonly BoardAxis[] = ["M1", "M5", "M3", "M2", "M4"];
/** M1 은 서로 다를수록 높아 「가깝다」 고 말할 수 없다. */
const CLOSEST_ORDER: readonly BoardAxis[] = ["M5", "M3", "M2", "M4"];

function verdictOf(item: BoardReading, axis: BoardAxis): MatchVerdict {
  return item.reading.verdicts.find((v) => v.def.id === axis)!;
}

const valueOf = (item: BoardReading, axis: BoardAxis) => verdictOf(item, axis).verdict.average;
const tierOf = (item: BoardReading, axis: BoardAxis) => matchTier(verdictOf(item, axis));

function lineOf(item: BoardReading): BoardLine {
  const fit = RARE_FIRST.find((axis) => tierOf(item, axis) === "high");
  if (fit) return { kind: "fit", axis: fit };
  const top = Math.max(...CLOSEST_ORDER.map((axis) => valueOf(item, axis)));
  return { kind: "closest", axis: CLOSEST_ORDER.find((axis) => valueOf(item, axis) === top)! };
}

/** 최근에 본 궁합이 먼저다. 같은 시각이면 저장소와 같이 아이디가 큰 것이 먼저다. */
function newestFirst(a: BoardReading, b: BoardReading): number {
  if (a.createdAt !== b.createdAt) return a.createdAt < b.createdAt ? 1 : -1;
  return a.id === b.id ? 0 : a.id < b.id ? 1 : -1;
}

/**
 * 갈래마다 가장 잘 맞는 사람과 사람마다의 한 줄을 고른다.
 * 한 사람뿐이면 견줄 사람이 없어 그 사람과 잘 맞는 갈래만 낸다. 넘긴 차례는 답을 바꾸지 않는다.
 */
export function pickBoard(readings: readonly BoardReading[]): BoardPick {
  const lines = Object.fromEntries(readings.map((item) => [item.id, lineOf(item)]));
  const [only] = readings;
  if (only === undefined) return { slots: [], lines };
  if (readings.length === 1) {
    const high = SLOT_ORDER.filter((axis) => tierOf(only, axis) === "high");
    const axes = high.length > 0 ? high : [lineOf(only).axis];
    return { slots: axes.map((axis) => ({ axis, ids: [only.id] })), lines };
  }

  const firsts = SLOT_ORDER.map((axis) => {
    const top = Math.max(...readings.map((item) => valueOf(item, axis)));
    return readings.filter((item) => valueOf(item, axis) === top && tierOf(item, axis) !== "low");
  });
  const wins = new Map<string, number>();
  for (const item of firsts.flat()) wins.set(item.id, (wins.get(item.id) ?? 0) + 1);
  return {
    // 여러 자리에 드는 사람은 뒤로 보낸다. 이름이 셋까지만 보여 앞에 두면 한 자리뿐인 사람이 가려진다.
    slots: SLOT_ORDER.map((axis, i) => ({
      axis,
      ids: firsts[i]!.sort((a, b) => wins.get(a.id)! - wins.get(b.id)! || newestFirst(a, b)).map((item) => item.id),
    })),
    lines,
  };
}
