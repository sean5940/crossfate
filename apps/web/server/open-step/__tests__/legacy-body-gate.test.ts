import { describe, expect, it } from "vitest";

import { legacyBodyOpen, paidSummaryVisible } from "../legacy-body-gate";
import type { ReportView } from "../report-view";

const UNCHANGED: ReportView = { kind: "unchanged" };
const PRE_OPEN: ReportView = { kind: "pre_open", product: "match-deep", subjectId: "s", title: "t", toc: [] };
const OPENED: ReportView = { kind: "opened", product: "match-deep", subjectId: "s", title: "t", sections: [] };

// 돈을 받지 않고 열어 준 기록은 settled 가 거짓이고 결제가 확인된 구매는 참이다.
const FREE_PERIOD = { settled: false };
const PAID = { settled: true };

describe("기존 렌더 본문 개방 판정", () => {
  // 결제 확인 구매 행이 이 판정의 핵심이다. 열람 시각이 없는 결제 확인 구매의 본문을 기존 렌더로 만들면 열어보기 단계를 건너뛴 셈이다.
  // 마지막 행은 열기 전 표시와 기존 렌더 본문이 한 화면에 함께 나오지 않는지 본다.
  it.each([
    { situation: "구매 기록이 없으면", view: UNCHANGED, purchase: null, outcome: "열지 않는다" },
    { situation: "무료 기간 기록이면", view: UNCHANGED, purchase: FREE_PERIOD, outcome: "연다" },
    { situation: "결제가 확인된 구매면", view: UNCHANGED, purchase: PAID, outcome: "열지 않는다" },
    { situation: "열기 전 표시가 나가는 무료 기간 기록이면", view: PRE_OPEN, purchase: FREE_PERIOD, outcome: "열지 않는다" },
  ])("$situation 기존 렌더로 본문을 $outcome", ({ view, purchase, outcome }) => {
    expect(legacyBodyOpen(view, purchase)).toBe(outcome === "연다");
  });
});

describe("궁합 점수·등급 노출 판정", () => {
  // 점수는 열어보기를 누르는 순간 제공이 시작되는 유료 항목이라 연 뒤에만 보이고 열기 전에는 구매 행과 상관없이 가려진다.
  // 열기 전 두 행은 결제 확인 구매와 무료 기간 기록이 둘 다 열기 전 갈래에서 새지 않는지 하나씩 본다.
  // 기존 렌더 갈래에서는 무료 기간 기록만 보이고 구매 기록이 없거나 결제 확인 구매면 가려진다.
  it.each([
    { situation: "연 뒤 표시에서는", view: OPENED, purchase: PAID, outcome: "보인다" },
    { situation: "열기 전 표시의 결제 확인 구매면", view: PRE_OPEN, purchase: PAID, outcome: "가려진다" },
    { situation: "열기 전 표시의 무료 기간 기록이면", view: PRE_OPEN, purchase: FREE_PERIOD, outcome: "가려진다" },
    { situation: "기존 렌더 갈래의 무료 기간 기록이면", view: UNCHANGED, purchase: FREE_PERIOD, outcome: "보인다" },
    { situation: "기존 렌더 갈래에 구매 기록이 없으면", view: UNCHANGED, purchase: null, outcome: "가려진다" },
    { situation: "기존 렌더 갈래의 결제 확인 구매면", view: UNCHANGED, purchase: PAID, outcome: "가려진다" },
  ])("$situation 궁합 점수와 등급이 $outcome", ({ view, purchase, outcome }) => {
    expect(paidSummaryVisible(view, purchase)).toBe(outcome === "보인다");
  });
});
