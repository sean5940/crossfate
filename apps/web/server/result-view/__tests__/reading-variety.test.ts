import { AXES } from "@crossfate/axes";
import { axisLead, axisNuance, DECADE_BANDS, decadeLead } from "@crossfate/narrate";
import { expect, it } from "vitest";

import { FIXED_READING_REFERENCE_TIME } from "@/server/reading-reference-time";

import { buildResultReading } from "../result-reading";

const TEN_GODS = ["비견", "겁재", "식신", "상관", "정재", "편재", "정관", "편관", "정인", "편인"];
/** 나이대마다 그 안에 드는 구간 하나. */
const BAND_AGES = { youth: [13, 22], settle: [28, 37], middle: [43, 52], later: [58, 67], elder: [73, 82] } as const;

/** 1960년부터 하루가 아닌 97일 간격으로 160명. 이웃한 두 사람을 짝으로 견준다. */
async function readings(): Promise<Record<string, string[]>[]> {
  return Promise.all(
    Array.from({ length: 160 }, async (_, i) => {
      const input = {
        date: new Date(Date.UTC(1960, 0, 1 + i * 97)).toISOString().slice(0, 10),
        time: `${String((i * 7) % 24).padStart(2, "0")}:30`,
        gender: i % 3 === 0 ? ("male" as const) : ("female" as const),
      };
      const reading = await buildResultReading(input, "ko", FIXED_READING_REFERENCE_TIME, 2026);
      return {
        personality: [...reading.personality.features, ...reading.personality.others].map((s) => s.text),
        ...Object.fromEntries(
          reading.sections.flatMap((s) => (s.kind === "sentences" ? [[s.id, s.sentences.map((x) => x.text)]] : [])),
        ),
      };
    }),
  );
}

/** 두 사람의 글에서 똑같은 문장이 차지하는 비율의 평균. */
function overlap(people: string[][]): number {
  let sum = 0;
  let pairs = 0;
  people.forEach((a, i) =>
    people.slice(i + 1).forEach((b) => {
      const other = new Set(b);
      sum += (2 * a.filter((text) => other.has(text)).length) / (a.length + b.length);
      pairs += 1;
    }),
  );
  return sum / pairs;
}

it("두 사람의 결과 글은 평균 네 문장 가운데 한 문장 넘게 겹치지 않는다", async () => {
  const people = await readings();
  // 나누기 전에는 전체 0.44, 열 해 흐름 0.73 이었다.
  expect(overlap(people.map((p) => Object.values(p).flat()))).toBeLessThan(0.26);
  expect(overlap(people.map((p) => p.luck_flow!))).toBeLessThan(0.2);
});

it("십신 열 개와 나이대 다섯의 글이 모두 있고 서로 다르다", () => {
  const leads = TEN_GODS.flatMap((god) =>
    DECADE_BANDS.map((band) => decadeLead(god, BAND_AGES[band][0], BAND_AGES[band][1], "ko")),
  );
  expect(leads).not.toContain(null);
  expect(new Set(leads.map((lead) => lead!.headline)).size).toBe(50);
  expect(new Set(leads.map((lead) => lead!.copy)).size).toBe(50);
});

it("소축마다 덧붙임 한 줄이 있고 서로 다르다", () => {
  const lines = AXES.map((axis) => axisNuance(axis.id, "ko"));
  expect(lines).not.toContain(null);
  expect(new Set(lines).size).toBe(AXES.length);
});

it("한국어가 아니면 언어 묶음의 글을 쓰도록 null 을 준다", () => {
  expect(decadeLead("비견", 28, 37, "en")).toBeNull();
  expect(axisNuance("A1", "en")).toBeNull();
  expect(axisLead("C", true, "C2", "en")).toBeNull();
});
