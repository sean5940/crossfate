/**
 * 연인 궁합 상세 리포트.
 *
 * 무료 화면은 축마다 결론과 조언 한 줄을 준다. 여기서는 두 사람이 각각
 * 어느 쪽에 서 있는지, 그 차이가 일상에서 어떻게 드러나는지, 다툼이 났을
 * 때 무슨 말을 해야 하는지까지 적는다.
 *
 * 문장은 언어별 locales/<언어>/matchReport.json 에 있다.
 */

import type { AxisId, CrossReading } from "@crossfate/axes";
import type { AllReadings } from "@crossfate/engines";

import { copyBook } from "../copy";
import { fmt } from "../format";
import type { Locale } from "../locale";
import { matchTier, type MatchNarrative } from "../matchCopy";
import { honor } from "../matchProfile";
import { axisNames, thaiDayNames } from "../names";
import { pack } from "../packs";

export interface MatchAxisDetail {
  label: string;
  kind: string;
  /** 두 사람이 각각 어느 쪽인지. */
  stance: Array<{ name: string; side: string }>;
  /** 그 차이가 일상에서 어떻게 나타나는지. */
  daily: string;
  /** 다툼이 났을 때 할 말. */
  words: string;
  tier: "high" | "mid" | "low";
}

export interface MatchReport {
  axes: MatchAxisDetail[];
  /** 두 사람의 시기가 어떻게 맞물리는지. */
  timing: string | null;
  /** 두 사람에게 함께 맞는 것. */
  shared: { color: string; direction: string; note: string } | null;
}

/** 두 사람이 한 축에서 서 있는 자리가 어떤 관계인지. */
type Relation = "same" | "lean" | "opposite";

export interface AxisScene {
  /** 궁합 축마다 두 사람의 자리를 보여 줄 근거 축. */
  source: AxisId;
  /** 칩에 쓰는 양끝 이름. 축 정의의 이름("축적", "내재")은 내부 용어다. */
  positive: string;
  negative: string;
  /** 같은 쪽일 때, 한 사람만 가운데일 때, 반대쪽일 때 일상에서 보이는 모습. */
  daily: Record<Relation, string>;
  /** 이럴 때 할 말. 같은 쪽이면 같은 쪽끼리 놓치는 것을, 다르면 차이를 다룬다. */
  words: Record<Relation, string>;
}

/**
 * 궁합 축마다 두 사람의 자리를 보여 줄 근거 축. 언어와 상관없다.
 *
 * 예전에는 축마다 "두 사람이 갈린다"는 문장 하나만 있었다. 무료 카드에
 * "돈을 보는 눈이 같아요"가 나온 두 사람에게도 리포트에서는 "씀씀이 기준이
 * 다릅니다"가 나왔다. 이제는 두 사람의 자리를 보고 문장을 고른다.
 *
 * 근거 축은 궁합 축의 근거 가운데 카드 제목과 가장 가까운 것을 고른다.
 * 장면 문장은 무료 카드(match.json)와 같은 장면이나 조언을 되풀이하지 않는다.
 * 다를수록 좋은 자리(M1)는 같은 쪽이 아쉬운 쪽이고 반대쪽이 좋은 쪽이다.
 * 무료 카드의 판정과 방향이 어긋나지 않게 쓴다.
 */
const SCENE_SOURCES: Record<string, AxisId> = {
  M1: "A2",
  M2: "A3",
  M3: "A4",
  M4: "C4",
  M5: "B2",
  M6: "D2",
};

/** 궁합 축별 상세 장면. 근거 축과 그 언어의 문장을 묶는다. */
export function matchScenes(locale: Locale): Record<string, AxisScene> {
  const texts = pack(locale).matchReport.scenes as Record<
    string,
    Omit<AxisScene, "source">
  >;
  return Object.fromEntries(
    Object.entries(SCENE_SOURCES).map(([id, source]) => [id, { source, ...texts[id]! }]),
  );
}

type Side = "positive" | "negative" | "middle";

/** 한 사람이 한 축에서 어느 쪽에 서 있는지 본다. */
function sideOf(axisId: AxisId, c: CrossReading): Side {
  const v = c.byAxis[axisId]?.average ?? 0;
  return v > 0.3 ? "positive" : v < -0.3 ? "negative" : "middle";
}

function relationOf(a: Side, b: Side): Relation {
  if (a === b) return "same";
  if (a === "middle" || b === "middle") return "lean";
  return "opposite";
}

/** 두 사람의 대운이 어떻게 맞물리는지. */
function timingNote(
  ra: AllReadings,
  rb: AllReadings,
  nameA: string,
  nameB: string,
  locale: Locale,
): string | null {
  const t = pack(locale).matchReport;
  const la = ra.saju.raw.currentLuck;
  const lb = rb.saju.raw.currentLuck;
  if (!la || !lb) return null;

  const outward = new Set(["식신", "상관", "편재", "겁재", "비견"]);
  const aOut = outward.has(la.tenGod);
  const bOut = outward.has(lb.tenGod);

  if (aOut && bOut) return t.timingBothOut;
  if (!aOut && !bOut) return t.timingBothIn;

  // 닉네임이 없어 기본 이름을 쓴 사람에게는 높임을 붙이지 않는다.
  return fmt(t.timingMixed, {
    moving: honor(aOut ? nameA : nameB, locale),
    settling: honor(aOut ? nameB : nameA, locale),
  });
}

/** 두 사람에게 함께 맞는 색과 방향. */
function sharedItems(
  ra: AllReadings,
  rb: AllReadings,
  locale: Locale,
): MatchReport["shared"] {
  const t = pack(locale).matchReport;
  const da = ra.thai.raw.day;
  const db = rb.thai.raw.day;
  // 겹침은 엔진의 코드 값으로 가리고 화면에는 그 언어의 이름을 쓴다.
  const na = thaiDayNames(da.key, locale);
  const nb = thaiDayNames(db.key, locale);

  // 한쪽이 피해야 할 색이 다른 쪽의 행운 색이면 그건 함께 쓸 수 없다.
  // 피할 색이 둘인 요일은 "분홍·주황"처럼 가운뎃점으로 묶여 있다.
  const aBlocked = db.avoidColor.split("·").includes(da.color);
  const bBlocked = da.avoidColor.split("·").includes(db.color);
  const conflict = aBlocked || bBlocked;
  // 맞출 색은 상대가 피하지 않는 쪽의 행운 색이다. 예전에는 늘 앞사람 색을
  // 골라서 뒷사람이 피해야 할 색을 권하는 경우가 있었다. 요일 색표에
  // 두 사람이 서로의 색을 동시에 피하는 짝은 없다.
  const safe = aBlocked ? nb.color : na.color;

  // 한국어 틀은 앞말 받침을 보고 조사를 고른다. "보라과", "보라을"이 나오지 않게 한다.
  return {
    color:
      conflict ? safe
      : da.color === db.color ? na.color
      : fmt(t.pair, { a: na.color, b: nb.color }),
    direction:
      da.direction === db.direction
        ? na.direction
        : fmt(t.pair, { a: na.direction, b: nb.direction }),
    note: conflict ? fmt(t.sharedConflict, { color: safe }) : t.sharedOk,
  };
}

export function buildMatchReport(
  narratives: MatchNarrative[],
  crossA: CrossReading,
  crossB: CrossReading,
  readingsA: AllReadings,
  readingsB: AllReadings,
  nameA: string,
  nameB: string,
  locale: Locale,
): MatchReport {
  const t = pack(locale).matchReport;
  const scenes = matchScenes(locale);
  const book = copyBook(locale);
  const kinds = t.kind as Record<string, string>;

  const axes: MatchAxisDetail[] = narratives.map((n) => {
    const scene = scenes[n.item.def.id];
    // 상세 문장이 없는 축이면 첫 번째 근거 축과 축 정의의 이름으로 채운다.
    const source = scene?.source ?? n.item.def.sources[0]!;
    const axis = axisNames(source, locale);
    const sa = sideOf(source, crossA);
    const sb = sideOf(source, crossB);
    const chip = (s: Side) => (s === "middle" ? t.middle : (scene ?? axis)[s]);
    const relation = relationOf(sa, sb);

    return {
      // 무료 궁합 카드와 같은 생활어 제목을 쓴다.
      label: n.title,
      kind: kinds[n.item.def.kind] ?? "",
      stance: [
        { name: nameA, side: chip(sa) },
        { name: nameB, side: chip(sb) },
      ],
      daily: scene?.daily[relation] ?? book[source].about,
      words: scene?.words[relation] ?? n.advice,
      tier: matchTier(n.item),
    };
  });

  return {
    axes,
    timing: timingNote(readingsA, readingsB, nameA, nameB, locale),
    shared: sharedItems(readingsA, readingsB, locale),
  };
}
