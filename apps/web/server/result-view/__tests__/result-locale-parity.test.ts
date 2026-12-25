// @vitest-environment node
import { RICH_LOCALES } from "@crossfate/narrate";
import { describe, expect, it, vi } from "vitest";

import { getResultLayoutMessages } from "@/components/result-layout/messages";
import type { AppLocale } from "@/i18n/config";
import { subtypeFixtureInputs } from "@/test-support/subtype-sample";

import { assembleResultBody, type ResultBodyModel } from "../assemble";
import { buildResultReading } from "../result-reading";

vi.setConfig({ testTimeout: 60_000 });

const NOW = new Date("2026-11-20T03:00:00Z");
/** 유형마다 골고루 보도록 표본을 건너뛰며 고른다. */
const INPUTS = subtypeFixtureInputs()
  .filter((_, index) => index % 5 === 0)
  .map(({ input }) => input);

async function modelOf(input: (typeof INPUTS)[number], locale: AppLocale): Promise<ResultBodyModel> {
  return assembleResultBody({
    reading: await buildResultReading(input, locale, NOW),
    isCreator: true,
    saved: {},
    messages: getResultLayoutMessages(locale),
    paidSlotShown: false,
    purchased: false,
    saleOpen: false,
    salesOffSlot: "notice",
    nickname: null,
    titleFallback: "title",
    typeSlug: "slug",
    groupMessages: { self: "self", timing: "timing", more: "more" },
    luckDeepEntryShown: false,
    luckDeepEntryHref: null,
    luckDeepEntryLabel: null,
  });
}

/** 화면에 보이는 구획과 항목의 수다. 글은 언어마다 달라 견주지 않는다. */
function shapeOf(model: ResultBodyModel) {
  return {
    reactionItems: model.reactions?.items.map((item) => item.itemKey),
    timing: model.timing.band,
    sections: model.sections.map((section) => ({
      id: section.id,
      kind: section.kind,
      sentences: section.kind === "sentences" ? section.sentences.length : null,
      sourceNotes: "sourceNotes" in section ? section.sourceNotes?.map((note) => note.system) : undefined,
    })),
  };
}

describe("언어마다 같은 결과 구획", () => {
  it.each(["en", ...RICH_LOCALES] as const)("%s 결과는 한국어와 구획·문장 수·반응 항목·출처 줄이 같다", async (locale) => {
    expect(INPUTS.length).toBeGreaterThan(5);
    for (const input of INPUTS) {
      const [own, ko] = [await modelOf(input, locale), await modelOf(input, "ko")];
      expect(shapeOf(own), JSON.stringify(input)).toEqual(shapeOf(ko));
      expect(own.fortuneSummary.lines, JSON.stringify(input)).toHaveLength(ko.fortuneSummary.lines.length);
    }
  });

  it.each(["zh-hant", "th", "vi"] as const)("%s 결과는 출처 줄과 반응 항목 말고 한국어와 같은 구획을 낸다", async (locale) => {
    for (const input of INPUTS) {
      const sections = async (l: AppLocale) => shapeOf(await modelOf(input, l)).sections.map(({ id, kind }) => `${id}:${kind}`);
      expect(await sections(locale), JSON.stringify(input)).toEqual(await sections("ko"));
    }
  });
});
