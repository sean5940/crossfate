// @vitest-environment node
import { describe, expect, it } from "vitest";

import { listKoreanResultSentences } from "../korean-sentences";
import { STYLE_RULES_KO, findStyleViolations } from "../style-rules";

describe("문체 규칙 표", () => {
  it("규칙이 있고 id 가 겹치지 않으며 출처가 비어 있지 않다", () => {
    const ids = STYLE_RULES_KO.map((rule) => rule.id);
    expect(ids.length).toBeGreaterThan(0);
    expect(new Set(ids).size).toBe(ids.length);
    expect(STYLE_RULES_KO.filter((rule) => rule.source.trim() === "").map((rule) => rule.id)).toEqual([]);
  });
});

describe("findStyleViolations", () => {
  it("같은 금지어가 두 번 나오면 두 곳을 앞 순서대로 모두 낸다", () => {
    const hits = findStyleViolations("체계 이야기와 또 체계 이야기");
    expect(hits.map((hit) => hit.matched)).toEqual(["체계", "체계"]);
    expect(hits[0]!.index).toBeLessThan(hits[1]!.index);
  });

  it("연결어미 뒤 쉼표가 두 곳이면 쉼표 규칙이 두 번 걸린다", () => {
    const hits = findStyleViolations("걷다가, 쉬고 웃는데, 좋아요");
    expect(hits.filter((hit) => hit.ruleId === "pattern-comma-01")).toHaveLength(2);
  });

  it("위반이 없는 글에는 빈 목록을 낸다", () => {
    expect(findStyleViolations("약속 없는 금요일 저녁이 제일 심심해요.")).toEqual([]);
  });

  it("같은 글로 두 번 불러도 결과가 같다", () => {
    const text = "걷다가, 쉬고 웃는데, 좋아요";
    expect(findStyleViolations(text)).toEqual(findStyleViolations(text));
  });

  it("표의 금지어마다 그 낱말을 넣은 글이 자기 규칙 id 로 걸린다", () => {
    const missed = STYLE_RULES_KO.filter((rule) => rule.kind === "banned_word" && typeof rule.match === "string")
      .filter((rule) => !findStyleViolations(`앞 ${rule.match as string} 뒤`).some((hit) => hit.ruleId === rule.id))
      .map((rule) => rule.id);
    expect(missed).toEqual([]);
  });
});

describe("한국어 결과 문장 목록", () => {
  const sentences = listKoreanResultSentences();

  it("문장이 있고 key 가 겹치지 않는다", () => {
    expect(sentences.length).toBeGreaterThan(0);
    expect(new Set(sentences.map((s) => s.key)).size).toBe(sentences.length);
  });

  it("모든 문장에 문체 규칙 위반이 없다", () => {
    const violating = sentences
      .map((s) => ({ key: s.key, rules: findStyleViolations(s.text).map((hit) => hit.ruleId) }))
      .filter((s) => s.rules.length > 0)
      .map((s) => `${s.key} [${s.rules.join(",")}]`);
    expect(violating, "위반 글").toEqual([]);
  });

  it("축 설명과 교차 비교 문장은 빠지고 유형 설명은 든다", () => {
    const keys = sentences.map((s) => s.key);
    expect(keys.filter((k) => /^axes\.[^.]+\.about$/.test(k))).toEqual([]);
    expect(keys.filter((k) => k.startsWith("profile.systemLine"))).toEqual([]);
    expect(keys.some((k) => /^types\.names\..+\.blurb$/.test(k))).toBe(true);
  });
});
