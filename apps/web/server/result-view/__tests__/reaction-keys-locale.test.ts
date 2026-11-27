// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

import { syntheticSample604 } from "@/test-support/timing-sample";

// 루트 node_modules 에는 server-only 가 없고 apps/web 에만 있다. 실제 파일 경로로 대체한다.
vi.mock("@/node_modules/server-only/index.js", () => ({}));

import { FIXED_READING_REFERENCE_TIME } from "../../reading-reference-time";
import { reactionItemsForLocale, reactionKeysOfResult } from "../reaction-keys";
import { buildResultReading } from "../result-reading";
import type { ResultReading, ResultReadingSource } from "../result-reading-source";
import { TIMING_ITEM_SYSTEM } from "../timing-item";

// 표본 604명의 결과 읽기를 언어 둘로 만든다. 병렬 부하에서 기본 한도를 넘길 수 있어 시험과 훅 한도를 함께 올린다.
vi.setConfig({ testTimeout: 300_000, hookTimeout: 300_000 });

/** 결과 하나의 언어별 읽기를 돌려주고 불린 언어를 적어 두는 읽기 원천이다. */
function recordingSource(readings: Record<string, ResultReading>): { source: ResultReadingSource; locales: string[] } {
  const locales: string[] = [];
  const source: ResultReadingSource = {
    reading: async (_resultId, locale) => {
      locales.push(locale);
      return readings[locale] ?? null;
    },
  };
  return { source, locales };
}

describe("반응 항목 키의 언어", () => {
  it("reaction keys are language independent", async () => {
    let compared = 0;
    for (const { id, input } of syntheticSample604()) {
      const ko = await buildResultReading(input, "ko", FIXED_READING_REFERENCE_TIME);
      const en = await buildResultReading(input, "en", FIXED_READING_REFERENCE_TIME);
      // 켜지지 않은 언어 문맥은 한국어 읽기에서 언어 칸만 바꾼 사본으로 만든다.
      const zz = { ...ko, locale: "zz" } as unknown as ResultReading;
      const screenKeys = (localized: ResultReading) => reactionItemsForLocale(ko, localized).map((item) => item.itemKey);
      const { source, locales } = recordingSource({ ko, en });

      const apiKeys = await reactionKeysOfResult(source, id);

      expect(screenKeys(en), `${id} en 화면 키`).toEqual(screenKeys(ko));
      expect(screenKeys(zz), `${id} zz 화면 키`).toEqual(screenKeys(ko));
      expect(apiKeys?.filter((key) => !key.startsWith(`${TIMING_ITEM_SYSTEM}:`)), `${id} 반응 API 키(시기 뺌)`).toEqual(screenKeys(ko));
      expect(locales, `${id} 반응 API 가 읽은 언어`).toEqual(["ko"]);
      compared += screenKeys(ko).length;
    }
    // 화면 항목이 하나도 없으면 빈 목록끼리만 견준다.
    expect(compared).toBeGreaterThan(0);
  });

  it("결과를 찾지 못하면 반응 항목 키 목록이 null 이다", async () => {
    const { source } = recordingSource({});

    expect(await reactionKeysOfResult(source, "s-none-1")).toBeNull();
  });
});
