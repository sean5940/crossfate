/**
 * 뜻 쪽의 규칙 표와 서른두 이름의 「찾는 글자」 줄이다. 글자는 모두 엔진의 표에서 꺼낸다.
 * 결과가 나오면 같은 줄 이름으로 내 줄을 켠다.
 */
import {
  AMNOK,
  BAEKHO,
  BRANCHES,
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
  HONGYEOM,
  HONGYEOM_SAMMYEONG,
  HYEONCHIM_BRANCHES,
  HYEONCHIM_STEMS,
  isPair,
  MUNCHANG,
  SIBAK,
  STEMS,
  TAEGEUK,
  TWELVE,
  twelveLetter,
  WONJIN_PAIRS,
  YANGIN,
  YANGIN_ALL,
  type Branch,
  type SinsalId,
  type SinsalPillars,
  type StemTable,
  type TwelveId,
} from "@crossfate/engines/sinsal";

import { CARD_ID, type CardSlug } from "./cards";
import { animalOf, josa, letterName, letterNames, PILLAR_WORDS } from "./words";

export interface RuleRow {
  key: string;
  /** 첫 칸은 줄 이름이다. */
  cells: readonly string[];
}

export interface RuleTable {
  caption: string;
  head: readonly string[];
  rows: readonly RuleRow[];
}

/** 함께 움직이는 세 띠다. 첫 글자·가운데 글자·마지막 글자 차례다. */
const TRIADS: readonly (readonly [Branch, Branch, Branch])[] = [
  ["신", "자", "진"],
  ["인", "오", "술"],
  ["사", "유", "축"],
  ["해", "묘", "미"],
];

const isTwelve = (id: SinsalId): id is TwelveId => (TWELVE as readonly SinsalId[]).includes(id);

const DAY_STEM: Partial<Record<SinsalId, { table: StemTable; other?: { table: StemTable; book: string } }>> = {
  cheoneul: { table: CHEONEUL, other: { table: CHEONEUL_SONG, book: "『신봉통고』 노래" } },
  taegeuk: { table: TAEGEUK },
  hongyeom: { table: HONGYEOM, other: { table: HONGYEOM_SAMMYEONG, book: "『삼명통회』" } },
  yangin: { table: YANGIN, other: { table: YANGIN_ALL, book: "음의 천간도 세면" } },
  munchang: { table: MUNCHANG },
  hakdang: { table: HAKDANG },
  amnok: { table: AMNOK },
  geumyeo: { table: GEUMYEO },
};

function signTable(id: TwelveId, name: string): RuleTable {
  return {
    caption: `띠마다 찾는 ${name} 글자`,
    head: ["태어난 해나 날", "찾는 글자"],
    rows: TRIADS.map((triad) => ({
      key: triad.join(""),
      cells: [triad.map(animalOf).join("·"), `${letterName(twelveLetter(id, triad[0]), "branch")} (${animalOf(twelveLetter(id, triad[0]))})`],
    })),
  };
}

function dayStemTable(id: SinsalId, name: string): RuleTable {
  const { table, other } = DAY_STEM[id]!;
  return {
    caption: `태어난 날의 천간마다 찾는 ${name} 글자`,
    head: ["날의 천간", "찾는 글자", ...(other ? [other.book] : [])],
    rows: STEMS.map((stem) => {
      const same = other && other.table[stem].join() === table[stem].join();
      return {
        key: stem,
        cells: [letterName(stem, "stem"), table[stem].length > 0 ? letterNames(table[stem]) : "없음", ...(other ? [same ? "같음" : letterNames(other.table[stem])] : [])],
      };
    }),
  };
}

/** 괴강 날을 넣는 네 갈래다. */
const GOEGANG_ROWS = ["경진", "경술", "임진", "무술", "임술", "무진"] as const;

const pairKey = (a: Branch, b: Branch): string => [a, b].sort((x, y) => BRANCHES.indexOf(x) - BRANCHES.indexOf(y)).join("");

/** 원진과 귀문관을 합친 여덟 짝이다. 겹치는 넷이 먼저 온다. */
const BOTH_PAIRS = [...WONJIN_PAIRS].filter((pair) => (GWIMUN_PAIRS as readonly string[]).includes(pair));
const MIXED_PAIRS: readonly string[] = [...BOTH_PAIRS, ...WONJIN_PAIRS.filter((pair) => !BOTH_PAIRS.includes(pair)), ...GWIMUN_PAIRS.filter((pair) => !(BOTH_PAIRS as readonly string[]).includes(pair))];

const animalPair = (pair: string): string => [...pair].map((letter) => animalOf(letter as Branch)).join("·");
const letterPair = (pair: string): string => letterNames([...pair]);

export function ruleTableOf(slug: CardSlug, name: string): RuleTable {
  const id = CARD_ID[slug];
  if (isTwelve(id)) return signTable(id, name);
  if (DAY_STEM[id]) return dayStemTable(id, name);
  const has = (list: readonly string[], item: string) => (list.includes(item) ? "넣음" : "안 넣음");
  switch (id) {
    case "goegang":
      return {
        caption: "책마다 다른 괴강 날",
        head: ["날 기둥", "옛 책", "요즘 목록", "가장 넓게"],
        rows: GOEGANG_ROWS.map((day) => ({ key: day, cells: [day, has(GOEGANG.old, day), has(GOEGANG.modern, day), has(GOEGANG.widest, day)] })),
      };
    case "wonjin":
      return {
        caption: "원진살 띠 짝 표",
        head: ["띠", "원진 짝", "글자"],
        rows: BRANCHES.map((branch) => {
          const partner = BRANCHES.find((other) => isPair(WONJIN_PAIRS, branch, other))!;
          return { key: branch, cells: [`${animalOf(branch)}띠`, `${animalOf(partner)}띠`, letterNames([branch, partner])] };
        }),
      };
    case "gwimun":
      return {
        caption: "귀문관살과 원진살의 짝",
        head: ["짝", "글자", "귀문관", "원진"],
        rows: MIXED_PAIRS.map((pair) => ({
          key: pair,
          cells: [animalPair(pair), letterPair(pair), ...[GWIMUN_PAIRS, WONJIN_PAIRS].map((pairs) => ((pairs as readonly string[]).includes(pair) ? "짝" : "아님"))],
        })),
      };
    case "hyeonchim":
      return {
        caption: "현침살로 세는 다섯 글자",
        head: ["글자", "어디에서 세나"],
        rows: [
          ...HYEONCHIM_STEMS.map((stem) => ({ key: `stem.${stem}`, cells: [letterName(stem, "stem"), "위 글자 넷"] })),
          ...HYEONCHIM_BRANCHES.map((branch) => ({ key: `branch.${branch}`, cells: [letterName(branch, "branch"), "아래 글자 넷"] })),
        ],
      };
    default:
      throw new Error(`${slug} 의 규칙 표가 없다`);
  }
}

/** 결과가 켜는 줄과 그 줄에 붙이는 말이다. */
export function litRows(slug: CardSlug, pillars: SinsalPillars): ReadonlyMap<string, string> {
  const id = CARD_ID[slug];
  const lit = new Map<string, string>();
  const mark = (key: string, word: string) => lit.set(key, lit.has(key) ? `${lit.get(key)}·${word}` : word);
  const known = (["year", "month", "day", "hour"] as const).flatMap((at) => (pillars[at] ? [{ at, pillar: pillars[at] }] : []));
  if (isTwelve(id)) {
    for (const at of ["year", "day"] as const) {
      const triad = TRIADS.find((letters) => letters.includes(pillars[at].branch))!;
      mark(triad.join(""), `내 ${PILLAR_WORDS[at]}`);
    }
  } else if (DAY_STEM[id]) {
    mark(pillars.day.stem, "내 날");
  } else if (id === "goegang") {
    mark(ganjiOf(pillars.day), "내 날");
  } else if (id === "hyeonchim") {
    for (const { at, pillar } of known) {
      mark(`stem.${pillar.stem}`, PILLAR_WORDS[at]);
      mark(`branch.${pillar.branch}`, PILLAR_WORDS[at]);
    }
  } else {
    known.forEach(({ at, pillar }, i) =>
      known.slice(i + 1).forEach((other) => {
        const pairs = id === "wonjin" ? WONJIN_PAIRS : [...WONJIN_PAIRS, ...GWIMUN_PAIRS];
        if (!isPair(pairs, pillar.branch, other.pillar.branch)) return;
        const word = `${josa(PILLAR_WORDS[at], "과")} ${PILLAR_WORDS[other.at]}`;
        if (id === "wonjin") for (const { branch } of [pillar, other.pillar]) mark(branch, word);
        else mark(pairKey(pillar.branch, other.pillar.branch), word);
      }),
    );
  }
  return lit;
}

/** 서른두 이름의 표에 적는 「찾는 글자」 한 줄이다. 열두 신살은 `signRow` 가 맡는다. */
export function letterLine(id: SinsalId): string {
  const byDay = DAY_STEM[id]?.table;
  if (byDay) {
    const groups = new Map<string, string[]>();
    for (const stem of STEMS) {
      if (byDay[stem].length === 0) continue;
      const letters = letterNames(byDay[stem]);
      groups.set(letters, [...(groups.get(letters) ?? []), letterName(stem, "stem")]);
    }
    return [...groups].map(([letters, stems]) => `${josa(stems.join("·"), "은")} ${letters}`).join(", ");
  }
  switch (id) {
    case "goegang":
      return GOEGANG_ROWS.join("·");
    case "baekho":
      return BAEKHO.join("·");
    case "goran":
      return GORAN.main.join("·");
    case "chachak":
      return CHACHAK.join("·");
    case "sibak":
      return SIBAK.join("·");
    case "gongmang":
      return "갑자부터 열흘은 술·해, 갑술부터는 지지 신·유, 갑신부터는 오·미, 갑오부터는 진·사, 갑진부터는 인·묘, 갑인부터는 자·축";
    case "cheondeok":
      return [...BRANCHES.slice(2), ...BRANCHES.slice(0, 2)].map((month) => `${month}월은 ${letterName(CHEONDEOK[month].letter, CHEONDEOK[month].stem ? "stem" : "branch")}`).join(", ");
    case "woldeok":
      return "신자진월은 임, 사유축월은 경, 인오술월은 병, 해묘미월은 갑";
    case "wonjin":
      return WONJIN_PAIRS.join("·");
    case "gwimun":
      return GWIMUN_PAIRS.join("·");
    case "cheolla":
      return CHEOLLA_PAIRS.join("·");
    case "hyeonchim":
      return "갑·천간 신·묘·오·지지 신";
    default:
      throw new Error(`${id} 의 글자 줄이 없다`);
  }
}

/** 열두 신살 표의 칸 이름이다. */
export const TRIAD_NAMES: readonly string[] = TRIADS.map((triad) => triad.map(animalOf).join("·"));

/** 열두 신살 한 줄이다. 묶음 넷마다 찾는 글자다. */
export const signRow = (id: SinsalId): readonly string[] => (isTwelve(id) ? TRIADS.map(([first]) => letterName(twelveLetter(id, first), "branch")) : []);
