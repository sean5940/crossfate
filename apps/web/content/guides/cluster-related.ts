/**
 * 해설 글·체계 해설·비교 페이지가 서로 잇는 「이어서 읽기」 표다 (ADR-0076 2.3·6절). 손으로 쓴다.
 * 키는 `<kind>:<slug>` 이고 값의 순서가 화면 순서다.
 * 고르는 순서는 같은 체계를 다루는 다른 페이지, 같은 질문을 다루는 글, 등록표에서 가까운 페이지다.
 * 새 글을 더하면 두 언어 표에 그 글의 줄도 더한다. 빠지면 `validateClusterRelated` 시험이 잡는다.
 */

export type ClusterKind = "guide" | "system" | "compare";

export interface ClusterRef {
  kind: ClusterKind;
  slug: string;
}

const guide = (slug: string): ClusterRef => ({ kind: "guide", slug });
const system = (slug: string): ClusterRef => ({ kind: "system", slug });
const compare = (slug: string): ClusterRef => ({ kind: "compare", slug });

/** 표는 한국어·영어 두 벌이다. 다른 언어는 영어 표를 따른다. */
export function clusterTableLocale(locale: string): "ko" | "en" {
  return locale === "ko" ? "ko" : "en";
}

export const CLUSTER_RELATED: Readonly<Record<"ko" | "en", Readonly<Record<string, readonly ClusterRef[]>>>> = {
  ko: {
    "system:saju": [guide("what-is-saju"), guide("day-master"), compare("saju-vs-western")],
    "system:thai": [compare("saju-vs-thai"), compare("thai-vs-western"), guide("birth-time-unknown")],
    "system:western": [guide("rising-sign"), compare("saju-vs-western"), guide("saju-vs-astrology")],
    "system:numerology": [guide("life-path-number"), compare("saju-vs-numerology"), compare("western-vs-numerology")],

    "compare:saju-vs-thai": [system("thai"), system("saju"), guide("birth-time-unknown")],
    "compare:saju-vs-western": [guide("saju-vs-astrology"), system("western"), guide("what-is-saju")],
    "compare:thai-vs-western": [system("thai"), guide("rising-sign"), compare("saju-vs-thai")],
    "compare:saju-vs-numerology": [guide("life-path-number"), system("saju"), guide("five-elements")],
    "compare:thai-vs-numerology": [system("numerology"), system("thai"), guide("life-path-number")],
    "compare:western-vs-numerology": [system("western"), guide("life-path-number"), guide("rising-sign")],

    "guide:birth-time-unknown": [guide("rising-sign"), system("saju"), guide("lunar-or-solar-birthday")],
    "guide:what-is-saju": [system("saju"), guide("five-elements"), guide("day-master")],
    "guide:saju-vs-astrology": [compare("saju-vs-western"), system("western"), guide("what-is-saju")],
    "guide:lunar-or-solar-birthday": [guide("zodiac-year-cutoff"), guide("birth-time-unknown"), system("saju")],
    "guide:zodiac-year-cutoff": [guide("lunar-or-solar-birthday"), guide("what-is-saju"), system("saju")],
    "guide:five-elements": [guide("day-master"), system("saju"), guide("compatibility")],
    "guide:day-master": [guide("five-elements"), guide("what-is-saju"), system("saju")],
    "guide:rising-sign": [system("western"), guide("birth-time-unknown"), compare("thai-vs-western")],
    "guide:life-path-number": [system("numerology"), compare("saju-vs-numerology"), compare("western-vs-numerology")],
    "guide:compatibility": [guide("five-elements"), guide("day-master"), compare("saju-vs-western")],
  },
  en: {
    "system:saju": [guide("what-is-saju"), guide("day-master"), compare("saju-vs-western")],
    "system:thai": [compare("thai-vs-western"), compare("saju-vs-thai"), guide("birth-time-unknown")],
    "system:western": [guide("rising-sign"), guide("saju-vs-astrology"), compare("saju-vs-western")],
    "system:numerology": [guide("life-path-number"), compare("western-vs-numerology"), compare("saju-vs-numerology")],

    "compare:saju-vs-thai": [system("saju"), system("thai"), guide("birth-time-unknown")],
    "compare:saju-vs-western": [guide("saju-vs-astrology"), guide("what-is-saju"), system("western")],
    "compare:thai-vs-western": [system("thai"), guide("rising-sign"), compare("saju-vs-thai")],
    "compare:saju-vs-numerology": [guide("life-path-number"), system("saju"), guide("five-elements")],
    "compare:thai-vs-numerology": [system("numerology"), system("thai"), guide("life-path-number")],
    "compare:western-vs-numerology": [system("western"), guide("life-path-number"), guide("rising-sign")],

    "guide:birth-time-unknown": [guide("rising-sign"), system("saju"), guide("lunar-or-solar-birthday")],
    "guide:what-is-saju": [system("saju"), guide("day-master"), guide("saju-vs-astrology")],
    "guide:saju-vs-astrology": [compare("saju-vs-western"), guide("what-is-saju"), system("western")],
    "guide:lunar-or-solar-birthday": [guide("zodiac-year-cutoff"), guide("birth-time-unknown"), system("saju")],
    "guide:zodiac-year-cutoff": [guide("lunar-or-solar-birthday"), guide("what-is-saju"), system("saju")],
    "guide:five-elements": [guide("day-master"), system("saju"), guide("compatibility")],
    "guide:day-master": [guide("five-elements"), guide("what-is-saju"), system("saju")],
    "guide:rising-sign": [system("western"), guide("birth-time-unknown"), compare("thai-vs-western")],
    "guide:life-path-number": [system("numerology"), compare("western-vs-numerology"), compare("saju-vs-numerology")],
    "guide:compatibility": [guide("five-elements"), guide("day-master"), compare("saju-vs-western")],
  },
};
