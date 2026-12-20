// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * 세 상품의 상세 자리(이번 주 01·올해 03·그룹 07)가 열기 전 표시와 열어보기 버튼에서 같은 상태 전환과 상품별 고지 Key 를 쓰는지 jsdom 에서 확인한다.
 * TC-fortune-calendar-018. 이번 주·올해는 `PeriodDeepArea` 를, 그룹은 `PreOpenBlock` 을 그린다.
 *
 * Key 는 화면 명세 01·03·07 의 레지스트리와, 문구는 UXDR-0006 2절 표(화면 명세 2·4·8절 열기 전 문구)와 먼저 맞춰 본다.
 *   uxkey:ux.fortune_calendar.01.open_button, uxkey:ux.fortune_calendar.03.open_button, uxkey:ux.fortune_calendar.07.open_button 처럼 KEY_PAIRS 에 글자 그대로 적었다.
 * 요청은 전역 fetch 대역이 받는다. 지연은 stubFetchPending, 500 은 stubFetch, 끊김은 stubFetchOffline 이다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach 로 cleanup 과 전역 되돌리기를 직접 부른다.
 */

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { PeriodDeepArea } from "@/components/fortune-calendar/PeriodDeepArea";
import { PreOpenBlock } from "@/components/fortune-calendar/PreOpenBlock";
import { periodDeepMessagesKo } from "@/components/fortune-calendar/messages";
import { periodOpenReducer } from "@/components/fortune-calendar/period-open-state";
import { deepScreenOf, openNoticeElement } from "@/components/fortune-calendar/ux-key";
import type { PeriodProduct } from "@/server/purchases/purchase-store";

import { found } from "../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";
import { GROUP_IDS, React, expectKeysEqualRegistry, expectMessagesEqual, stubFetch, stubFetchOffline, stubFetchPending } from "./support/shared";
import { follows, keyPairOf, keyedFc, keyedFcAll, tick } from "./support/widget-helpers";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));

afterEach(cleanup);
afterEach(() => {
  vi.unstubAllGlobals();
});

// 레지스트리 Key. 세 화면의 열기 전 표시와 열어보기 버튼 요소다.
const KEY_PAIRS = [
  keyPairOf("01", "deep_area", "uxkey:ux.fortune_calendar.01.deep_area"),
  keyPairOf("01", "toc_item", "uxkey:ux.fortune_calendar.01.toc_item"),
  keyPairOf("01", "anyone_opens_notice", "uxkey:ux.fortune_calendar.01.anyone_opens_notice"),
  keyPairOf("01", "open_button", "uxkey:ux.fortune_calendar.01.open_button"),
  keyPairOf("01", "open_progress", "uxkey:ux.fortune_calendar.01.open_progress"),
  keyPairOf("01", "open_error", "uxkey:ux.fortune_calendar.01.open_error"),
  keyPairOf("01", "section_title", "uxkey:ux.fortune_calendar.01.section_title"),
  keyPairOf("03", "deep_area", "uxkey:ux.fortune_calendar.03.deep_area"),
  keyPairOf("03", "toc_item", "uxkey:ux.fortune_calendar.03.toc_item"),
  keyPairOf("03", "anyone_opens_notice", "uxkey:ux.fortune_calendar.03.anyone_opens_notice"),
  keyPairOf("03", "open_button", "uxkey:ux.fortune_calendar.03.open_button"),
  keyPairOf("03", "open_progress", "uxkey:ux.fortune_calendar.03.open_progress"),
  keyPairOf("03", "open_error", "uxkey:ux.fortune_calendar.03.open_error"),
  keyPairOf("03", "section_title", "uxkey:ux.fortune_calendar.03.section_title"),
  keyPairOf("07", "toc_item", "uxkey:ux.fortune_calendar.07.toc_item"),
  keyPairOf("07", "open_notice", "uxkey:ux.fortune_calendar.07.open_notice"),
  keyPairOf("07", "open_button", "uxkey:ux.fortune_calendar.07.open_button"),
  keyPairOf("07", "open_progress", "uxkey:ux.fortune_calendar.07.open_progress"),
  keyPairOf("07", "open_error", "uxkey:ux.fortune_calendar.07.open_error"),
];

interface OpenCase {
  product: PeriodProduct;
  screen: "01" | "03" | "07";
  notice: "anyone_opens_notice" | "open_notice";
  periodKey: string;
  toc: readonly string[];
  request: { product: PeriodProduct; subjectId: string; periodKey: string; viewerResultId?: string };
  canonical: Record<string, string>;
  opened: unknown;
}

// 상세 이름이 들어간 칸(목차·열기 전 안내·오류)은 ADR-0029 2.9 에 따라 운영 문구 상수에서 읽는다. 나머지 칸은 UXDR-0006 2절 표(화면 명세 2·4·8절)의 글자다.
const WEEK_DEEP = periodDeepMessagesKo("week-deep", "2026-10-12", true);
const YEAR_DEEP = periodDeepMessagesKo("year-deep", "2026", true);
const GROUP_DEEP = periodDeepMessagesKo("group-deep", "2027", true);

const CASES: readonly OpenCase[] = [
  {
    product: "week-deep",
    screen: "01",
    notice: "anyone_opens_notice",
    periodKey: "2026-10-12",
    toc: [...WEEK_DEEP.notBought.contents],
    request: { product: "week-deep", subjectId: "m-fc-x", periodKey: "2026-10-12" },
    canonical: {
      tocHeading: "목차",
      preOpenNotice: WEEK_DEEP.preOpen.preOpenNotice,
      openNotice: "이 궁합 링크를 가진 사람은 짝을 포함해 누구나 열 수 있고, 누가 열든 그때부터 단순 변심으로는 환불할 수 없어요.",
      openButton: "열어보기",
      opening: "여는 중…",
      errorServer: WEEK_DEEP.preOpen.errorServer,
      errorOffline: WEEK_DEEP.preOpen.errorOffline,
    },
    opened: {
      status: "opened",
      body: {
        product: "week-deep",
        sections: {
          reading: "이번 주는 두 사람의 속도가 달라 보이기 쉬워요.",
          dateCourse: { timeSlot: "토요일 오후", placeKind: "전시 공간", activity: "마음에 드는 작품을 하나씩 골라 서로 이유 들려주기", text: "토요일 오후 · 전시 공간 · 마음에 드는 작품을 하나씩 골라 서로 이유 들려주기" },
          lotto: [
            [3, 11, 19, 24, 32, 41],
            [5, 8, 17, 26, 33, 44],
            [1, 14, 22, 29, 35, 40],
            [7, 12, 18, 27, 38, 45],
            [2, 9, 21, 30, 36, 43],
          ],
        },
      },
    },
  },
  {
    product: "year-deep",
    screen: "03",
    notice: "anyone_opens_notice",
    periodKey: "2026",
    toc: ["올해의 큰 흐름", "달마다 흐름", "올해의 조언"],
    request: { product: "year-deep", subjectId: "r-x", periodKey: "2026" },
    canonical: {
      tocHeading: "목차",
      preOpenNotice: YEAR_DEEP.preOpen.preOpenNotice,
      openNotice: "이 결과 링크를 가진 사람은 누구나 열 수 있고, 누가 열든 그때부터 단순 변심으로는 환불할 수 없어요.",
      openButton: "열어보기",
      opening: "여는 중…",
      errorServer: YEAR_DEEP.preOpen.errorServer,
      errorOffline: YEAR_DEEP.preOpen.errorOffline,
    },
    opened: {
      status: "opened",
      body: {
        product: "year-deep",
        sections: [
          { title: "올해의 큰 흐름", body: "쌓아 온 일을 정리하고 다음 걸음을 고르는 해예요." },
          { title: "달마다 흐름", body: "상반기에는 준비하고 하반기에는 사람을 만나요." },
          { title: "올해의 조언", body: "급한 결정은 한 번 더 확인하고 내려요." },
        ],
      },
    },
  },
  {
    product: "group-deep",
    screen: "07",
    notice: "open_notice",
    periodKey: "2027",
    toc: [GROUP_DEEP.notBought.contents[0] ?? "", GROUP_DEEP.notBought.contents[1] ?? "", "같이 일하는 요령"],
    request: { product: "group-deep", subjectId: GROUP_IDS.G, periodKey: "2027", viewerResultId: "r-b" },
    canonical: {
      tocHeading: "목차",
      preOpenNotice: GROUP_DEEP.preOpen.preOpenNotice,
      openNotice: GROUP_DEEP.preOpen.openNotice,
      openButton: "열어보기",
      opening: "여는 중…",
      errorServer: GROUP_DEEP.preOpen.errorServer,
      errorOffline: GROUP_DEEP.preOpen.errorOffline,
    },
    opened: { status: "opened", body: { product: "group-deep", body: { year: 2027, members: [] } } },
  },
];

function renderArea(open: OpenCase, onOpened: (body: unknown) => void) {
  const messages = periodDeepMessagesKo(open.product, open.periodKey, true);
  if (open.product === "group-deep") {
    return render(<PreOpenBlock screen="07" product="group-deep" toc={open.toc} messages={messages.preOpen} request={open.request} onOpened={onOpened} />);
  }
  const view = { kind: "pre_open" as const, product: open.product, subjectId: open.request.subjectId, periodKey: open.periodKey, toc: open.toc };
  return render(<PeriodDeepArea view={view} messages={messages} buyHref="/ko/checkout" />);
}

function openButtonOf(container: HTMLElement, open: OpenCase): HTMLButtonElement {
  return found(keyedFc<HTMLButtonElement>(container, open.screen, "open_button"), `${open.product} open_button`);
}

describe("상세 자리의 열어보기", () => {
  it("TC-fortune-calendar-018 상세 자리 컴포넌트가 세 상품에서 같은 상태 전환과 상품별 고지 Key 를 쓴다", async () => {
    // V4 먼저 대조: uxkey: 레지스트리 Key 와 UXDR-0006 2절 열기 전 문구
    expectKeysEqualRegistry(KEY_PAIRS);
    for (const open of CASES) {
      expectMessagesEqual({ ...periodDeepMessagesKo(open.product, open.periodKey, true).preOpen }, open.canonical);
    }

    for (const open of CASES) {
      const { product, screen, notice, canonical, request } = open;
      expect(deepScreenOf(product), `${product} 화면 번호`).toBe(screen);
      expect(openNoticeElement(product), `${product} 고지 요소 이름`).toBe(notice);

      // 열기 전 표시: 고지는 열어보기 버튼 바로 앞 형제이고 문구는 정본과 같다
      const first = renderArea(open, () => undefined);
      const firstButton = openButtonOf(first.container, open);
      const noticeElement = found(keyedFc(first.container, screen, notice), `${product} ${notice}`);
      expect(firstButton.previousElementSibling, `${product} 고지는 열어보기 버튼 바로 앞`).toBe(noticeElement);
      expect(noticeElement.textContent?.trim(), `${product} 고지 문구`).toBe(canonical.openNotice);
      expect(keyedFcAll(first.container, screen, "toc_item").map((item) => item.textContent?.trim()), `${product} 목차 항목`).toEqual([...open.toc]);
      cleanup();

      // (가) 응답이 늦을 때: 같은 버튼을 세 번 더 눌러도 요청은 한 번이다
      const onOpened = vi.fn();
      const pending = stubFetchPending();
      const slow = renderArea(open, onOpened);
      const button = openButtonOf(slow.container, open);
      fireEvent.click(button);
      fireEvent.click(button);
      fireEvent.click(button);
      fireEvent.click(button);
      const progress = found(keyedFc(button, screen, "open_progress"), `${product} 버튼 안 open_progress`);
      expect(progress.getAttribute("role"), `${product} 진행 중 표시의 role`).toBe("status");
      expect(progress.textContent, `${product} 진행 중 문구`).toBe(canonical.opening);
      expect(button.disabled, `${product} 기다리는 동안 버튼`).toBe(true);
      expect(button.getAttribute("aria-busy"), `${product} aria-busy`).toBe("true");
      expect(pending.fn, `${product} fetch 호출 수`).toHaveBeenCalledTimes(1);
      const [input, init] = found(pending.fn.mock.calls[0], `${product} 첫 fetch 호출`);
      expect(String(input), `${product} 요청 주소`).toContain("/api/fortune-calendar/open");
      expect(init?.method, `${product} 요청 방식`).toBe("POST");
      expect(JSON.parse(String(init?.body)), `${product} 요청 본문`).toEqual(request);
      expect(periodOpenReducer({ phase: "loading" }, { type: "press" }), `${product} loading 에서 press 를 받은 상태`).toEqual({ phase: "loading" });

      pending.release(Response.json(open.opened));
      if (product === "group-deep") {
        await waitFor(() => expect(onOpened).toHaveBeenCalledTimes(1));
        expect(onOpened, `${product} onOpened 인자`).toHaveBeenCalledWith(open.opened);
      } else {
        await waitFor(() => expect(keyedFcAll(slow.container, screen, "section_title").length).toBeGreaterThan(0));
        const titles = keyedFcAll(slow.container, screen, "section_title");
        const firstTitle = found(titles[0], `${product} 첫 section_title`);
        expect(keyedFcAll(slow.container, screen, "deep_area"), `${product} deep_area 는 하나`).toHaveLength(1);
        expect(firstTitle.getAttribute("tabindex"), `${product} 첫 섹션 제목 tabindex`).toBe("-1");
        expect(document.activeElement, `${product} 초점`).toBe(firstTitle);
      }
      cleanup();
      vi.unstubAllGlobals();

      // (나) 500 과 (다) 끊김: 오류 문구가 버튼 뒤에 서고 버튼은 다시 눌린다. 자동 재전송은 없다
      const failures = [
        { name: "500", expected: canonical.errorServer, install: () => stubFetch(async () => Response.json({ status: "error", code: "store_failed" }, { status: 500 })) },
        { name: "끊김", expected: canonical.errorOffline, install: () => stubFetchOffline() },
      ];
      for (const failure of failures) {
        const spy = failure.install();
        const failed = renderArea(open, () => undefined);
        const failedButton = openButtonOf(failed.container, open);
        fireEvent.click(failedButton);
        await waitFor(() => expect(keyedFc(failed.container, screen, "open_error")).not.toBeNull());
        const error = found(keyedFc(failed.container, screen, "open_error"), `${product} ${failure.name} open_error`);
        expect(error.getAttribute("role"), `${product} ${failure.name} 오류 role`).toBe("alert");
        expect(error.textContent, `${product} ${failure.name} 오류 문구`).toBe(failure.expected);
        expect(follows(failedButton, error), `${product} ${failure.name} 오류 문구는 버튼 뒤`).toBe(true);
        expect(failedButton.disabled, `${product} ${failure.name} 버튼을 다시 누를 수 있다`).toBe(false);
        await tick(50);
        expect(spy, `${product} ${failure.name} 자동 재전송 없이 fetch 한 번`).toHaveBeenCalledTimes(1);
        cleanup();
        vi.unstubAllGlobals();
      }
      expect(canonical.errorServer, `${product} 서버 오류판과 오프라인판 문구는 다르다`).not.toBe(canonical.errorOffline);
    }
  });
});
