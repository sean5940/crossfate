/**
 * 그룹 쪽 보호 경로를 부르는 호출 목록 도우미다 (TC-fortune-calendar-059·060).
 *
 * `groupCalls(target, session)` 는 `FORTUNE_CALENDAR_GUARDED_ROUTES` 에서 그룹 쪽 경로와 `unlockReport`·`confirmPayment`·결제 복귀·
 * `/api/fortune-calendar/open` 의 호출을 낸다. 그룹 페이지는 쿼리 없음·`?year=` 두 번이라 호출은 모두 열두 개다.
 * 각 호출은 `{ route, label, call }` 이고 `call()` 은 `{ text, status }` 를 낸다. `text` 는 응답 원문이거나 그린 HTML 이거나
 * 서버 액션 반환값의 JSON 이다. `status` 는 `Response` 가 있을 때만 값이 있다.
 *
 * 모듈은 호출할 때 동적으로 불러 이 모듈을 불러도 수집 단계에서 앱 코드가 돌지 않는다. 불러오지 못하거나 export 가 함수가 아니면 `call()` 이 던진다.
 * 세션은 호출 전에 시험이 `useSession` 으로 고르고 `Request` 의 cookie 헤더에는 이 도우미가 `requestOf(session, …)` 로 담는다.
 */

import { FORTUNE_CALENDAR_GUARDED_ROUTES } from "@/server/fortune-calendar/guarded-routes";
import { fixtureJoinForm } from "@/server/groups/__tests__/fixtures";

import { absoluteModulePath, renderPageElement } from "../../open-to-unlock/support/page-env";
import { requestOf } from "../../open-to-unlock/support/sessions";
import type { BrowserSession } from "../../open-to-unlock/support/sessions";

import type { CallOutcome } from "./b10-guarded";
import { birthOf } from "./pairs";

type AnyFn = (...args: unknown[]) => unknown;

export interface GroupCall {
  route: string;
  label: string;
  call: () => Promise<CallOutcome>;
}

export interface GroupTarget {
  groupId: string;
  /** 산 해 기준이 아니라 이 호출들이 가리키는 해다(열어보기·서버 액션의 기간 키). */
  year: number;
  /** 그룹 페이지 `?year=` 에 넣는 해다. */
  queryYear: number;
  viewerResultId: string;
}

async function exportOf(name: string): Promise<AnyFn> {
  const route = FORTUNE_CALENDAR_GUARDED_ROUTES.find((entry) => entry.name === name);
  if (route === undefined) throw new Error(`보호 경로 목록에 ${name} 이 없다`);
  const imported = (await import(/* @vite-ignore */ absoluteModulePath(route.module))) as Record<string, unknown>;
  const candidate = imported[route.exportName];
  if (typeof candidate !== "function") throw new Error(`${name}: ${route.exportName} 가 함수가 아니다`);
  return candidate as AnyFn;
}

async function textOf(response: Response): Promise<CallOutcome> {
  return { text: await response.text(), status: response.status };
}

export function groupCalls(target: GroupTarget, session: BrowserSession): GroupCall[] {
  const { groupId, year, queryYear, viewerResultId } = target;
  const pageParams = { params: Promise.resolve({ locale: "ko", id: groupId }) };
  const routeParams = { params: Promise.resolve({ id: groupId }) };
  const pageCall = (name: string, query: Record<string, string>) => async (): Promise<CallOutcome> => {
    const fn = await exportOf(name);
    const element = (await fn({ ...pageParams, searchParams: Promise.resolve(query) })) as Parameters<typeof renderPageElement>[0];
    return { text: await renderPageElement(element), status: null };
  };
  const post = (name: string, url: string, init: RequestInit) => async (): Promise<CallOutcome> =>
    textOf((await (await exportOf(name))(requestOf(session, url, { method: "POST", ...init }), routeParams)) as Response);

  const unlockForm = new FormData();
  unlockForm.set("locale", "ko");
  unlockForm.set("productId", "group-deep");
  unlockForm.set("targetId", groupId);
  unlockForm.set("periodKey", String(year));
  unlockForm.set("viewerResultId", viewerResultId);
  unlockForm.set("consent", "on");

  return [
    { route: "group-page", label: "쿼리 없음", call: pageCall("group-page", {}) },
    { route: "group-page", label: "?year", call: pageCall("group-page", { year: String(queryYear) }) },
    { route: "group-join-page", label: "들어오기 화면", call: pageCall("group-join-page", {}) },
    { route: "group-opengraph", label: "이미지", call: async () => textOf((await (await exportOf("group-opengraph"))(pageParams)) as Response) },
    {
      route: "groups-create",
      label: "만들기",
      call: post("groups-create", "http://localhost/api/groups", {
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ resultId: viewerResultId, requestId: "req-guard-create", locale: "ko" }),
      }),
    },
    {
      route: "groups-join",
      label: "들어오기",
      call: post("groups-join", `http://localhost/api/groups/${groupId}/join`, {
        body: fixtureJoinForm({ requestId: "req-guard-join", locale: "ko", birth: birthOf("1999-01-01") }),
      }),
    },
    { route: "groups-leave", label: "나가기", call: post("groups-leave", `http://localhost/api/groups/${groupId}/leave`, {}) },
    { route: "groups-delete", label: "지우기", call: post("groups-delete", `http://localhost/api/groups/${groupId}/delete`, {}) },
    {
      route: "unlock-report",
      label: "서버 액션",
      call: async () => ({ text: JSON.stringify(await (await exportOf("unlock-report"))({}, unlockForm)) ?? "", status: null }),
    },
    {
      route: "confirm-payment",
      label: "서버 액션",
      call: async () => ({
        text:
          JSON.stringify(
            await (await exportOf("confirm-payment"))({
              paymentId: "test-payment",
              productId: "group-deep",
              targetId: groupId,
              periodKey: String(year),
              viewerResultId,
              locale: "ko",
            }),
          ) ?? "",
        status: null,
      }),
    },
    {
      route: "payment-return",
      label: "결제 복귀",
      call: async () =>
        textOf(
          (await (await exportOf("payment-return"))(requestOf(session, `http://localhost/api/payment/return/ko/group-deep/${groupId}`), {
            params: Promise.resolve({ locale: "ko", productId: "group-deep", targetId: groupId }),
          })) as Response,
        ),
    },
    {
      route: "fortune-calendar-open",
      label: "열어보기",
      call: async () =>
        textOf(
          (await (await exportOf("fortune-calendar-open"))(
            requestOf(session, "http://localhost/api/fortune-calendar/open", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({ product: "group-deep", subjectId: groupId, periodKey: String(year), viewerResultId }),
            }),
          )) as Response,
        ),
    },
  ];
}
