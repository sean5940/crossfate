/**
 * 번역 자료(`i18n/<언어>/santong-slips.json`)로 산통 쪽지의 표현 자료를 만든다.
 * 글은 번역 자료에만 두고 이 모듈은 이름의 출처와 시 번호를 붙인다. 시 번호는 자료에 적힌 차례다(1부터).
 */
import type { OmikujiFortuneItemV2 } from "../omikuji/slips-v2.ko";
import type { OmikujiSlipGrade } from "../omikuji/slips.ko";
import type { ExpressionPoem, OmikujiExpressionPackV2, SantongTextLocale, Sourced } from "./types";

/** 산통과 산가지로 길흉을 보는 풍습을 설명한 글이다(한국민족문화대백과사전 「산통점」, 2026-12-24 확인). */
const SANTONG_SOURCES = ["https://encykorea.aks.ac.kr/Article/E0026384"] as const;
/**
 * 한국의 점이 무엇을 물었는지 적은 글이다(2026-12-24 확인). 차례로 「내학」과 「토정비결」 항목이다.
 * 앞의 글은 재물·혼인·시험·먼 길·이사·잃은 것·질병을, 뒤의 글은 구설을 든다. 다른 언어 이름은 이 사이트가 지었다.
 */
const TOPIC_SOURCES = [
  "https://encykorea.aks.ac.kr/Article/E0012583",
  "https://encykorea.aks.ac.kr/Article/E0059207",
] as const;

/** 산통·등급 이름에 출처를 붙인다. */
export const santongName = (value: string): Sourced<string> => ({ value, sources: SANTONG_SOURCES });
/** 항목 이름에 출처를 붙인다. */
export const santongTopic = (value: string): Sourced<string> => ({ value, sources: TOPIC_SOURCES });

export interface SantongSlipTexts {
  name: string;
  grades: Readonly<Record<OmikujiSlipGrade, { name: string; description: string }>>;
  items: Readonly<Record<OmikujiFortuneItemV2, string>>;
  lines: OmikujiExpressionPackV2["lines"];
  poemForm: string;
  /** 시마다 세 줄이다. */
  poems: Readonly<Record<OmikujiSlipGrade, readonly (readonly string[])[]>>;
}

function mapValues<K extends string, V, R>(record: Readonly<Record<K, V>>, change: (value: V, key: K) => R): Record<K, R> {
  return Object.fromEntries(Object.entries<V>(record).map(([key, value]) => [key, change(value, key as K)])) as Record<K, R>;
}

/** JSON 은 줄 수를 타입으로 지키지 못해 읽을 때 본다. */
function poemOf(lines: readonly string[], index: number, grade: string): ExpressionPoem {
  const [first, second, third, ...rest] = lines;
  if (first === undefined || second === undefined || third === undefined || rest.length > 0) {
    throw new Error(`${grade} 시 ${index + 1}번이 세 줄이 아닙니다`);
  }
  return { no: index + 1, lines: [first, second, third] };
}

export function santongPackFrom(locale: SantongTextLocale, texts: SantongSlipTexts): OmikujiExpressionPackV2 {
  return {
    locale,
    name: santongName(texts.name),
    grades: mapValues(texts.grades, ({ name, description }) => ({ name: santongName(name), description })),
    items: mapValues(texts.items, (name) => ({ name: santongTopic(name) })),
    lines: texts.lines,
    poemForm: texts.poemForm,
    poems: mapValues(texts.poems, (list, grade) => list.map((lines, index) => poemOf(lines, index, grade))),
  };
}
