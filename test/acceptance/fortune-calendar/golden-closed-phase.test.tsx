// @vitest-environment jsdom

/**
 * TC-fortune-calendar-025: 세 단계를 모두 닫으면 궁합·결과 페이지가 기준 시각과 상관없이 이 에픽 전 렌더와 같다.
 * 예외 하나: 결과 페이지 위쪽 올해 운세 요약 줄은 2026-11-04 사용자 결정으로 한국 시간 1월 1일 0시에 그해 문장으로 바뀐다.
 * 같은 해의 시각끼리는 글자 그대로 견주고, 해를 넘는 비교는 요약 줄만 떼고 견준다. 골든은 2026 년 시각의 렌더 그대로다.
 *
 * baseline: green 이다. 골든 파일(__golden__/*.closed.html)은 이 에픽 전 렌더로 남기고, 평소에는 vitest 파일 스냅샷(toMatchFileSnapshot)으로 글자 그대로 견준다.
 * 처음 쓸 때만 `-u` 를 붙여 돌린다. `-u` 가 아니면 파일이 있는지 먼저 단언해, 없을 때 조용히 새로 쓰지 않고 실패한다.
 * 기준 시각은 가짜 타이머(Date 만)로 고정한다. 이 에픽 전 코드에는 now-source 모듈이 없어 모듈 대체를 쓰지 않는다.
 * 궁합 m-fc-x 에는 match-deep, 결과 r-x 에는 luck-deep 연 구매(ADR-0001 픽스처)를 두고 세션 O(소유 쿠키 없음)에서 그린다.
 * 이 파일은 Key 와 문구 상수를 쓰지 않아 key-check 도우미 대조가 없다(`ux.fortune_calendar.` 접두 Key 가 없다는 단언만 둔다).
 *
 * 골든 대체(epic-20261104 TASK-5, CR 대기): 두 골든을 TASK-5 머지(08de1663) 뒤 렌더로 다시 뽑았다. 바뀐 것은 그 에픽의 승인된
 * 화면 배치뿐이다. 궁합은 머리 영문 눈썹 「궁합」 제거와 공유 상자를 보내기 상자(`MatchShareBox`, Key 07.share_*)로 바꾼 것
 * (ADR-0029 2.8 「머리 영문 눈썹은 그리지 않는다」·「보내기 상자 MatchShareBox 는 … 같은 부품」), 결과는 머리 h1 하나 →
 * 유형 덩어리 → 운세 요약 → 세 묶음 접힌 구획(첫 구획 펼침) → 시기 특징 → 다음 행동 순서다(ADR-0029 2.1, UXDR-0022 결정).
 * 6축 점수·match-deep 본문·luck-deep 본문·올해 문장 글은 그대로다. ADR-0029 2.9 「다른 에픽 시험 맞추기」 가 fortune-calendar
 * 인수 시험의 순서 단언을 새 값으로 고치라고 정했다. 시각 넷의 같음 단언은 그대로다. AC-fortune-calendar-041 의
 * 「이 에픽 전 렌더와 같다」 문장 해석은 CR 을 기다린다.
 *
 * 골든 대체(epic-20261115-i2 TASK-1 시험 수정): 결과 골든을 TASK-1(PR #684) 렌더로 다시 뽑았다. 바뀐 것은 셋뿐이다.
 * 판정 문장 묶음 div(`ux.epic_20261115_i2.01.personality_traits`·`wealth_text`·`business_text`, class contents),
 * 묶음을 품은 구획 본문의 간격 클래스(space-y-2 → flex flex-col gap-2), 접힌 근거 보기 안 출처 줄(`source_note`)이다
 * (UXDR-0026·UXDR-0032, 테스트 계획 5절 「결과 화면 HTML 시험은 묶음 div 와 근거 보기 출처 줄 밖이 그대로」). 궁합 골든은 그대로다.
 *
 * 골든 대체(reading-accuracy-fix, ADR-0073 2.6): 시기 부호·지지 십신·태국 요일·달 황경을 고친 뒤 결과 골든을 다시 뽑았다.
 * 바뀐 것은 고친 판정이 고른 문장과 그 순서뿐이고 태그·Key·class 는 그대로다. 궁합 골든도 그대로다.
 *
 * 골든 대체(reading-accuracy-calendar, ADR-0080 2.5·2.8): 태국 피할 색을 고치고 세부형 자료를 다시 뽑은 뒤 결과 골든을 다시 뽑았다.
 * 바뀐 것은 셋뿐이다. 세부형이 고른 문장, 화요일 피할 색(노랑 → 흰색·크림), 결과 끝에 새로 붙은 계산 기준 안내 구획(`data-calc-basis`)이다.
 * 궁합 골든은 그대로다.
 *
 * 골든 대체(2026-12-24, 글 겹침 줄이기 PR #1120): 열 해 흐름·영역 덧붙임·애정과 직업 첫 두 문장을 사람마다 나눈 뒤 결과 골든을 다시 뽑았다.
 * 바뀐 것은 그 글뿐이고 태그·Key·class 는 그대로다. 궁합 골든도 그대로다.
 *
 * 골든 대체(feat/type-cell-names): 결과 골든의 계산 기준 문장이 해외 출생 시각 기준(52203cd5)으로 바뀌었다.
 * 궁합 골든에는 태어난 계절과 띠로 지은 별명 두 줄과 근거 한 줄이 더해졌다. 그 밖은 그대로다.
 *
 * 골든 대체(2026-12-25, feat/method-page·fix/privacy-promise): 결과 골든의 비교 접힘 안 두 곳이 바뀌었다. 그 밖은 그대로고 궁합 골든도 그대로다.
 * - 세션 O 는 소유 쿠키가 없어 링크를 받은 사람의 화면이다. 처리방침 3절에 맞춰 네 기둥·별자리·생명수·태어난 곳을 싣지 않으므로 체계별 요약 네 줄이 안내 한 줄이 됐다.
 * - 접힘 끝에 「사주 계산 방법」 링크 한 줄이 더해졌다.
 *
 * 골든 대체(2026-12-25, feat/recipient-screens): 세션 O 는 링크를 받은 사람이라 그 사람에게 맞춘 화면으로 두 골든이 바뀌었다. 그 밖은 그대로다.
 * - 결과: h1 글, 머리 아래 유형 조각(`ux.recipient_screens.01.*`), 빠진 행운 구획(태어난 해와 요일을 알려 준다), 끝 주 단추와 안내, 공유 안내 글.
 * - 궁합: 리포트 아래에 「나도 궁합 보기」 조각(`ux.recipient_screens.02.*`)이 더해졌다.
 *
 * 골든 대체(2026-12-26, fix/first-screen PR #1228): 휴대폰 첫 화면을 고친 뒤 두 골든을 다시 뽑았다. 글·태그·Key 는 그대로고 class 만 바뀌었다.
 * - 아래 메뉴: 쿠키 안내 위로 올라가지 않고 화면 바닥에 붙는다. 키보드 초점이 들어올 때만 안내 위로 올라간다.
 * - 언어 고르기: 폭 380 아래에서 옆 여백을 2 줄인다.
 *
 * 골든 대체(2026-12-26, fix/friend-board-2-review): 궁합 골든을 다시 뽑았다. 「나도 궁합 보기」 조각의 안내 글이 링크를 바로 받는 새 길을 말한다. 결과 골든은 그대로다.
 *
 * 골든 대체(2026-12-26, feat/match-score): 궁합 점수를 40~99 로 넓히고 총평을 두 문장으로 바꾼 뒤 궁합 골든만 다시 뽑았다.
 * 바뀐 것은 점수·등급·총평·갈래 카드 글과 등급의 줄바꿈 class 뿐이다. 결과 골든은 그대로다.
 * 골든 대체(2026-12-26, feat/match-card): 점수를 첫 화면에 두려고 이름 제목의 아래 여백을 줄여(mb-4 → mb-2) 궁합 골든을 다시 뽑았다. 바뀐 것은 그 class 하나다.
 *
 * 골든 대체(2026-12-26, fix/thai-day-table): 태국 요일의 방향과 피할 색을 태국 자료에 맞춘 뒤 두 골든을 다시 뽑았다.
 * 궁합은 화요일의 방향 한 낱말이, 결과는 계산 기준 안내의 태국 출처 글과 링크가 바뀌었다. 그 밖은 그대로다.
 * 골든 대체(2026-12-27, fix/home-links): 날짜 도구와 신년 운세 입구가 앱 안에서 옮기는 링크로 바뀌어 결과 골든의 `href` 가 속성 맨 뒤로 갔다. 속성을 정렬해 견주면 전과 같다.
 */

import { existsSync } from "node:fs";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";

import { useStore } from "../../../integration_test/acceptance/open-to-unlock/support/store-holder";
import { SESSION_O, resetSession, useSession } from "../../../integration_test/acceptance/open-to-unlock/support/sessions";
import { usePurchases } from "../../../integration_test/acceptance/fortune-calendar/support/holders";
import { purchaseSeed, settleRender, uxKeysInOrder } from "./support/shared";
import { summaryLines, withoutSummaryLines } from "./support/summary-lines";

vi.setConfig({ testTimeout: 120_000 }); // 첫 페이지 렌더가 페이지 모듈 전체를 불러와 전체 실행 부하에서 기본 5초를 넘긴다
// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/sessions")).nextHeadersSessionModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/lib/db", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).libDbModule,
}));
vi.mock("@/server/purchases/purchase-store", async (importOriginal) =>
  (await import("../../../integration_test/acceptance/fortune-calendar/support/module-mocks")).purchaseStoreModuleOf(await importOriginal<object>()),
);

const MOMENTS = [
  "2026-10-14T12:00:00+09:00",
  "2026-12-31T23:59:59+09:00",
  "2027-01-01T00:00:00+09:00",
  "2027-06-01T12:00:00+09:00",
] as const;

// jsdom 환경의 import.meta.url 은 http 주소라 파일 경로로 못 바꾼다. vitest 를 저장소 루트에서 돌리므로 루트 기준 경로를 쓴다.
const GOLDEN_DIR = `${process.cwd()}/test/acceptance/fortune-calendar/__golden__/`;
const MATCH_GOLDEN = `${GOLDEN_DIR}match-m-fc-x.closed.html`;
const RESULT_GOLDEN = `${GOLDEN_DIR}result-r-x.closed.html`;

const savedPhases = process.env.FORTUNE_CALENDAR_PHASES;

beforeEach(() => {
  delete process.env.FORTUNE_CALENDAR_PHASES;
  vi.useFakeTimers({ toFake: ["Date"] });
  const store = createMemoryPurchaseStore([purchaseSeed("match-deep", "opened"), purchaseSeed("luck-deep", "opened")]);
  usePurchases(store);
  useStore(store);
  useSession(SESSION_O);
});

afterEach(() => {
  vi.useRealTimers();
  resetSession();
  if (savedPhases === undefined) delete process.env.FORTUNE_CALENDAR_PHASES;
  else process.env.FORTUNE_CALENDAR_PHASES = savedPhases;
});

async function renderAt(moment: string, name: "match-page" | "result-page", id: string) {
  vi.setSystemTime(new Date(moment));
  return settleRender(name, { locale: "ko", id });
}

// vitest 가 -u 로 돌았는지 본다. 공개 API 가 없어 스냅샷 상태의 갱신 설정("all")을 읽는다.
function isUpdatingSnapshots(): boolean {
  const state = expect.getState() as { snapshotState?: { _updateSnapshot?: string } };
  return state.snapshotState?._updateSnapshot === "all";
}

/**
 * epic-20261115-2 가 공유 부품에 단 Key 속성(`ux.epic_20261115_2.*`)만 지운 HTML 이다. 요소와 다른 속성은 그대로 둔다.
 * 그 에픽은 속성만 더했으므로 이 속성을 빼면 골든을 뽑을 때의 렌더와 견줄 수 있다.
 */
function withoutShareTagKeys(html: string): string {
  return html.replace(/ data-ux-key="ux\.epic_20261115_2\.[^"]*"/g, "");
}

// 골든이 없으면 vitest 가 조용히 새로 쓰므로, -u 가 아닐 때는 파일이 있는지 먼저 단언한다.
async function expectGolden(html: string, path: string) {
  if (!isUpdatingSnapshots()) expect(existsSync(path), `골든 파일이 없다: ${path}`).toBe(true);
  await expect(withoutShareTagKeys(html)).toMatchFileSnapshot(path);
}

describe("단계를 닫은 궁합·결과 페이지", () => {
  it("TC-fortune-calendar-025 단계를 닫은 궁합·결과 페이지는 기준 시각과 상관없이 이 에픽 전 렌더와 같다", async () => {
    const matches = [];
    const results = [];
    for (const moment of MOMENTS) {
      matches.push(await renderAt(moment, "match-page", "m-fc-x"));
      results.push(await renderAt(moment, "result-page", "r-x"));
    }

    expect(matches.map((one) => one.thrown)).toEqual([null, null, null, null]);
    expect(results.map((one) => one.thrown)).toEqual([null, null, null, null]);

    const matchHtml = matches.map((one) => one.html);
    const resultHtml = results.map((one) => one.html);
    expect(matchHtml[0]?.length).toBeGreaterThan(0);
    expect(resultHtml[0]?.length).toBeGreaterThan(0);
    for (const html of [...matchHtml, ...resultHtml]) {
      expect(uxKeysInOrder(html).filter((key) => key.startsWith("ux.fortune_calendar."))).toEqual([]);
    }

    expect(matchHtml[1]).toBe(matchHtml[0]);
    expect(matchHtml[2]).toBe(matchHtml[0]);
    expect(matchHtml[3]).toBe(matchHtml[0]);
    // 결과 페이지는 같은 한국 시간 해(2026) 안의 두 시각이 글자 그대로 같다.
    expect(resultHtml[1]).toBe(resultHtml[0]);
    // 해를 넘으면 올해 운세 요약 줄만 그해 문장으로 바뀌고 나머지(6축 점수·luck-deep 본문 등)는 같다(2026-11-04 사용자 결정).
    expect(withoutSummaryLines(resultHtml[2] ?? "")).toBe(withoutSummaryLines(resultHtml[0] ?? ""));
    expect(withoutSummaryLines(resultHtml[3] ?? "")).toBe(withoutSummaryLines(resultHtml[0] ?? ""));
    const summaries = resultHtml.map((html) => summaryLines(html ?? ""));
    expect(summaries[0]?.[0]).toContain("2026");
    expect(summaries[1]).toEqual(summaries[0]);
    expect(summaries[2]?.[0]).toContain("2027");
    expect(summaries[3]).toEqual(summaries[2]);

    await expectGolden(matchHtml[0] ?? "", MATCH_GOLDEN);
    await expectGolden(resultHtml[0] ?? "", RESULT_GOLDEN);
  });
});
