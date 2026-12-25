/**
 * 네 기둥에서 신살 서른둘을 찾는다. 순수 함수이고 축 점수와 잇지 않는다.
 *
 * 이름마다 찾는 길(`ways`)이 하나 이상 있다. 해와 날처럼 어느 쪽도 앞서지 않는 길끼리 답이
 * 다르면 「갈림」 이다. 대표 표가 있는 이름은 대표 표로 답하고 다른 책의 답이 다르다는 것만 `differs` 로 알린다.
 */

import { BRANCHES, STEMS, type Branch, type Pillar, type Stem } from "../saju/ganzhi";
import {
  AMNOK,
  AMNOK_PILLARS,
  BAEKHO,
  CHACHAK,
  CHEOLLA_PAIRS,
  CHEONDEOK,
  CHEONEUL,
  CHEONEUL_SONG,
  ganjiOf,
  GEUMYEO,
  GOEGANG,
  GORAN,
  GWIMUN_PAIRS,
  HAKDANG,
  HAKDANG_OHAENG,
  HONGYEOM,
  HONGYEOM_SAMMYEONG,
  HYEONCHIM_BRANCHES,
  HYEONCHIM_STEMS,
  MUNCHANG,
  MUNCHANG_SEONGHAK,
  SIBAK,
  SIBAK_BY_MONTH,
  SIBAK_BY_YEAR,
  SINSAL_IDS,
  TAEGEUK,
  TAEGEUK_SONG,
  TWELVE,
  WOLDEOK,
  WONJIN_PAIRS,
  YANGIN,
  YANGIN_ALL,
  type SinsalId,
  type StemTable,
  type TwelveId,
} from "./tables";

export type PillarName = "year" | "month" | "day" | "hour";

export interface SinsalPillars {
  year: Pillar;
  month: Pillar;
  day: Pillar;
  /** 태어난 시각을 모르면 null 이다. 시 기둥을 빼고 찾는다. */
  hour: Pillar | null;
}

/** 여덟 글자 가운데 한 자리다. */
export interface Spot {
  at: PillarName;
  part: "stem" | "branch";
}

/** `few` 는 현침살에만 있다. 바늘 모양 글자가 한둘뿐일 때다. */
export type SinsalVerdict = "yes" | "no" | "split" | "few";

export interface SinsalWay {
  /** 이름마다 정해진 길의 이름이다. 첫 길이 대표다. */
  key: string;
  /** 출발하는 자리다. 짝이나 글자 수로 찾는 길은 null 이다. */
  from: Spot | null;
  /** 찾는 글자나 간지다. 볼 것이 없으면 비어 있다. */
  looks: readonly string[];
  found: readonly Spot[];
}

export interface SpotPair {
  a: PillarName;
  b: PillarName;
  /** 바로 옆 기둥끼리인지다. */
  adjacent: boolean;
}

export interface SinsalResult {
  id: SinsalId;
  verdict: SinsalVerdict;
  /** 켜 보일 글자다. 갈림이면 어느 길로든 찾은 글자를 모두 담는다. */
  spots: readonly Spot[];
  ways: readonly SinsalWay[];
  /** 대표 표와 다른 답을 내는 책이 있다. 갈림에서는 거짓이다. */
  differs: boolean;
  /** 두 지지의 짝으로 찾는 이름에만 있다. */
  pairs?: readonly SpotPair[];
  /** 날 기둥으로 찾는 이름에서 같은 목록의 간지가 든 다른 기둥이다. */
  overlap?: readonly PillarName[];
}

export interface SinsalReading {
  hourKnown: boolean;
  results: Readonly<Record<SinsalId, SinsalResult>>;
}

const PILLARS: readonly PillarName[] = ["year", "month", "day", "hour"];

interface Chart {
  /** 아는 기둥만 해·달·날·시 차례로 담는다. */
  names: readonly PillarName[];
  at(name: PillarName): Pillar;
}

function chartOf(pillars: SinsalPillars): Chart {
  return {
    names: PILLARS.filter((name) => pillars[name] !== null),
    at(name) {
      const pillar = pillars[name];
      if (pillar === null) throw new Error("태어난 시각을 몰라 시 기둥이 없다");
      return pillar;
    },
  };
}

const branchSpot = (at: PillarName): Spot => ({ at, part: "branch" });
const stemSpot = (at: PillarName): Spot => ({ at, part: "stem" });
const bothSpots = (at: PillarName): Spot[] => [stemSpot(at), branchSpot(at)];

/** 네 지지에서 글자를 찾는다. `skip` 은 기준이라 세지 않는 자리다. */
function branchesIn(chart: Chart, letters: readonly Branch[], skip?: PillarName): Spot[] {
  return chart.names.filter((name) => name !== skip && letters.includes(chart.at(name).branch)).map(branchSpot);
}

function pillarsIn(chart: Chart, list: readonly string[], only: readonly PillarName[] = chart.names): PillarName[] {
  return only.filter((name) => chart.names.includes(name) && list.includes(ganjiOf(chart.at(name))));
}

const branchAt = (index: number): Branch => BRANCHES[((index % 12) + 12) % 12]!;

/** 삼합마다 겁살이 시작하는 글자다. 신자진 사, 사유축 인, 인오술 해, 해묘미 신이다. */
const GEOP_START = [5, 2, 11, 8] as const;

/** 기준 지지에서 본 열두 신살의 글자다. */
export function twelveLetter(id: TwelveId, base: Branch): Branch {
  return branchAt(GEOP_START[BRANCHES.indexOf(base) % 4]! + TWELVE.indexOf(id));
}

/** 지지가 짝 목록에 드는지 본다. 앞뒤 차례는 가리지 않는다. */
export function isPair(pairs: readonly string[], a: Branch, b: Branch): boolean {
  return pairs.includes(a + b) || pairs.includes(b + a);
}

/** 원진 짝이다. 띠 둘을 견주는 칸도 이 함수를 쓴다. */
export const isWonjinPair = (a: Branch, b: Branch): boolean => isPair(WONJIN_PAIRS, a, b);

function pairsIn(chart: Chart, pairs: readonly string[]): SpotPair[] {
  return chart.names.flatMap((a, i) =>
    chart.names
      .slice(i + 1)
      .filter((b) => isPair(pairs, chart.at(a).branch, chart.at(b).branch))
      .map((b) => ({ a, b, adjacent: PILLARS.indexOf(b) - PILLARS.indexOf(a) === 1 })),
  );
}

function spotsOfPairs(pairs: readonly SpotPair[]): Spot[] {
  return PILLARS.filter((name) => pairs.some(({ a, b }) => a === name || b === name)).map(branchSpot);
}

const isFound = ({ found }: SinsalWay): boolean => found.length > 0;

function union(ways: readonly SinsalWay[]): Spot[] {
  const all = ways.flatMap(({ found }) => found);
  return PILLARS.flatMap(bothSpots).filter(({ at, part }) => all.some((spot) => spot.at === at && spot.part === part));
}

/** 어느 길도 앞서지 않는 이름이다. 길끼리 답이 다르면 갈림이다. */
function equalWays(id: SinsalId, ways: readonly SinsalWay[]): SinsalResult {
  const hits = ways.filter(isFound).length;
  return { id, verdict: hits === 0 ? "no" : hits === ways.length ? "yes" : "split", spots: union(ways), ways, differs: false };
}

/** 첫 길이 대표인 이름이다. */
function mainWay(id: SinsalId, ways: readonly [SinsalWay, ...SinsalWay[]]): SinsalResult {
  const [main] = ways;
  const yes = isFound(main);
  return { id, verdict: yes ? "yes" : "no", spots: main.found, ways, differs: ways.some((way) => isFound(way) !== yes) };
}

function twelve(chart: Chart, id: TwelveId): SinsalResult {
  return equalWays(
    id,
    (["year", "day"] as const).map((base) => {
      const letter = twelveLetter(id, chart.at(base).branch);
      return { key: base, from: branchSpot(base), looks: [letter], found: branchesIn(chart, [letter], base) };
    }),
  );
}

/** 날의 천간으로 네 지지를 찾는 길이다. */
function byDayStem(chart: Chart, key: string, table: StemTable): SinsalWay {
  const looks = table[chart.at("day").stem];
  return { key, from: stemSpot("day"), looks, found: branchesIn(chart, looks) };
}

function dayStem(chart: Chart, id: SinsalId, main: StemTable, other?: { key: string; table: StemTable }): SinsalResult {
  return mainWay(id, [byDayStem(chart, "main", main), ...(other ? [byDayStem(chart, other.key, other.table)] : [])]);
}

/** 날 기둥이 목록에 드는지 보는 길이다. */
function dayIn(chart: Chart, key: string, list: readonly string[], only: readonly PillarName[] = ["day"]): SinsalWay {
  return { key, from: null, looks: list, found: pillarsIn(chart, list, only).flatMap(bothSpots) };
}

const overlapOf = (chart: Chart, list: readonly string[]): PillarName[] =>
  pillarsIn(chart, list, chart.names.filter((name) => name !== "day"));

function amnok(chart: Chart): SinsalResult {
  const whole = AMNOK_PILLARS[STEMS.indexOf(chart.at("day").stem)]!;
  return mainWay("amnok", [
    byDayStem(chart, "main", AMNOK),
    { key: "whole", from: stemSpot("day"), looks: [whole], found: pillarsIn(chart, [whole]).flatMap(bothSpots) },
  ]);
}

function geumyeo(chart: Chart): SinsalResult {
  const letter = branchAt(BRANCHES.indexOf(chart.at("year").branch) + 2);
  return mainWay("geumyeo", [
    byDayStem(chart, "main", GEUMYEO),
    { key: "year", from: branchSpot("year"), looks: [letter], found: branchesIn(chart, [letter], "year") },
  ]);
}

/** 현침은 글자 수로 답한다. 옛 책이 말한 수가 서너 글자라 셋부터 있다고 본다. */
function hyeonchim(chart: Chart): SinsalResult {
  const wayOf = (key: string, branches: readonly Branch[]): SinsalWay => ({
    key,
    from: null,
    looks: [...HYEONCHIM_STEMS, ...branches],
    found: chart.names.flatMap((name) => {
      const { stem, branch } = chart.at(name);
      return [...(HYEONCHIM_STEMS.includes(stem) ? [stemSpot(name)] : []), ...(branches.includes(branch) ? [branchSpot(name)] : [])];
    }),
  });
  const grade = ({ found }: SinsalWay) => (found.length === 0 ? "no" : found.length < 3 ? "few" : "yes");
  const main = wayOf("main", HYEONCHIM_BRANCHES);
  const wide = wayOf("wide", [...HYEONCHIM_BRANCHES, "미"]);
  return { id: "hyeonchim", verdict: grade(main), spots: main.found, ways: [main, wide], differs: grade(main) !== grade(wide) };
}

function goegang(chart: Chart): SinsalResult {
  const result = equalWays(
    "goegang",
    (["old", "modern", "five", "widest"] as const).map((key) => dayIn(chart, key, GOEGANG[key])),
  );
  return { ...result, overlap: result.verdict === "no" ? [] : overlapOf(chart, GOEGANG.widest) };
}

/** 옛 책의 원진은 해의 지지에서만 찾고 남녀를 나눈다. 맞은편 글자의 앞뒤 가운데 어느 쪽인지가 다르다. */
export function oldWonjinLetter(year: Branch, who: "man" | "woman"): Branch {
  const index = BRANCHES.indexOf(year);
  const after = (index % 2 === 0) === (who === "man");
  return branchAt(index + 6 + (after ? 1 : -1));
}

function wonjin(chart: Chart): SinsalResult {
  const pairs = pairsIn(chart, WONJIN_PAIRS);
  const oldWay = (who: "man" | "woman"): SinsalWay => {
    const letter = oldWonjinLetter(chart.at("year").branch, who);
    return { key: who, from: branchSpot("year"), looks: [letter], found: branchesIn(chart, [letter], "year") };
  };
  return {
    ...mainWay("wonjin", [
      { key: "main", from: null, looks: WONJIN_PAIRS, found: spotsOfPairs(pairs) },
      oldWay("man"),
      oldWay("woman"),
    ]),
    pairs,
  };
}

function gwimun(chart: Chart): SinsalResult {
  const pairs = pairsIn(chart, GWIMUN_PAIRS);
  const wayOf = (key: string, some: readonly SpotPair[]): SinsalWay => ({
    key,
    from: null,
    looks: GWIMUN_PAIRS,
    found: spotsOfPairs(some),
  });
  return {
    ...mainWay("gwimun", [
      wayOf("main", pairs),
      wayOf("year", pairs.filter(({ a }) => a === "year")),
      wayOf("adjacent", pairs.filter(({ adjacent }) => adjacent)),
    ]),
    pairs,
  };
}

function goran(chart: Chart): SinsalResult {
  return mainWay("goran", [
    dayIn(chart, "main", GORAN.main),
    dayIn(chart, "sammyeong", GORAN.sammyeong),
    dayIn(chart, "yeonhae", GORAN.yeonhae),
  ]);
}

function sibak(chart: Chart): SinsalResult {
  const byYear = SIBAK_BY_YEAR[ganjiOf(chart.at("year"))];
  const byMonth = SIBAK_BY_MONTH.filter(
    ({ years, month }) => years.includes(chart.at("year").stem) && month === chart.at("month").branch,
  ).map(({ day }) => day);
  return mainWay("sibak", [
    dayIn(chart, "main", SIBAK),
    dayIn(chart, "year", byYear === undefined ? [] : [byYear]),
    dayIn(chart, "month", byMonth),
  ]);
}

/** 간지가 속한 열 개 묶음에서 빠지는 두 지지다. */
export function voidBranches({ stem, branch }: Pillar): readonly [Branch, Branch] {
  const first = BRANCHES.indexOf(branch) - STEMS.indexOf(stem) - 2;
  return [branchAt(first), branchAt(first + 1)];
}

function gongmang(chart: Chart): SinsalResult {
  const wayOf = (key: string, base: "day" | "year"): SinsalWay => {
    const looks = voidBranches(chart.at(base));
    return { key, from: stemSpot(base), looks, found: branchesIn(chart, looks, base) };
  };
  return mainWay("gongmang", [wayOf("main", "day"), wayOf("year", "year")]);
}

function stemsIn(chart: Chart, letter: Stem): Spot[] {
  return chart.names.filter((name) => chart.at(name).stem === letter).map(stemSpot);
}

/** 달의 지지에서 천덕을 찾는다. 네 달을 방위로만 두는 책에서는 그 달에 볼 글자가 없다. */
function cheondeok(chart: Chart): SinsalResult {
  const { letter, stem } = CHEONDEOK[chart.at("month").branch];
  const found = stem ? stemsIn(chart, letter as Stem) : branchesIn(chart, [letter as Branch]);
  const from = branchSpot("month");
  return mainWay("cheondeok", [
    { key: "main", from, looks: [letter], found },
    { key: "direction", from, looks: stem ? [letter] : [], found: stem ? found : [] },
  ]);
}

function woldeok(chart: Chart): SinsalResult {
  const month = BRANCHES.indexOf(chart.at("month").branch);
  const letter = WOLDEOK[month % 4]!;
  // 별점 쪽 설은 인월을 미에서 시작해 달마다 한 자리씩 나아간다.
  const star = branchAt(month + 5);
  const from = branchSpot("month");
  return mainWay("woldeok", [
    { key: "main", from, looks: [letter], found: stemsIn(chart, letter) },
    { key: "star", from, looks: [star], found: branchesIn(chart, [star]) },
  ]);
}

function cheolla(chart: Chart): SinsalResult {
  const pairs = pairsIn(chart, CHEOLLA_PAIRS);
  return {
    ...mainWay("cheolla", [
      { key: "main", from: null, looks: CHEOLLA_PAIRS, found: spotsOfPairs(pairs) },
      { key: "jinsul", from: null, looks: ["진술"], found: spotsOfPairs(pairsIn(chart, ["진술"])) },
    ]),
    pairs,
  };
}

const FINDERS: Readonly<Record<Exclude<SinsalId, TwelveId>, (chart: Chart) => SinsalResult>> = {
  cheoneul: (chart) => dayStem(chart, "cheoneul", CHEONEUL, { key: "song", table: CHEONEUL_SONG }),
  taegeuk: (chart) => dayStem(chart, "taegeuk", TAEGEUK, { key: "song", table: TAEGEUK_SONG }),
  hongyeom: (chart) => dayStem(chart, "hongyeom", HONGYEOM, { key: "sammyeong", table: HONGYEOM_SAMMYEONG }),
  yangin: (chart) => dayStem(chart, "yangin", YANGIN, { key: "all", table: YANGIN_ALL }),
  munchang: (chart) => dayStem(chart, "munchang", MUNCHANG, { key: "seonghak", table: MUNCHANG_SEONGHAK }),
  hakdang: (chart) => dayStem(chart, "hakdang", HAKDANG, { key: "ohaeng", table: HAKDANG_OHAENG }),
  amnok,
  geumyeo,
  hyeonchim,
  goegang,
  wonjin,
  gwimun,
  baekho: (chart) => {
    const any = dayIn(chart, "any", BAEKHO, chart.names);
    const onDay = pillarsIn(chart, BAEKHO, ["day"]).length > 0;
    return equalWays("baekho", [any, { ...any, key: "day", found: onDay ? any.found : [] }]);
  },
  goran,
  chachak: (chart) => ({
    ...mainWay("chachak", [dayIn(chart, "main", CHACHAK), dayIn(chart, "hour", CHACHAK, ["day", "hour"])]),
    overlap: pillarsIn(chart, CHACHAK, ["day"]).length === 0 ? [] : pillarsIn(chart, CHACHAK, ["month", "hour"]),
  }),
  sibak,
  gongmang,
  cheondeok,
  woldeok,
  cheolla,
};

const isTwelve = (id: SinsalId): id is TwelveId => (TWELVE as readonly SinsalId[]).includes(id);

/** 네 기둥에서 서른두 이름을 모두 찾는다. */
export function findSinsal(pillars: SinsalPillars): SinsalReading {
  const chart = chartOf(pillars);
  const results = SINSAL_IDS.map((id) => [id, isTwelve(id) ? twelve(chart, id) : FINDERS[id](chart)] as const);
  return { hourKnown: pillars.hour !== null, results: Object.fromEntries(results) as unknown as SinsalReading["results"] };
}
