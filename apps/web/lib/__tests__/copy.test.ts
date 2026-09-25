import { describe, expect, it } from "vitest";

import { compareGuides } from "../compareGuide";
import { getFaq } from "../faq";
import { systemGuides } from "../systemGuide";

/** 랜딩과 해설 페이지에 나가는 한국어 문장을 모은다. */
function guideCopy(): Array<[string, string]> {
  const out: Array<[string, string]> = [];
  for (const g of systemGuides("ko")) {
    const texts = [
      g.tagline,
      ...g.intro,
      ...g.how.map((h) => h.detail),
      ...g.strengths,
      ...g.limits,
      g.usage,
    ];
    texts.forEach((t) => out.push([g.slug, t]));
  }
  for (const c of compareGuides("ko")) {
    const texts = [
      c.tagline,
      ...c.difference,
      ...c.table.flatMap((r) => [r.left, r.right]),
      c.whenLeft,
      c.whenRight,
      c.together,
    ];
    texts.forEach((t) => out.push([c.slug, t]));
  }
  getFaq("ko").forEach((f) => out.push([f.q, f.a]));
  return out;
}

describe("안내 문구", () => {
  // 결과 화면 문구에서 걷어낸 표현들이 해설 페이지에도 남아 있었다.
  it("걷어낸 표현을 쓰지 않는다", () => {
    const banned = ["다만", "셈입니다", "뜻입니다", "정리했습니다"];
    const hits = guideCopy().flatMap(([where, t]) =>
      banned.filter((w) => t.includes(w)).map((w) => `${where}: ${w}`),
    );
    expect(hits).toEqual([]);
  });

  it("연결어미 뒤에 쉼표를 찍지 않는다", () => {
    const hits = guideCopy()
      .filter(([, t]) => /(다가|는데|지만|면서|어서|아서|니까|고), /.test(t))
      .map(([where, t]) => `${where}: ${t}`);
    expect(hits).toEqual([]);
  });

  // "해와 달과 날과 시각"처럼 셋 넘게 "와/과"로 잇던 문장을 막는다.
  it("여럿을 '와/과'로 줄줄이 잇지 않는다", () => {
    const hits = guideCopy()
      .filter(([, t]) => /[가-힣]+[와과] [가-힣]+[와과] [가-힣]+[와과] /.test(t))
      .map(([where, t]) => `${where}: ${t}`);
    expect(hits).toEqual([]);
  });

  // "축"은 계산 쪽 내부 용어다. 겉에는 "항목"이라고 쓴다.
  it("내부 용어 '축'을 쓰지 않는다", () => {
    const hits = guideCopy()
      .filter(([, t]) => /(^|[^가-힣])축([^적]|$)/.test(t))
      .map(([where, t]) => `${where}: ${t}`);
    expect(hits).toEqual([]);
  });
});
