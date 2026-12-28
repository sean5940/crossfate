/**
 * 번체 해설 글의 보기를 견줄 때 함께 쓰는 도구다.
 * 코드에 한자를 적지 않으려고 표의 글자는 번체 이름 자료로 만들고 문단은 숫자의 차례로 견준다.
 */
import { SIGNS, type BirthInput } from "@crossfate/engines";
import { branchName, signName, stemName } from "@crossfate/narrate";

import { parseBirthFields } from "@/lib/parse";
import { getGuideArticles } from "@/server/guides/guide-source";
import type { GuideBlock } from "@/server/guides/guide-types";

/** 보기의 출생지다. 도시 자료의 타이베이와 같은 값이다. */
export const TAIPEI = { country: "TW", city: "1668341", name: "Taipei", lat: "25.053", lon: "121.526", tz: "Asia/Taipei" };
/** 대만의 시차(분)다. 음력과 절기의 날짜를 이 시각으로 가른다. */
export const TAIWAN_OFFSET = 480;
/** 표의 칸에서 글자를 잇는 점과 쉼표다. */
export const [DOT, COMMA] = ["\u00b7", "\u3001"];

/** 번체 입력 화면에서 타이베이를 고른 것과 같은 길로 계산 입력을 만든다. */
export function zhBirth(date: string, time?: string): BirthInput {
  const parsed = parseBirthFields({ date, time: time ?? "", unknownTime: time === undefined, place: TAIPEI });
  if (!parsed.ok) throw new Error(`${date} ${time}: ${parsed.error}`);
  return parsed.input;
}

/** 엔진의 두 글자 기둥을 번체 화면의 글자로 옮긴다. */
export function zhPillar(pillar: string | null): string {
  if (pillar === null) throw new Error("기둥이 없다");
  return `${stemName(pillar[0]!, "zh-hant")}${branchName(pillar[1]!, "zh-hant")}`;
}

/** 별자리의 한국어 이름을 번체 화면의 이름으로 옮긴다. */
export const zhSign = (ko: string | undefined): string => signName(SIGNS.findIndex((sign) => sign.ko === ko), "zh-hant");

/** 글에 나오는 숫자를 차례대로 낸다. 천 단위 쉼표는 떼고 「11:50」 은 둘로 센다. */
export const numbersOf = (text: string): number[] =>
  (text.normalize("NFKC").replace(/(\d),(?=\d{3})/g, "$1").match(/\d+(?:\.\d+)?/g) ?? []).map(Number);

export function zhGuide(slug: string) {
  const article = getGuideArticles().find((one) => one.lang === "zh-hant" && one.slug === slug);
  if (!article) throw new Error(`번체 ${slug} 글이 없다`);
  const blockAt = (index: number): GuideBlock => {
    const block = article.body[index];
    if (!block) throw new Error(`${slug} 에 ${index}번 블록이 없다`);
    return block;
  };
  const text = (index: number): string => {
    const block = blockAt(index);
    if (block.kind !== "paragraph") throw new Error(`${index}번은 문단이 아니다`);
    return block.text;
  };
  return {
    text,
    /** 그 문단에 나오는 숫자다. 블록 번호는 `body` 의 0부터 센 차례다. */
    numbers: (index: number): number[] => numbersOf(text(index)),
    rows: (index: number): string[][] => {
      const block = blockAt(index);
      if (block.kind !== "table") throw new Error(`${index}번은 표가 아니다`);
      return block.rows.map((row) => [...row]);
    },
  };
}
