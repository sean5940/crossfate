/**
 * 일본어 해설 글의 보기를 견줄 때 함께 쓰는 도구다.
 * 코드에 한자를 적지 않으려고 표의 글자는 일본어 이름 자료로 만들고 문단은 숫자의 차례로 견준다.
 */
import type { BirthInput } from "@crossfate/engines";
import { branchName, stemName } from "@crossfate/narrate";

import { parseBirthFields } from "@/lib/parse";
import { getGuideArticles } from "@/server/guides/guide-source";
import type { GuideBlock } from "@/server/guides/guide-types";

export interface JaPlace {
  country: string;
  city: string;
  name: string;
  lat: string;
  lon: string;
  tz: string;
}

/** 일본어 입력 화면에 처음부터 골라져 있는 도시다. */
export const TOKYO: JaPlace = { country: "JP", city: "1850147", name: "Tokyo", lat: "35.69", lon: "139.692", tz: "Asia/Tokyo" };
export const FUKUOKA: JaPlace = { country: "JP", city: "1863967", name: "Fukuoka", lat: "33.6", lon: "130.417", tz: "Asia/Tokyo" };

export function jaBirth(date: string, time?: string, place: JaPlace = TOKYO): BirthInput {
  const parsed = parseBirthFields({ date, time: time ?? "", unknownTime: time === undefined, place });
  if (!parsed.ok) throw new Error(`${date} ${time}: ${parsed.error}`);
  return parsed.input;
}

/** 엔진의 두 글자 기둥을 일본어 화면의 글자로 옮긴다. */
export const jaPillar = (pillar: string): string => `${stemName(pillar[0]!, "ja")}${branchName(pillar[1]!, "ja")}`;

/** 글에 나오는 숫자를 차례대로 낸다. 천 단위 쉼표는 떼고 「11:50」 은 둘로 센다. */
export const numbersOf = (text: string): number[] =>
  (text.normalize("NFKC").replace(/(\d),(?=\d{3})/g, "$1").match(/\d+(?:\.\d+)?/g) ?? []).map(Number);

export function jaGuide(slug: string) {
  const article = getGuideArticles().find((one) => one.lang === "ja" && one.slug === slug);
  if (!article) throw new Error(`일본어 ${slug} 글이 없다`);
  const blockAt = (index: number): GuideBlock => {
    const block = article.body[index];
    if (!block) throw new Error(`${slug} 에 ${index}번 블록이 없다`);
    return block;
  };
  const text = (index: number): string => {
    const block = blockAt(index);
    if (block.kind !== "paragraph" && block.kind !== "heading") throw new Error(`${index}번은 문단이 아니다`);
    return block.text;
  };
  return {
    article,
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
