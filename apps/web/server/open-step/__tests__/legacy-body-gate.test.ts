import { describe, expect, it } from "vitest";

import { legacyBodyOpen, matchOgReveal, matchPageMode } from "../legacy-body-gate";
import type { ReportView } from "../report-view";

const UNCHANGED: ReportView = { kind: "unchanged" };
const PRE_OPEN: ReportView = { kind: "pre_open", product: "match-deep", subjectId: "s", title: "t", toc: [] };
const OPENED: ReportView = { kind: "opened", product: "match-deep", subjectId: "s", title: "t", sections: [], paidItems: null };
const UNCONFIRMED: ReportView = { kind: "unconfirmed", product: "match-deep", subjectId: "s", title: "t" };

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

describe("궁합 공유 이미지 노출 판정", () => {
  // 연 뒤와 무료 기간 기록은 점수·등급·개수를 모두 보이고 열기 전은 등급만 보인다.
  // 열기 전 행이 이 판정의 핵심이다. 점수 숫자와 개수가 미리보기로 새면 열기 전에 유료 항목을 보인 셈이다.
  // 기존 렌더 갈래의 구매 기록 없음과 결제 확인 구매는 아무것도 보이지 않는다.
  it.each([
    { situation: "연 뒤 표시에서는", view: OPENED, purchase: PAID, reveal: "full", outcome: "점수·등급·개수를 모두 보인다" },
    { situation: "열기 전 표시에서는", view: PRE_OPEN, purchase: PAID, reveal: "grade", outcome: "등급만 보인다" },
    { situation: "기존 렌더 갈래의 무료 기간 기록이면", view: UNCHANGED, purchase: FREE_PERIOD, reveal: "full", outcome: "점수·등급·개수를 모두 보인다" },
    { situation: "기존 렌더 갈래에 구매 기록이 없으면", view: UNCHANGED, purchase: null, reveal: "none", outcome: "아무것도 보이지 않는다" },
    { situation: "기존 렌더 갈래의 결제 확인 구매면", view: UNCHANGED, purchase: PAID, reveal: "none", outcome: "아무것도 보이지 않는다" },
    { situation: "결제 미확인 표시가 나가는 구매면", view: UNCONFIRMED, purchase: FREE_PERIOD, reveal: "none", outcome: "아무것도 보이지 않는다" },
  ])("$situation 궁합 공유 이미지는 $outcome", ({ view, purchase, reveal }) => {
    expect(matchOgReveal(view, purchase)).toBe(reveal);
  });
});
