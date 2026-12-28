/** 체계 해설 네 쪽이 함께 보기로 쓰는 지어낸 사람이다. 언어마다 태어난 도시만 다르다. 입력은 화면의 폼과 같은 함수로 만든다. */
import type { BirthInput } from "@crossfate/engines";

import { parseBirthFields } from "@/lib/parse";

import { systemDepth, type SystemBlock, type SystemDepth, type SystemDepthLang } from "../../system-depth";

export const CITIES = {
  ko: { country: "KR", city: "1835848", name: "Seoul", lat: "37.566", lon: "126.978", tz: "Asia/Seoul" },
  en: { country: "US", city: "5128581", name: "New York", lat: "40.714", lon: "-74.006", tz: "America/New_York" },
  ja: { country: "JP", city: "1850147", name: "Tokyo", lat: "35.69", lon: "139.692", tz: "Asia/Tokyo" },
  "zh-hant": { country: "TW", city: "1668341", name: "Taipei", lat: "25.053", lon: "121.526", tz: "Asia/Taipei" },
  th: { country: "TH", city: "1609350", name: "Bangkok", lat: "13.754", lon: "100.501", tz: "Asia/Bangkok" },
} as const satisfies Record<SystemDepthLang, object>;

export const PERSON = { date: "1995-04-12", time: "19:20" } as const;

/** 그 언어의 도시에서 태어난 사람이다. 아무것도 주지 않으면 네 쪽의 보기 그 사람이다. `time: null` 은 시각을 모르는 사람이다. */
export function birthIn(lang: SystemDepthLang, change: { date?: string; time?: string | null; gender?: "male" | "female" } = {}): BirthInput {
  const { date = PERSON.date, time = PERSON.time, gender } = change;
  const parsed = parseBirthFields({ date, time: time ?? "", unknownTime: time === null, place: CITIES[lang], ...(gender === undefined ? {} : { gender }) });
  if (!parsed.ok) throw new Error(`보기의 입력이 틀렸다: ${parsed.error}`);
  return parsed.input;
}

const tablesIn = (blocks: readonly SystemBlock[]) => blocks.flatMap((block) => (block.kind === "table" ? [block] : []));
const textIn = (blocks: readonly SystemBlock[]) => blocks.flatMap((block) => (block.kind === "paragraph" ? [block.text] : [])).join("\n");

/** 보기 구획의 표와 글, 물음마다의 글이다. */
export function writtenOf(depth: SystemDepth | undefined) {
  if (depth === undefined) throw new Error("보기의 글이 없다");
  return {
    tables: tablesIn(depth.example.body),
    text: textIn(depth.example.body),
    answers: depth.questions.items.map(({ body }) => textIn(body)),
    answerTables: depth.questions.items.flatMap(({ body }) => tablesIn(body)),
  };
}

export const writtenIn = (lang: SystemDepthLang, slug: string) => writtenOf(systemDepth(lang, slug));
