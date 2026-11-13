import { crossRead } from "@crossfate/axes";
import { computeAll, type BirthInput } from "@crossfate/engines";
import { matchRead } from "@crossfate/match";
import { describe, expect, it } from "vitest";

import { systemSummaries, thaiDayTable } from "../evidence";
import * as F from "../fortune";
import { LOCALES, type Locale } from "../locale";
import { buildMatchProfile } from "../matchProfile";
import { hasPack } from "../packs";
import { buildLuckReport } from "../premium/luckReport";
import { buildMatchReport } from "../premium/matchReport";
import { products } from "../products";
import { buildProfile } from "../profile";

/*
 * 한국어가 아닌 언어로 풀이를 만들었을 때 화면에 한국어가 새어 나오지 않는지 본다.
 * 사전을 거치지 않고 한국어 문자열을 그대로 내보내는 길을 잡는다.
 *
 * 풀이 결과에는 화면에 쓰지 않는 엔진 값(축 정의, 점수, 체계 식별자)도 함께 담긴다.
 * 엔진 값은 한국어 낱말을 코드로 쓰므로 그 필드는 건너뛴다.
 */
const ENGINE_FIELDS = new Set(["item", "verdict", "def", "axis", "scores", "raw", "key", "system"]);
const HANGUL = /[가-힣]/;
const NOW = new Date("2026-09-06T00:00:00+09:00");

function leaks(value: unknown, path: string, out: string[]): void {
  if (out.length > 10) return;
  if (typeof value === "string") {
    if (HANGUL.test(value)) out.push(`${path}: ${value.slice(0, 60)}`);
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((v, i) => leaks(v, `${path}[${i}]`, out));
    return;
  }
  if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) {
      if (!ENGINE_FIELDS.has(k)) leaks(v, `${path}.${k}`, out);
    }
  }
}

// 여러 해·계절·시각·성별이 고루 섞이도록 표본을 만든다.
function samples(n: number): BirthInput[] {
  return Array.from({ length: n }, (_, i) => {
    const y = 1950 + ((i * 7) % 61);
    const m = 1 + ((i * 5) % 12);
    const d = 1 + ((i * 11) % 28);
    const pad = (x: number) => String(x).padStart(2, "0");
    return {
      date: `${y}-${pad(m)}-${pad(d)}`,
      ...(i % 3 === 0 ? {} : { time: `${pad((i * 13) % 24)}:${pad((i * 17) % 60)}` }),
      ...(i % 4 === 0 ? {} : { gender: i % 2 ? "male" : "female" }),
    } as BirthInput;
  });
}

const locales = LOCALES.filter((l): l is Locale => l !== "ko" && hasPack(l));

describe.skipIf(locales.length === 0)("다른 언어 풀이에 한국어가 새지 않는다", () => {
  const people = samples(60).map((input) => {
    const readings = computeAll(input, NOW);
    return { readings, cross: crossRead(readings) };
  });

  it.each(locales)("%s", (locale) => {
    const out: string[] = [];
    people.forEach(({ readings, cross }, i) => {
      leaks(buildProfile(cross, undefined, locale), `profile#${i}`, out);
      leaks(F.luckyItems(readings, locale), `lucky#${i}`, out);
      leaks(F.lifeChapters(readings, locale), `life#${i}`, out);
      leaks(F.luckChapters(readings, locale), `luck#${i}`, out);
      leaks(F.thisYearLine(readings, locale), `year#${i}`, out);
      leaks(buildLuckReport(readings, locale), `luckReport#${i}`, out);
      leaks(systemSummaries(readings, locale), `summaries#${i}`, out);

      const other = people[(i + 1) % people.length]!;
      const reading = matchRead(cross, other.cross);
      const a = { name: "A", profile: buildProfile(cross, undefined, locale) };
      const b = { name: "B", profile: buildProfile(other.cross, undefined, locale) };
      const match = buildMatchProfile(reading, a, b, locale);
      leaks(match, `match#${i}`, out);
      leaks(
        buildMatchReport(
          [...match.strengths, ...match.ordinary, ...match.frictions, ...match.neutral],
          cross,
          other.cross,
          readings,
          other.readings,
          "A",
          "B",
          locale,
        ),
        `matchReport#${i}`,
        out,
      );
    });
    leaks(thaiDayTable(locale), "thaiDays", out);
    leaks(products(locale), "products", out);
    expect(out).toEqual([]);
  });
});
