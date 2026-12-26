/**
 * 총평에서 먼저 말할 두 갈래를 고른다. 하나는 제일 잘 맞는 갈래, 하나는 맞춰 볼 갈래다.
 * 문장은 서술 레이어에 있다. 친구 궁합판의 한 줄도 `pickFit` 을 써서 두 화면이 같은 갈래를 말한다.
 */
import type { MatchVerdict } from "./index";
import { matchTier } from "./score";

/** 좋고 나쁨을 말하는 다섯 갈래다. 맥락만 말하는 M6 은 없다. */
export type BoardAxis = "M1" | "M2" | "M3" | "M4" | "M5";
/** M1 은 서로 다를수록 높아 「가깝다」 고 말할 수 없다. */
export type ClosestAxis = Exclude<BoardAxis, "M1">;

/** 값이 같을 때만 쓰는 차례다. 잘 맞는 일이 드문 갈래부터다. */
export const TIE_ORDER: readonly BoardAxis[] = ["M5", "M1", "M4", "M3", "M2"];
/** 잘 맞는 갈래가 없을 때 견주는 갈래다. 값이 같으면 앞의 것을 고른다. */
export const CLOSEST_ORDER: readonly ClosestAxis[] = ["M5", "M3", "M2", "M4"];

/** 둘이 함께 선 쪽이거나 서로 정반대다. 한 사람이라도 가운데면 `any` 다. */
export type LeadSide = "positive" | "negative" | "opposite" | "any";

export type LeadFit =
  /** 잘 맞는 갈래. */
  | { kind: "fit"; axis: BoardAxis; side: LeadSide }
  /** 잘 맞는 갈래가 없을 때 그 가운데 가장 가까운 갈래. */
  | { kind: "best"; axis: ClosestAxis };

export type LeadWork =
  /** 부딪히는 갈래. */
  | { kind: "clash"; axis: BoardAxis; side: LeadSide }
  /** 부딪히는 갈래가 없을 때 값이 가장 작은 갈래. */
  | { kind: "work"; axis: BoardAxis }
  /** 다섯이 모두 잘 맞아 맞춰 볼 것이 없다. */
  | { kind: "allFit" };

export interface MatchLead {
  fit: LeadFit;
  work: LeadWork;
}

const idOf = (item: MatchVerdict) => item.def.id as BoardAxis;
const inTieOrder = (items: readonly MatchVerdict[]) =>
  [...items].sort((a, b) => TIE_ORDER.indexOf(idOf(a)) - TIE_ORDER.indexOf(idOf(b)));

function leadSide([a, b]: MatchVerdict["sides"]): LeadSide {
  if (a === "middle" || b === "middle") return "any";
  return a === b ? a : "opposite";
}

/** 두 사람이 제일 잘 맞는 갈래다. 잘 맞는 갈래가 하나도 없으면 M1 을 뺀 넷 가운데 가장 가까운 것이다. */
export function pickFit(verdicts: readonly MatchVerdict[]): LeadFit {
  const [high] = inTieOrder(verdicts.filter((v) => matchTier(v) === "high")).sort((a, b) => b.fit - a.fit);
  if (high) return { kind: "fit", axis: idOf(high), side: leadSide(high.sides) };
  const valueOf = (axis: ClosestAxis) => verdicts.find((v) => v.def.id === axis)!.fit;
  return { kind: "best", axis: CLOSEST_ORDER.reduce((best, next) => (valueOf(next) > valueOf(best) ? next : best)) };
}

export function pickLead(verdicts: readonly MatchVerdict[]): MatchLead {
  const fit = pickFit(verdicts);
  // 같은 갈래를 두 번 말하지 않고 잘 맞는 갈래를 맞춰 보라고도 하지 않는다.
  const rest = inTieOrder(verdicts.filter((v) => v.scored && v.def.id !== fit.axis && matchTier(v) !== "high")).sort(
    (a, b) => a.fit - b.fit,
  );
  const low = rest.find((v) => matchTier(v) === "low");
  if (low) return { fit, work: { kind: "clash", axis: idOf(low), side: leadSide(low.sides) } };
  return { fit, work: rest[0] ? { kind: "work", axis: idOf(rest[0]) } : { kind: "allFit" } };
}
