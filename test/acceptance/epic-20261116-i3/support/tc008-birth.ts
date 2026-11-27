/**
 * TC-008(calc_start, jsdom) 도움이다. 출생 입력 화면·유형 페이지를 렌더하고 GA4 대역의 `calc_start` 호출을 읽는다.
 *
 * - 시험 파일은 머리의 `vi.mock` 줄(`env.test.tsx` 와 같은 모음)을 먼저 걸어야 한다.
 * - 대역은 `placeProbe(consent)` 로 놓고 `closeProbes()` 로 걷는다. 동의 상태는 `installProbe` 의 `consent` 인자(`null` 은 아직 안 고른 상태)다.
 * - 이 모듈 안에서는 단언하지 않는다.
 */

import { act, cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import type { ReactElement } from "react";

import { resetConsentForTest } from "@/lib/analytics/consent-client";

import { loadAxes } from "../../../../integration_test/acceptance/epic-20261116-i3/support/heads";
import { React } from "../../../../integration_test/acceptance/open-to-unlock/support/web-modules";
import { customParamsOf, eventNamesOf, eventsOf, installProbe, resetProbe, type Probe, type ProbeConsent } from "./ga4-head";

/** 이 에픽의 화면 Key 다(테스트 계획 1절). */
export const CALC_START_MARK_KEY = "ux.epic_20261116_i3.03.calc_start_mark";

/** 픽스처 입력 p: 생년월일·성별·출생 시각·출생지·닉네임이 모두 채워진 한 건이다. */
export const P = { date: "1983-07-21", gender: "female", time: "04:35", place: "부산", nickname: "달빛" } as const;
/** 잘못된 날짜다. p 의 생년월일에서 날짜만 달에 없는 값으로 바꿨다. */
export const INVALID_DATE = "1983-02-30";

const openProbes: Probe[] = [];

/** 분석 상태를 처음으로 돌리고 대역을 놓는다. `null` 은 동의를 아직 고르지 않은 상태다. */
export function placeProbe(consent: ProbeConsent = "granted"): Probe {
  const probe = installProbe(consent);
  resetConsentForTest();
  openProbes.push(probe);
  return probe;
}

/** 놓은 대역을 모두 걷고 동의 쿠키를 지운다. `afterEach` 에서 부른다. */
export function closeProbes(): void {
  // 나중에 놓은 대역부터 걷는다. 대역이 환경 값을 이전 값으로 되돌려서 거꾸로 걷으면 남는 값이 생긴다.
  for (const probe of openProbes.splice(0).reverse()) resetProbe(probe);
  resetConsentForTest();
  for (const attributes of ["", "; Domain=crossfate.app", "; Domain=.crossfate.app"]) document.cookie = `analytics_consent=; Path=/; Max-Age=0${attributes}`;
}

/** 효과가 돌 시간을 준다. 이벤트가 없는 것을 단언하기 전에도 쓴다. */
export async function flush(ms = 60): Promise<void> {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, ms));
  });
}

/** 출생 정보 입력 화면(한국어)을 렌더하고 효과가 돌 때까지 기다린다. `strict` 면 `React.StrictMode` 로 감싼다. */
export async function openBirth(strict = false): Promise<ReturnType<typeof render>> {
  const { birthPageElement } = await import("@/components/start-intent/birth-flow");
  const element = await birthPageElement("ko");
  const view = render(strict ? React.createElement(React.StrictMode, null, element) : (element as ReactElement));
  await flush();
  return view;
}

/** 유형 페이지(한국어, 첫 유형)를 렌더하고 효과가 돌 때까지 기다린다. */
export async function openTypePage(): Promise<ReturnType<typeof render>> {
  const { I18nProvider } = await import("@/i18n/client");
  const { getMessages, pickClientMessages } = await import("@/i18n/messages");
  const { typePageSlug } = await import("@/server/type-pages/type-page-content");
  const { TYPE_KEYS } = await loadAxes();
  const page = (await import("@/app/[locale]/type/[slug]/page")) as {
    default: (props: { params: Promise<{ locale: string; slug: string }> }) => Promise<ReactElement>;
  };
  const element = await page.default({ params: Promise.resolve({ locale: "ko", slug: typePageSlug(TYPE_KEYS[0]!) }) });
  const view = render(React.createElement("main", { tabIndex: -1 }, React.createElement(I18nProvider, { locale: "ko", messages: pickClientMessages(getMessages("ko").ui) }, element)));
  await flush();
  return view;
}

/** 대역이 잡은 `calc_start` 호출이다. */
export const calcStartCalls = (probe: Probe) => eventsOf(probe).filter((call) => call.name === "calc_start");

/** 화면을 닫는다. 대역과 동의 상태는 그대로 둔다. */
export function closeScreen(): void {
  cleanup();
}

/** 표지 요소(`calc_start_mark`)를 모두 찾는다. */
export const marksIn = (root: ParentNode = document): Element[] => Array.from(root.querySelectorAll(`[data-ux-key="${CALC_START_MARK_KEY}"]`));

/** 주소의 경로만 꺼내고 끝 `/` 하나를 뗀다. */
export function pathOf(href: string): string {
  const decoded = decodeURI(new URL(href, "https://crossfate.app/").pathname);
  return decoded.length > 1 && decoded.endsWith("/") ? decoded.slice(0, -1) : decoded;
}

/** 모든 `calc_start` 호출의 사용자 정의 매개변수 값 가운데 p 의 입력 값(과 잘못 쓴 날짜)을 담은 것을 모은다. */
export function leakedValues(probe: Probe): string[] {
  const forbidden = [P.date, P.date.replaceAll("-", ""), INVALID_DATE, INVALID_DATE.replaceAll("-", ""), P.gender, P.time, P.place, P.nickname];
  return calcStartCalls(probe).flatMap((call) =>
    Object.entries(customParamsOf(call))
      .filter(([, value]) => forbidden.some((secret) => String(value).includes(secret)))
      .map(([key, value]) => `${key}=${String(value)}`),
  );
}

/** 이벤트 이름 목록 가운데 시작·유형 페이지 관련만 순서 그대로 낸다. */
export const flowNames = (probe: Probe): string[] => eventNamesOf(probe).filter((name) => ["page_view", "type_page_view", "calc_start"].includes(name));

/** 폼에 있는 칸에만 값을 넣는다. 없는 칸 이름은 건너뛴다(칸 이름은 이 시험이 정하지 않는다). */
function fillExisting(form: HTMLFormElement, values: Readonly<Record<string, string>>): void {
  for (const [name, value] of Object.entries(values)) {
    for (const field of Array.from(form.querySelectorAll<HTMLInputElement>(`[name="${name}"]`))) {
      if (field.type === "radio") {
        if (field.value === value && !field.checked) fireEvent.click(field);
      } else if (field.type !== "checkbox") {
        fireEvent.change(field, { target: { value } });
      }
    }
  }
}

/**
 * 생년월일 칸에 잘못된 날짜를 쓰고 제출을 눌러 오류가 표시되게 한 뒤 오류 표시 요소 수를 낸다. 폼이 없으면 -1 이다.
 * 오류 표시는 알림 역할 요소(`role=alert`·`role=status`·`aria-live`)나 `#birth-error` 다(숨겨진 요소는 뺀다).
 */
export async function submitInvalidDate(view: ReturnType<typeof render>): Promise<number> {
  const form = view.container.querySelector("form");
  if (form === null) return -1;
  fillExisting(form, { date: INVALID_DATE, time: P.time, nickname: P.nickname, gender: P.gender });
  fireEvent.submit(form);
  const shown = () =>
    Array.from(view.container.querySelectorAll('#birth-error,[role="alert"],[role="status"],[aria-live]')).filter((element) => element.closest("[hidden]") === null).length;
  await waitFor(() => {
    if (shown() === 0) throw new Error("오류 표시가 아직 없다");
  }, { timeout: 3000 }).catch(() => undefined);
  await flush(100);
  return shown();
}
