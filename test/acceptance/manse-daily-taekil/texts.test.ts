// @vitest-environment node
import { describe, expect, it } from "vitest";

import {
  DAILY_TEXTS,
  DISCLAIMER_TEXT,
  MANSE_RULES_TEXT,
  TAEKIL_REASON_TEMPLATES,
  TAEKIL_RULES_TEXT,
  listAllTextTemplates,
} from "../../../packages/engines/src/manse-texts";

import {
  DISCLAIMER_MARKS,
  MANSE_RULE_MARKS,
  PURPOSES,
  STEMS_KO,
  TAEKIL_RULE_MARKS,
  forbiddenHits,
  missingMarks,
} from "./helpers";

describe("글 표", () => {
  it('TC-manse-daily-taekil-009 글 표의 모든 글에 금지 낱말이 없고 규칙 글과 참고용 문장이 표지를 담는다', () => {
    // 하루 글은 10×10 칸이고 빈 칸이 없다.
    expect(Object.keys(DAILY_TEXTS).sort()).toEqual([...STEMS_KO].sort());
    const dailyTexts: string[] = [];
    for (const dm of STEMS_KO) {
      expect(Object.keys(DAILY_TEXTS[dm]).sort(), dm).toEqual([...STEMS_KO].sort());
      for (const other of STEMS_KO) {
        expect(DAILY_TEXTS[dm][other].trim(), `${dm}×${other}`).not.toBe("");
        dailyTexts.push(DAILY_TEXTS[dm][other]);
      }
    }
    expect(dailyTexts).toHaveLength(100);

    // 까닭 글은 목적 넷에 모두 있다.
    expect(Object.keys(TAEKIL_REASON_TEMPLATES).sort()).toEqual([...PURPOSES].sort());
    const reasonTexts = PURPOSES.flatMap((purpose) => {
      const texts = Object.values(TAEKIL_REASON_TEMPLATES[purpose]).flatMap((t) => [t.sonFree, t.plain]);
      expect(texts.length, `${purpose} 까닭 글`).toBeGreaterThan(0);
      return texts;
    });

    // 모은 글이 모두 전체 목록에 있고 전체 목록에 금지 낱말이 없다.
    const all = listAllTextTemplates();
    const collected = [...dailyTexts, ...reasonTexts, MANSE_RULES_TEXT, TAEKIL_RULES_TEXT, DISCLAIMER_TEXT];
    expect(collected.filter((text) => !all.includes(text))).toEqual([]);
    expect(forbiddenHits(all)).toEqual([]);

    expect(missingMarks(MANSE_RULES_TEXT, MANSE_RULE_MARKS)).toEqual([]);
    expect(missingMarks(TAEKIL_RULES_TEXT, TAEKIL_RULE_MARKS)).toEqual([]);
    expect(missingMarks(DISCLAIMER_TEXT, DISCLAIMER_MARKS)).toEqual([]);
  });
});
