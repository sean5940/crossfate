import { describe, expect, it } from "vitest";

import { legacyBodyOpen, matchPageMode, paidSummaryVisible } from "../legacy-body-gate";
import type { ReportView } from "../report-view";

const UNCHANGED: ReportView = { kind: "unchanged" };
const PRE_OPEN: ReportView = { kind: "pre_open", product: "match-deep", subjectId: "s", title: "t", toc: [] };
const OPENED: ReportView = { kind: "opened", product: "match-deep", subjectId: "s", title: "t", sections: [], paidItems: null };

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

describe("궁합 페이지 갈래 판정", () => {
  // 갈래는 열어보기 단계(pre_open·opened)가 먼저이고 그다음이 무료 기간 기록 여부다.
  // 결제 확인 구매가 unchanged 로 떨어지면 잠긴 레이아웃이다. 열기 전 표시는 무료 기간 기록이어도 새 렌더다.
  it.each([
    { situation: "구매 기록이 없으면", view: UNCHANGED, purchase: null, mode: "locked" },
    { situation: "무료 기간 기록이면", view: UNCHANGED, purchase: FREE_PERIOD, mode: "legacy" },
    { situation: "열람 시각이 없는 결제 확인 구매가 기존 렌더로 떨어지면", view: UNCHANGED, purchase: PAID, mode: "locked" },
    { situation: "열기 전 표시가 나가는 결제 확인 구매면", view: PRE_OPEN, purchase: PAID, mode: "open_step" },
    { situation: "열기 전 표시가 나가는 무료 기간 기록이면", view: PRE_OPEN, purchase: FREE_PERIOD, mode: "open_step" },
    { situation: "연 뒤 표시가 나가는 결제 확인 구매면", view: OPENED, purchase: PAID, mode: "open_step" },
  ])("$situation 궁합 페이지는 $mode 갈래로 그린다", ({ view, purchase, mode }) => {
    expect(matchPageMode(view, purchase)).toBe(mode);
  });
});

describe("궁합 점수·등급 노출 판정", () => {
  // 열기 전과 연 뒤는 구매 행과 상관없이 보인다. 두 행은 서로 다른 갈래를 하나씩 지키려고 나눴다.
  // 기존 렌더 갈래에서는 무료 기간 기록만 보이고 구매 기록이 없거나 결제 확인 구매면 가려진다.
  it.each([
    { situation: "연 뒤 표시에서는", view: OPENED, purchase: PAID, outcome: "보인다" },
    { situation: "열기 전 표시에서는", view: PRE_OPEN, purchase: PAID, outcome: "보인다" },
    { situation: "기존 렌더 갈래의 무료 기간 기록이면", view: UNCHANGED, purchase: FREE_PERIOD, outcome: "보인다" },
    { situation: "기존 렌더 갈래에 구매 기록이 없으면", view: UNCHANGED, purchase: null, outcome: "가려진다" },
    { situation: "기존 렌더 갈래의 결제 확인 구매면", view: UNCHANGED, purchase: PAID, outcome: "가려진다" },
  ])("$situation 궁합 점수와 등급이 $outcome", ({ view, purchase, outcome }) => {
    expect(paidSummaryVisible(view, purchase)).toBe(outcome === "보인다");
  });
});
