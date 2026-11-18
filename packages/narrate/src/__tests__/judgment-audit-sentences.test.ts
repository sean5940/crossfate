import { describe, expect, it } from "vitest";

import {
  JUDGMENT_AUDIT,
  type AuditSentence,
  type JudgmentAuditRow,
} from "../audit/judgment-audit";
import { copyBook } from "../copy";
import { pack } from "../packs";
import type { NarrateLocale } from "../timing";

const LOCALES: readonly NarrateLocale[] = ["ko", "en"];

/**
 * 문장 데이터에서 그 행·값이 매인 글을 slot 순으로 뽑는다.
 * 대조표를 거치지 않고 결과 화면이 읽는 표(`copyBook`·`pack().domains`)를 직접 읽는다.
 */
function sentenceData(system: string, value: string, locale: NarrateLocale): readonly string[] | null {
  const [kind, id] = system.split(":");
  const side = value.endsWith("_negative") ? "negative" : "positive";

  if (kind === "axis" && id !== undefined) {
    const copy = (copyBook(locale) as unknown as Record<
      string,
      Record<"positive" | "negative", { points: string[] }>
    >)[id];
    return copy?.[side].points.slice(0, 2) ?? null;
  }
  if (kind === "domain" && id !== undefined) {
    const domains = pack(locale).domains;
    if (value.endsWith("_nuance")) {
      const nuance = (domains.nuance as Record<string, string>)[id];
      return nuance === undefined ? null : [nuance];
    }
    const copy = (
      domains.copy as unknown as Record<
        string,
        Record<"positive" | "negative", { headline: string; copy: string; points: string[] }>
      >
    )[id]?.[side];
    return copy ? [copy.headline, copy.copy, ...copy.points] : null;
  }
  return null;
}

/**
 * 대조표 `values` 의 문장 `after` 가 문장 데이터와 slot 마다 같은지 본다.
 * 뜻이 반대인 문장도 `after` 로 견주므로 반대 문장을 데이터에서 고치지 않았으면 여기서 걸린다.
 * 반대 문장인데 `after` 가 `before` 와 같은 경우는 `judgment-audit.test.ts` 의 형식 점검이 잡는다.
 * 어긋난 곳마다 한 줄을 내고 견준 문장 수를 함께 낸다. 기둥 행은 문장이 없어 건너뛴다.
 */
function afterMismatches(audit: readonly JudgmentAuditRow[]): { errors: string[]; compared: number } {
  const errors: string[] = [];
  let compared = 0;
  for (const row of audit) {
    if (row.area === "pillars") continue;
    for (const value of row.values) {
      for (const locale of LOCALES) {
        const id = `${row.system}/${value.value}/${locale}`;
        const data = sentenceData(row.system, value.value, locale);
        if (data === null) {
          errors.push(`no sentence data: ${id}`);
          continue;
        }
        const afters = value.sentences
          .filter((s) => s.locale === locale)
          .sort((a, b) => a.slot - b.slot)
          .map((s) => s.after);
        if (afters.length !== data.length) {
          errors.push(`sentence count: ${id} ${afters.length} != ${data.length}`);
        }
        data.forEach((text, slot) => {
          compared += 1;
          if (afters[slot] !== text) errors.push(`after differs: ${id}#${slot}`);
        });
      }
    }
  }
  return { errors, compared };
}

const koErrors = (audit: readonly JudgmentAuditRow[]): string[] =>
  afterMismatches(audit).errors.filter((e) => e.includes("/ko"));

function sentence(slot: number, before: string, over: Partial<AuditSentence> = {}): AuditSentence {
  return { locale: "ko", slot, before, opposite: false, after: before, ...over };
}

function a1Row(sentences: readonly AuditSentence[]): JudgmentAuditRow {
  return {
    system: "axis:A1",
    area: "personality",
    subAxis: "A1",
    name: "합성 행",
    nameEn: "Synthetic row",
    source: null,
    codeRule: null,
    sourceRef: "",
    sourceRule: "",
    codeRuleBefore: "",
    verdict: "mismatch",
    inputsFrom: [],
    values: [{ value: "A1_positive", sourceMeaning: "", sentences }],
    evidence: [],
  };
}

describe("judgment audit sentences", () => {
  it("sentence data equals audit after", () => {
    const { errors, compared } = afterMismatches(JUDGMENT_AUDIT);

    expect(errors).toEqual([]);
    // 범위 안 열다섯 행의 문장을 실제로 견줬는지 본다. 빈 표에서 거짓으로 통과하지 않게 한다.
    expect(compared).toBeGreaterThan(0);
  });

  it("뜻이 반대인 문장을 문장 데이터에서 고치지 않았으면 그 slot 을 잡아낸다", () => {
    const [first = "", second = ""] = copyBook("ko").A1.positive.points;
    const notRewritten = a1Row([
      sentence(0, first, { opposite: true, after: `${first} 고친 글` }),
      sentence(1, second),
    ]);
    const rewritten = a1Row([sentence(0, "옛 글", { opposite: true, after: first }), sentence(1, second)]);

    // 합성 행은 ko 문장만 가져 en 쪽 오류가 따로 나온다. ko 쪽만 본다.
    expect(koErrors([notRewritten])).toEqual(["after differs: axis:A1/A1_positive/ko#0"]);
    expect(koErrors([rewritten])).toEqual([]);
  });
});
