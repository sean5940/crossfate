// @vitest-environment node
/** 날짜 도구 글이 여섯 언어에 빠짐없이 있고 다른 언어 글자가 섞이지 않았는지, 번역이 엔진 판정과 짝이 맞는지 본다. */
import type { BirthInput } from "@crossfate/engines";
import { dailyIljin, pickTaekil, type TaekilPurpose } from "@crossfate/engines/date-tools";
import { describe, expect, it } from "vitest";

import { computeDateTool } from "@/components/date-tools/compute";
import { localizeResult } from "@/components/date-tools/localize";
import type { AppLocale } from "@/i18n/config";
import { loadDateTools } from "@/lib/date-tools/load";
import { loadDateToolTexts, type DateToolTexts } from "@/lib/date-tools/texts";
import { monthOptions } from "@/lib/date-tools/today";

import { dateToolCopy, dateToolScreenCopy } from "..";
import { BRANCHES, STEMS } from "../codes";

const FOREIGN = ["en", "ja", "zh-hant", "th", "vi"] as const;
const PURPOSES: readonly TaekilPurpose[] = ["move", "marriage", "opening", "contract"];

const HANGUL = /[\u1100-\u11ff\u3130-\u318f\uac00-\ud7a3]/;
const THAI = /[\u0e00-\u0e7f]/;
const KANA = /[\u3040-\u30fa\u30fd-\u30ff]/;
const HAN = /[\u3400-\u9fff]/;
/** 그 언어 글에 나오면 안 되는 글자다. */
const MIXED: Readonly<Record<(typeof FOREIGN)[number], readonly RegExp[]>> = {
  en: [HANGUL, THAI, KANA, HAN, /[\u00c0-\u024f\u1e00-\u1eff]/],
  ja: [HANGUL, THAI],
  "zh-hant": [HANGUL, THAI, KANA],
  th: [HANGUL, KANA, HAN],
  vi: [HANGUL, THAI, KANA, HAN],
};

/** 「screen.manse.title」 꼴의 자리와 글이다. */
function leaves(value: unknown, path = ""): [string, string][] {
  if (typeof value === "string") return [[path, value]];
  if (typeof value !== "object" || value === null) return [];
  return Object.entries(value).flatMap(([key, child]) => leaves(child, path === "" ? key : `${path}.${key}`));
}

/** 틀의 자리 이름이다. 한국어 조사 표시(`{list:과}`)는 뗀다. */
function slots(text: string): string[] {
  return [...new Set([...text.matchAll(/\{(\w+)(?::[^}]*)?\}/g)].map(([, name]) => name ?? ""))].sort();
}

async function textsOf(locale: AppLocale): Promise<DateToolTexts> {
  const texts = await loadDateToolTexts(locale);
  if (texts === null) throw new Error(`${locale} 글이 없다`);
  return texts;
}

/** 다른 언어에만 적는 글이다. 음력 안내 둘은 한국 음력을 쓰는 한국어 화면에 두지 않고, 손 없는 날이 무엇인지는 한국어 화면의 머리에 적지 않는다. */
const EMPTY_IN_KOREAN = ["screen.taekil.lunarNote", "sonnal.indexLead", "sonnal.lunarNote"];

it("한국어 글은 다른 언어에만 적는 셋 말고는 비지 않는다", () => {
  const empty = leaves(dateToolCopy("ko")).filter(([, text]) => text.trim() === "");
  expect(empty.map(([path]) => path)).toEqual(EMPTY_IN_KOREAN);
});

describe.each(FOREIGN)("%s", (locale) => {
  const copy = leaves(dateToolCopy(locale));

  it("화면 글의 자리가 한국어와 같고 빈 글이 없다", () => {
    expect(copy.map(([path]) => path).sort()).toEqual(leaves(dateToolCopy("ko")).map(([path]) => path).sort());
    expect(copy.filter(([, text]) => text.trim() === "")).toEqual([]);
  });

  it("채울 자리는 한국어 틀에 있는 것만 쓴다", () => {
    const korean = new Map(leaves(dateToolCopy("ko")));
    // 영어는 날짜 자리에 서수를 쓴다.
    const extra = copy.flatMap(([path, text]) => {
      const known = slots(korean.get(path) ?? "");
      return slots(text)
        .filter((slot) => !known.includes(slot) && slot !== "ordinal")
        .map((slot) => `${path} ${slot}`);
    });
    expect(extra).toEqual([]);
  });

  it("다른 언어 글자가 섞이지 않는다", async () => {
    const all = [...copy, ...leaves(await textsOf(locale)), ...leaves(dateToolScreenCopy(locale).names)];
    const mixed = all.filter(([path, text]) => {
      // 까닭 글의 열쇠는 엔진 코드라 한글이다. 값만 본다.
      return MIXED[locale].some((letters) => letters.test(text)) && path !== "";
    });
    expect(mixed).toEqual([]);
  });

  it("간지와 오행과 십신 이름이 서로 다르다", () => {
    for (const [group, names] of Object.entries(dateToolScreenCopy(locale).names)) {
      const values = Object.values(names);
      expect(new Set(values).size, group).toBe(values.length);
      expect(values, group).not.toContain("");
    }
  });

  it("하루 글 백 칸이 모두 다르고 그날의 십신 이름을 담는다", async () => {
    const { daily } = await textsOf(locale);
    const { tenGods } = dateToolScreenCopy(locale).names;
    // 하루씩 옮기며 열 천간을 만난다. 2027-01-01 은 경진일이다.
    const seen = new Set<string>();
    for (let birth = 0; birth < 10; birth += 1) {
      for (let day = 0; day < 10; day += 1) {
        const at = (offset: number) => new Date(Date.UTC(2027, 0, 1 + offset)).toISOString().slice(0, 10);
        const read = dailyIljin({ date: at(birth) }, at(20 + day));
        if (!read.ok) throw new Error(read.error);
        const text = daily[STEMS.indexOf(read.dayMaster)]?.[STEMS.indexOf(read.iljin.stem)] ?? "";
        const name = tenGods[read.relation];
        expect(text, `${read.dayMaster}${read.iljin.stem} ${name}`).toContain(name);
        seen.add(text);
      }
    }
    expect(seen.size).toBe(100);
  });

  it("택일이 고를 수 있는 모든 십신에 까닭 글이 있고 남는 글이 없다", async () => {
    const { reason } = await textsOf(locale);
    const used = new Set<string>();
    for (const purpose of PURPOSES) {
      for (let birth = 0; birth < 10; birth += 1) {
        const input: BirthInput = { date: `1990-05-${String(11 + birth)}` };
        for (const month of monthOptions("2026-12-25")) {
          const picked = pickTaekil(input, purpose, month);
          if (!picked.ok) throw new Error(picked.error);
          for (const { relation } of picked.picks) used.add(`${purpose}.${relation}`);
        }
      }
    }
    expect(leaves(reason.text).map(([path]) => path).sort()).toEqual([...used].sort());
  });

  it("세 도구의 결과에 한글과 채우지 못한 자리가 없고 판정은 한국어와 같다", async () => {
    const engine = await loadDateTools();
    const [texts, screen] = [await textsOf(locale), dateToolScreenCopy(locale)];
    const input: BirthInput = { date: "1990-05-17", time: "08:30", gender: "male" };
    for (const tool of ["manse", "iljin", "taekil"] as const) {
      for (const purpose of tool === "taekil" ? PURPOSES : PURPOSES.slice(0, 1)) {
        const computed = computeDateTool(engine, { tool, input, today: "2027-01-05", purpose, month: "2027-02" });
        if (!computed.ok) throw new Error(computed.error);
        const korean = computed.result;
        const result = localizeResult(korean, texts, screen);
        if (result.tool === "manse" && korean.tool === "manse") {
          expect({ ...result.table, disclaimer: "" }).toEqual({ ...korean.table, disclaimer: "" });
          expect(result.rules.map(({ key }) => key)).toEqual(korean.rules.map(({ key }) => key));
        }
        const shown =
          result.tool === "manse"
            ? [result.table.disclaimer, ...result.rules.map(({ text }) => text)]
            : result.tool === "iljin"
              ? [result.daily.text, result.daily.relationLabel, result.daily.disclaimer]
              : [
                  result.picked.disclaimer,
                  result.picked.rules,
                  ...result.rules.map(({ text }) => text),
                  ...result.picked.picks.flatMap(({ relationLabel, reason }) => [relationLabel, reason]),
                ];
        for (const text of shown) expect(text).not.toMatch(/[{}]|undefined|[가-힣]/);
        if (result.tool === "taekil" && korean.tool === "taekil") {
          const facts = (each: typeof korean) =>
            each.picked.picks.map(({ date, relation, sonFree, lunar, iljin }) => ({ date, relation, sonFree, lunar, iljin }));
          expect(facts(result)).toEqual(facts(korean));
        }
      }
    }
  });
});

it("한국어는 엔진이 낸 글을 그대로 쓴다", async () => {
  expect(await loadDateToolTexts("ko")).toBeNull();
  const { names } = dateToolScreenCopy("ko");
  expect(Object.values(names.stems)).toEqual([...STEMS]);
  expect(Object.values(names.branches)).toEqual([...BRANCHES]);
});
