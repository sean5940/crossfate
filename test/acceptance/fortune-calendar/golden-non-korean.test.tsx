// @vitest-environment jsdom

/**
 * TC-fortune-calendar-050: 한국어가 아닌 궁합·결과 페이지는 세 단계를 열어도 이 에픽 전 렌더와 같다.
 *
 * baseline: green 이다. 골든 파일(__golden__/<로캘>.match.html, <로캘>.result.html)은 이 에픽 전 렌더로 남기고,
 * 평소에는 vitest 파일 스냅샷(toMatchFileSnapshot)으로 글자 그대로 견준다.
 * 처음 쓸 때만 `-u` 를 붙여 돌린다. `-u` 가 아니면 파일이 있는지 먼저 단언해, 없을 때 조용히 새로 쓰지 않고 실패한다.
 * 로캘은 LOCALE_SETTINGS 키에서 ko 를 뺀 전부를 시험이 읽어서 돈다. 켜진 로캘만 세면 0개라, 페이지에 params.locale 을 직접 넘기고 ENABLED_LOCALES 에 지원 언어를 모두 넣어 꺼 둔 로캘의 404 를 푼다.
 * 단계는 FORTUNE_CALENDAR_PHASES 를 week,year,group 으로 정해 연다. 기준 시각은 가짜 타이머(Date 만)로 고정한다.
 * 궁합 m-fc-x 와 결과 r-x 에는 구매가 없고 세션 O(소유 쿠키 없음)에서 그린다.
 * 예외 하나: 결과 페이지 위쪽 올해 운세 요약 줄은 2026-11-04 사용자 결정으로 한국 시간 1월 1일 0시에 그해 문장으로 바뀐다.
 * 해를 넘는 결과 비교는 요약 줄만 떼고 견주고 요약 줄은 그해 숫자를 따로 단언한다. 골든은 2026 년 시각의 렌더 그대로다.
 * 이 파일은 Key 와 문구 상수를 쓰지 않아 key-check 도우미 대조가 없다(`ux.fortune_calendar.` 접두 Key 가 없다는 단언만 둔다).
 *
 * 골든 대체(epic-20261104 TASK-5, CR 대기): en 두 골든만 TASK-5 머지(08de1663) 뒤 렌더로 다시 뽑았다. 바뀐 것은 잠긴 궁합 배치
 * (유형 카드 → 잠긴 점수 → 보내기 상자 → 끝 요소, ADR-0029 2.8·UXDR-0022)와 결과 배치(ADR-0029 2.1)이고 새 영어 문구는
 * 화면 명세 UX-epic-20261104-03·07 3절의 영어 판 줄과 같다. 같은 커밋에서 단계를 연 렌더와 닫은 렌더가 로캘 여덟 모두 글자 그대로 같았다.
 * 나머지 일곱 로캘(ja·zh-hant·zh-hans·th·vi·id·ar)은 TASK-5 판이 그 로캘 화면에 한국어 문구(「궁합 보러 가기」·묶음 소제목·
 * 「두 사람의 유형」 등)를 그려 회귀였다. apps/web 이 그 로캘 문구(`i18n/<로캘>/result-screen.json`, 기존 `ui.json` 값)를 읽게
 * 고친 뒤 일곱 로캘 골든도 다시 뽑았다. 차이는 위와 같은 배치뿐이다. 남은 한글 「링크 복사」 는 시험 도우미가 ko I18nProvider 로
 * 감싸서 생기고 결과 골든의 한글 조각은 이 에픽 전 골든에도 있던 것이다.
 *
 * 골든 대체(epic-20261115-i2 TASK-1 시험 수정): 결과 골든 여덟을 TASK-1(PR #684) 렌더로 다시 뽑았다. 바뀐 것은 판정 문장
 * 묶음 div(`ux.epic_20261115_i2.01.*`, class contents)와 묶음을 품은 구획 본문의 간격 클래스(space-y-2 → flex flex-col gap-2)이고
 * en 은 접힌 근거 보기 안 출처 줄(`source_note`)이 더 붙었다(UXDR-0026·UXDR-0032). 궁합 골든 여덟은 그대로다.
 * 이 골든은 integration_test/acceptance/fortune-calendar/non-korean-hidden.test.ts(TC-fortune-calendar-051)도 읽는다.
 *
 * 골든 대체(reading-accuracy-fix, ADR-0073 2.6): 시기 부호·지지 십신·태국 요일·달 황경을 고친 뒤 결과 골든 여덟을 다시 뽑았다.
 * 바뀐 것은 고친 판정이 고른 문장과 그 순서뿐이고 태그·Key·class 는 그대로다. 궁합 골든 여덟은 그대로다.
 *
 * 골든 대체(reading-accuracy-calendar, ADR-0080 2.5·2.8): 태국 피할 색을 고치고 세부형 자료를 다시 뽑은 뒤 결과 골든 여덟을 다시 뽑았다.
 * 여덟 모두 화요일 피할 색(노랑 → 흰색·크림)이 바뀌었다. en 은 세부형이 고른 문장도 바뀌고 결과 끝에 계산 기준 안내 구획(`data-calc-basis`)이 붙었다.
 * 나머지 일곱 로캘은 색 말고 바뀐 것이 없다. 궁합 골든 여덟은 그대로다.
 *
 * 골든 대체(해외 출생 시각, 52203cd5): 해외에서 태어난 사람의 시각도 도시 경도로 옮기면서 계산 기준 안내의 23시·경도·표준시 문장이 바뀌었다.
 * 결과 골든 여덟에서 바뀐 것은 그 문장뿐이고 궁합 골든 여덟은 그대로다.
 *
 * 골든 대체(feat/type-cell-names): 태어난 날 별명을 다섯 언어로 넓혔다. en·ja·zh-hant·th·vi 결과 골든에 별명·글·근거 문장이,
 * 같은 다섯 언어의 궁합 골든에 계절 별명 두 줄과 근거 한 줄이 더해졌다. 별명 글이 없는 zh-hans·id·ar 은 그대로다.
 *
 * 골든 대체(feat/result-type-locales): ja 결과 골든의 성격·재물·시기 문장이 세부형 문장으로 바뀌고 접힌 근거 보기 안에 출처 줄이 붙었다.
 * ja 결과·궁합 골든의 메뉴에 유형 목록이 더해졌다. ja·zh-hant·zh-hans 결과의 올해 요약은 전각 마침표에서 나눠 한 줄이 세 줄이 됐다. 나머지는 그대로다.
 *
 * 골든 대체(feat/santong-locales): 일본어 메뉴에 산통이 들어가 ja 두 골든에 메뉴 항목 하나가 더해졌다.
 * 그 밖의 언어는 그대로다.
 *
 * 골든 대체(feat/result-type-locales-3): zh-hant·th·vi 결과 골든의 성격·재물·시기 문장이 세부형 문장으로 바뀌고 접힌 근거 보기 안에 출처 줄이 붙었다.
 * 세 언어 메뉴에 유형 목록이 더해졌다. th 올해 요약은 문장마다 줄을 나눠 한 줄이 세 줄이 됐다. 나머지는 그대로다.
 *
 * 골든 대체(feat/santong-locales-2): 번체 중국어·태국어·베트남어 메뉴에도 산통이 들어가 세 언어의 두 골든에 메뉴 항목 하나가 더해졌다.
 * 그 밖의 언어는 그대로다.
 *
 * 골든 대체(2026-12-25, feat/method-page·fix/privacy-promise): 결과 골든 여덟의 비교 접힘 안이 바뀌었다. 궁합 골든 여덟은 그대로다.
 * - 세션 O 는 소유 쿠키가 없어 링크를 받은 사람의 화면이다. 처리방침 3절에 맞춰 네 기둥·별자리·생명수·태어난 곳을 싣지 않으므로 체계별 요약 네 줄이 안내 한 줄이 됐다.
 * - en·ja 는 접힘 끝에 계산 방법 링크 한 줄이 더해졌다.
 *
 * 골든 대체(2026-12-25, feat/recipient-screens): 세션 O 는 링크를 받은 사람이라 그 사람에게 맞춘 화면으로 열여섯 골든이 모두 바뀌었다. 그 밖은 그대로다.
 * - 결과 여덟: h1 글, 머리 아래 유형 조각(`ux.recipient_screens.01.*`), 빠진 행운 구획(태어난 해와 요일을 알려 준다), 끝 주 단추와 안내, 공유 안내 글.
 * - 궁합 여덟: 끝에 「나도 궁합 보기」 조각(`ux.recipient_screens.02.*`)이 더해졌다.
 *
 * 골든 대체(2026-12-26, fix/first-screen PR #1228): 휴대폰 첫 화면을 고친 뒤 열여섯 골든을 모두 다시 뽑았다. 글·태그·Key 는 그대로고 class 만 바뀌었다.
 * - 아래 메뉴: 쿠키 안내 위로 올라가지 않고 화면 바닥에 붙는다. 키보드 초점이 들어올 때만 안내 위로 올라간다.
 * - 언어 고르기: 폭 380 아래에서 옆 여백을 2 줄인다.
 *
 * 골든 대체(2026-12-26, fix/friend-board-2-review): 궁합 골든 여덟을 다시 뽑았다. 「나도 궁합 보기」 조각의 안내 글이 링크를 바로 받는 새 길을 말한다. 결과 골든 여덟은 그대로다.
 * 골든 대체(2026-12-26, feat/match-card): 점수를 첫 화면에 두려고 이름 제목의 아래 여백을 줄여(mb-4 → mb-2) 궁합 골든 여덟을 다시 뽑았다. 바뀐 것은 그 class 하나다.
 *
 * 골든 대체(2026-12-26, fix/thai-day-table): 태국 요일의 방향과 피할 색을 태국 자료에 맞춘 뒤 결과 골든 여덟을 다시 뽑았다.
 * 바뀐 것은 계산 기준 안내의 태국 출처 글과 링크뿐이다. 궁합 골든 여덟은 그대로다.
 * 골든 대체(2026-12-27, fix/home-links): 날짜 도구와 신년 운세 입구가 앱 안에서 옮기는 링크로 바뀌어 결과 골든의 `href` 가 속성 맨 뒤로 갔다. 속성을 정렬해 견주면 전과 같다.
 * 골든 대체(2026-12-27, feat/tools-seven-th-zh): 계산 방법 화면을 번체와 태국어로 열어 zh-hant·th 결과 골든의 비교 접힘 끝에 그 화면으로 가는 링크 한 줄이 더해졌다. 그 밖의 골든은 그대로다.
 */

import { existsSync } from "node:fs";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { LOCALE_SETTINGS } from "@/i18n/config";
import { isFortuneCalendarLocale } from "@/i18n/fortune-calendar-locales";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";

import { useStore } from "../../../integration_test/acceptance/open-to-unlock/support/store-holder";
import { SESSION_O, resetSession, useSession } from "../../../integration_test/acceptance/open-to-unlock/support/sessions";
import { usePurchases } from "../../../integration_test/acceptance/fortune-calendar/support/holders";
import { settleRender, uxKeysInOrder } from "./support/shared";
import { summaryLines, withoutSummaryLines } from "./support/summary-lines";

// 페이지는 켜지 않은 로캘이면 404 로 보낸다(pageLocale). 환경 설정은 config.ts 를 불러올 때 한 번 읽히므로 import 보다 먼저 정한다.
vi.hoisted(() => {
  process.env.ENABLED_LOCALES = "ko,en,ja,zh-hant,zh-hans,th,vi,id,ar";
});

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

const MOMENTS = ["2026-10-14T12:00:00+09:00", "2027-01-01T00:00:00+09:00"] as const;

const NON_KOREAN_LOCALES = Object.keys(LOCALE_SETTINGS).filter((locale) => locale !== "ko");

// jsdom 환경의 import.meta.url 은 http 주소라 파일 경로로 못 바꾼다. vitest 를 저장소 루트에서 돌리므로 루트 기준 경로를 쓴다.
const GOLDEN_DIR = `${process.cwd()}/test/acceptance/fortune-calendar/__golden__/`;

beforeEach(() => {
  vi.stubEnv("FORTUNE_CALENDAR_PHASES", "week,year,group");
  vi.useFakeTimers({ toFake: ["Date"] });
  const store = createMemoryPurchaseStore([]);
  usePurchases(store);
  useStore(store);
  useSession(SESSION_O);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  resetSession();
});

async function renderAt(moment: string, name: "match-page" | "result-page", locale: string, id: string) {
  vi.setSystemTime(new Date(moment));
  return settleRender(name, { locale, id });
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

describe("한국어가 아닌 궁합·결과 페이지", () => {
  it("TC-fortune-calendar-050 한국어가 아닌 궁합·결과 페이지는 글이 없는 언어면 단계를 열어도 이 에픽 전 렌더와 같다", async () => {
    expect(NON_KOREAN_LOCALES.length).toBeGreaterThan(0);

    for (const locale of NON_KOREAN_LOCALES) {
      // 글이 있는 언어는 단계를 열면 구획이 생긴다. 단계를 닫은 렌더를 골든과 견주고 연 렌더는 TC-fortune-calendar-051 이 본다.
      vi.stubEnv("FORTUNE_CALENDAR_PHASES", isFortuneCalendarLocale(locale) ? "" : "week,year,group");
      const matches = [];
      const results = [];
      for (const moment of MOMENTS) {
        matches.push(await renderAt(moment, "match-page", locale, "m-fc-x"));
        results.push(await renderAt(moment, "result-page", locale, "r-x"));
      }

      expect(matches.map((one) => one.thrown), `${locale} 궁합`).toEqual([null, null]);
      expect(results.map((one) => one.thrown), `${locale} 결과`).toEqual([null, null]);

      const matchHtml = matches.map((one) => one.html);
      const resultHtml = results.map((one) => one.html);
      expect(matchHtml[0]?.length, `${locale} 궁합 HTML`).toBeGreaterThan(0);
      expect(resultHtml[0]?.length, `${locale} 결과 HTML`).toBeGreaterThan(0);
      for (const html of [...matchHtml, ...resultHtml]) {
        expect(uxKeysInOrder(html).filter((key) => key.startsWith("ux.fortune_calendar."))).toEqual([]);
      }

      expect(matchHtml[1], `${locale} 궁합 두 시각`).toBe(matchHtml[0]);
      // 해를 넘으면 올해 운세 요약 줄만 그해 문장으로 바뀌고 나머지는 같다(2026-11-04 사용자 결정).
      expect(withoutSummaryLines(resultHtml[1] ?? ""), `${locale} 결과 두 시각`).toBe(withoutSummaryLines(resultHtml[0] ?? ""));
      const summaries = resultHtml.map((html) => summaryLines(html ?? ""));
      expect(summaries[0]?.join(" "), `${locale} 2026 요약`).toContain("2026");
      expect(summaries[1]?.join(" "), `${locale} 2027 요약`).toContain("2027");

      await expectGolden(matchHtml[0] ?? "", `${GOLDEN_DIR}${locale}.match.html`);
      await expectGolden(resultHtml[0] ?? "", `${GOLDEN_DIR}${locale}.result.html`);
    }
    // 여러 언어 페이지를 렌더해 혼자서도 4초를 넘긴다. 전체 실행 부하에서 기본 5초를 넘겨 거짓 실패가 났다.
  }, 30_000);
});
