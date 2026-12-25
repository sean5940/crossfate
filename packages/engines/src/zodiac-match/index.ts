/**
 * 두 띠를 옛 표가 무엇이라 부르는지 찾는다. 하위 경로 `@crossfate/engines/zodiac-match` 로 부른다.
 * 띠 번호는 지지 차례다. 0 이 쥐, 11 이 돼지다. 점수나 등급은 매기지 않는다.
 */
import { BRANCHES } from "../saju/ganzhi";
import { isWonjinPair } from "../sinsal/find";

/** 육합, 삼합의 둘, 방합, 충, 원진, 해, 형, 파, 같은 띠다. */
export type ZodiacTie = "yukhap" | "samhap" | "banghap" | "chung" | "wonjin" | "hae" | "hyeong" | "pa" | "same";

/** `tiesOf` 가 이름을 내는 차례다. 표의 칸에는 맨 앞의 이름을 쓴다. */
export const ZODIAC_TIES = ["yukhap", "samhap", "banghap", "chung", "wonjin", "hae", "hyeong", "pa", "same"] as const satisfies readonly ZodiacTie[];

type Pair = readonly [number, number];

export const YUKHAP_PAIRS: readonly Pair[] = [[0, 1], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7]];
const HAE_PAIRS: readonly Pair[] = [[0, 7], [1, 6], [2, 5], [3, 4], [8, 11], [9, 10]];
const HYEONG_PAIRS: readonly Pair[] = [[0, 3], [2, 5], [5, 8], [2, 8], [1, 10], [7, 10], [1, 7]];
const PA_PAIRS: readonly Pair[] = [[0, 9], [1, 4], [2, 11], [3, 6], [5, 8], [7, 10]];
/** 이 둘의 파는 요즘 표에만 있다. 옛 책은 육합이라 파로 치지 않는다고 적었다. */
const MODERN_PA_PAIRS: readonly Pair[] = [[2, 11], [5, 8]];
/** 용·말·닭·돼지는 같은 글자끼리도 형이다. */
const SELF_HYEONG: readonly number[] = [4, 6, 9, 11];

const inPairs = (pairs: readonly Pair[], a: number, b: number): boolean => pairs.some(([x, y]) => (x === a && y === b) || (x === b && y === a));

function branchName(branch: number) {
  const name = BRANCHES[branch];
  if (name === undefined) throw new RangeError(`지지 번호가 아니다: ${branch}`);
  return name;
}

/** 돼지·쥐·소가 겨울이고 거기서 세 띠씩 봄·여름·가을이다. */
const seasonOf = (branch: number): number => Math.floor(((branch + 1) % 12) / 3);

/** 상대가 나보다 몇 살 아래인가다. 위로는 `12 - 값` 이다. */
export function gapOf(a: number, b: number): number {
  return (b - a + 12) % 12;
}

/** 두 띠에 붙은 이름이다. `a` 와 `b` 를 바꿔도 같다. 이름이 없으면 빈 목록이다. */
export function tiesOf(a: number, b: number): readonly ZodiacTie[] {
  const [first, second] = [branchName(a), branchName(b)];
  if (a === b) return SELF_HYEONG.includes(a) ? ["same", "hyeong"] : ["same"];
  const gap = gapOf(a, b);
  const has: Readonly<Record<ZodiacTie, boolean>> = {
    yukhap: inPairs(YUKHAP_PAIRS, a, b),
    samhap: gap === 4 || gap === 8,
    banghap: seasonOf(a) === seasonOf(b),
    chung: gap === 6,
    wonjin: isWonjinPair(first, second),
    hae: inPairs(HAE_PAIRS, a, b),
    hyeong: inPairs(HYEONG_PAIRS, a, b),
    pa: inPairs(PA_PAIRS, a, b),
    same: false,
  };
  return ZODIAC_TIES.filter((tie) => has[tie]);
}

/** 파가 옛 책의 것인지 요즘 표의 것인지다. 파가 아니면 null 이다. */
export function paOf(a: number, b: number): "old" | "modern" | null {
  if (!inPairs(PA_PAIRS, a, b)) return null;
  return inPairs(MODERN_PA_PAIRS, a, b) ? "modern" : "old";
}

/** 궁합의 좋은 이름은 육합과 삼합 둘이다. 방합을 궁합의 좋은 이름으로 쓴 옛 책은 찾지 못했다. */
export type TieSide = "good" | "neighbor" | "bad" | "same";

export function sideOf(tie: ZodiacTie): TieSide {
  if (tie === "yukhap" || tie === "samhap") return "good";
  if (tie === "banghap") return "neighbor";
  return tie === "same" ? "same" : "bad";
}

/** 화면에서 가장 크게 적는 판정이다. 글은 화면이 언어마다 갖는다. */
export type ZodiacVerdict =
  | "yukhap_mixed"
  | "yukhap"
  | "samhap"
  | "banghap_hae"
  | "banghap"
  | "chung"
  | "wonjin"
  | "hyeong"
  | "pa"
  | "hae"
  | "none"
  | "same_hyeong"
  | "same";

export function verdictOf(a: number, b: number): ZodiacVerdict {
  const ties = tiesOf(a, b);
  const has = (tie: ZodiacTie) => ties.includes(tie);
  if (has("same")) return has("hyeong") ? "same_hyeong" : "same";
  if (has("yukhap")) return has("hyeong") || has("pa") ? "yukhap_mixed" : "yukhap";
  if (has("samhap")) return "samhap";
  if (has("banghap")) return has("hae") ? "banghap_hae" : "banghap";
  // 형과 해가 함께인 호랑이·뱀, 형과 파가 함께인 양·개는 형을 앞세운다.
  return (["chung", "wonjin", "hyeong", "pa", "hae"] as const).find(has) ?? "none";
}

/** 두 띠 사이의 실 모양이다. */
export type ThreadBase = "knot" | "braid" | "parallel" | "taut" | "tangle" | "meet" | "slack" | "spool";
/** 실에 덧붙는 표시다. 형은 보풀, 파는 풀린 고리, 해는 가로지르는 실, 같은 띠의 형은 꼬인 고리다. */
export type ThreadMark = "fuzz" | "loose" | "cross" | "curl";

export interface ZodiacThread {
  base: ThreadBase;
  marks: readonly ThreadMark[];
}

export function threadOf(a: number, b: number): ZodiacThread {
  const ties = tiesOf(a, b);
  const has = (tie: ZodiacTie) => ties.includes(tie);
  if (has("same")) return { base: "spool", marks: has("hyeong") ? ["curl"] : [] };
  const marks: ThreadMark[] = [];
  if (has("hyeong")) marks.push("fuzz");
  if (has("pa")) marks.push("loose");
  if (has("hae")) marks.push("cross");
  return { base: baseOf(has), marks };
}

function baseOf(has: (tie: ZodiacTie) => boolean): ThreadBase {
  if (has("yukhap")) return "knot";
  if (has("samhap")) return "braid";
  if (has("chung")) return "taut";
  if (has("banghap")) return "parallel";
  if (has("wonjin")) return "tangle";
  return has("hyeong") || has("hae") || has("pa") ? "meet" : "slack";
}

/** 삼합의 셋째 띠다. 두 띠가 삼합이 아니면 null 이다. */
export function thirdOf(a: number, b: number): number | null {
  const gap = gapOf(a, b);
  return gap === 4 || gap === 8 ? (a + 12 - gap) % 12 : null;
}

/** 78짝이다. 앞의 번호가 뒤의 번호보다 작거나 같다. */
export const ZODIAC_PAIRS: readonly Pair[] = Array.from({ length: 12 }, (_, a) => Array.from({ length: 12 - a }, (__, i): Pair => [a, a + i])).flat();
