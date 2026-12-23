/** 출생 입력과 고른 날짜가 주소·요청·분석 기록에 남았는지 찾고 서버 저장소의 기록 수를 센다. */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import type { BirthSample } from "../fixtures/births";
import { dayLabel } from "./results";

/** GA 가 스스로 만드는 난수·시각·횟수 칸이다. 우연히 같은 숫자가 나올 수 있어 뺀다. */
const GA_NOISE = ["cid", "sid", "_p", "z", "gtm", "_et", "_s", "_ss", "tag_exp", "sct", "seg"];

export interface Needle {
  label: string;
  pattern: RegExp;
}

function dateNeedles(label: string, date: string): Needle[] {
  return [
    { label: `${label} ${date}`, pattern: new RegExp(date) },
    { label: `${label} ${date} 붙여 쓴 꼴`, pattern: new RegExp(date.replaceAll("-", "")) },
  ];
}

/** 표본의 출생 입력과 고른 날을 찾는 꼴이다. */
export function needlesOf(births: readonly BirthSample[], picked: readonly string[]): Needle[] {
  const needles: Needle[] = [
    { label: "성별 값", pattern: /\b(fe)?male\b|여성|남성/i },
    { label: "출생지", pattern: /서울|부산|seoul|busan/i },
  ];
  for (const birth of births) {
    needles.push({ label: `${birth.name} 출생 해`, pattern: new RegExp(birth.year) });
    needles.push(
      ...dateNeedles(`${birth.name} 생년월일`, `${birth.year}-${birth.month.padStart(2, "0")}-${birth.day.padStart(2, "0")}`),
    );
    if (birth.time !== "") {
      needles.push({ label: `${birth.name} 시각`, pattern: new RegExp(`${birth.time.slice(0, 2)}:${birth.time.slice(2)}`) });
    }
  }
  for (const date of picked) {
    needles.push(...dateNeedles("고른 날", date));
    needles.push({ label: `고른 날 ${dayLabel(date)}`, pattern: new RegExp(`(?<!\\d)${dayLabel(date).replace(" ", "\\s*")}`) });
  }
  return needles;
}

/** URL 인코딩을 두 겹까지 푼 글을 함께 낸다. */
function decodings(text: string): string[] {
  const out = [text];
  for (let depth = 0; depth < 2; depth += 1) {
    const last = out[out.length - 1] ?? "";
    try {
      out.push(decodeURIComponent(last.replace(/\+/g, " ")));
    } catch {
      break;
    }
  }
  return out;
}

/** 글마다 찾은 흔적이다. 없으면 빈 배열이다. */
export function findTraces(texts: readonly string[], needles: readonly Needle[]): string[] {
  return texts.flatMap((text) => {
    const forms = decodings(text);
    return needles
      .filter(({ pattern }) => forms.some((form) => pattern.test(form)))
      .map(({ label }) => `${label}: ${text.slice(0, 200)}`);
  });
}

/** GA 요청의 주소와 본문에서 난수 칸을 뺀 글이다. */
export function gaPayload(url: string, body: string): string[] {
  const strip = (query: string) => {
    const params = new URLSearchParams(query);
    for (const name of GA_NOISE) params.delete(name);
    return params.toString();
  };
  const parsed = new URL(url);
  return [`${parsed.origin}${parsed.pathname}?${strip(parsed.search)}`, ...body.split("\n").map(strip)];
}

/** 파일 저장소의 파일과 묶음마다 기록이 몇 개인지 센다. */
export function countRecords(dataDir: string): Record<string, number> {
  const counts: Record<string, number> = {};
  if (!existsSync(dataDir)) return counts;
  for (const name of readdirSync(dataDir).filter((file) => file.endsWith(".json")).sort()) {
    const content = JSON.parse(readFileSync(join(dataDir, name), "utf8")) as Record<string, unknown>;
    for (const [group, value] of Object.entries(content)) {
      if (typeof value === "object" && value !== null) counts[`${name}#${group}`] = Object.keys(value).length;
    }
  }
  return counts;
}
