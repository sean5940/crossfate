/**
 * 궁합 쪽 보호 경로를 부르는 호출 목록 도우미다 (TC-fortune-calendar-004).
 *
 * `matchCalls({ matchId, week }, session)` 는 `FORTUNE_CALENDAR_GUARDED_ROUTES` 에서 궁합 쪽 경로 여섯 곳의 호출을 낸다.
 * 궁합 페이지는 쿼리 없음·`?week=`·`?paid=week:` 세 번이라 호출은 모두 여덟 개다. 각 호출은 `{ route, label, call }` 이고
 * `call()` 은 `{ text, status }` 를 낸다. `text` 는 응답 원문이거나 그린 HTML 이거나 서버 액션 반환값의 JSON 이다. `status` 는 `Response` 가 있을 때만 값이 있다.
 *
 * 모듈은 호출할 때 동적으로 불러 이 모듈을 불러도 수집 단계에서 앱 코드가 돌지 않는다. 불러오지 못하거나 export 가 함수가 아니면 `call()` 이 던진다.
 * 세션은 호출 전에 시험이 `useSession` 으로 고르고 `Request` 의 cookie 헤더에만 이 도우미가 `requestOf(session, …)` 로 담는다.
 * 페이지·서버 액션·opengraph 가 읽는 모듈 대체는 시험 파일이 머리에 건다(support/module-mocks.ts, support/b09-week-page.ts 머리 주석).
 */

import { FORTUNE_CALENDAR_GUARDED_ROUTES } from "@/server/fortune-calendar/guarded-routes";

import { absoluteModulePath, renderPageElement } from "../../open-to-unlock/support/page-env";
import { requestOf } from "../../open-to-unlock/support/sessions";
import type { BrowserSession } from "../../open-to-unlock/support/sessions";

type AnyFn = (...args: unknown[]) => unknown;

export interface CallOutcome {
  text: string;
  status: number | null;
}

export interface MatchCall {
  route: string;
  label: string;
  call: () => Promise<CallOutcome>;
}

export interface MatchTarget {
  matchId: string;
  week: string;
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

export function matchCalls(target: MatchTarget, session: BrowserSession): MatchCall[] {
  const { matchId, week } = target;
  const params = { params: Promise.resolve({ locale: "ko", id: matchId }) };
  const pageCall = (query: Record<string, string>) => async (): Promise<CallOutcome> => {
    const fn = await exportOf("match-page");
    const element = (await fn({ ...params, searchParams: Promise.resolve(query) })) as Parameters<typeof renderPageElement>[0];
    return { text: await renderPageElement(element), status: null };
  };
  const form = new FormData();
  form.set("locale", "ko");
  form.set("productId", "week-deep");
  form.set("targetId", matchId);
  form.set("periodKey", week);
  form.set("consent", "on");
  return [
    { route: "match-page", label: "쿼리 없음", call: pageCall({}) },
    { route: "match-page", label: "?week", call: pageCall({ week }) },
    { route: "match-page", label: "?paid", call: pageCall({ paid: `week:${week}` }) },
    { route: "match-opengraph", label: "이미지", call: async () => textOf((await (await exportOf("match-opengraph"))(params)) as Response) },
    {
      route: "unlock-report",
      label: "서버 액션",
      call: async () => ({ text: JSON.stringify(await (await exportOf("unlock-report"))({}, form)) ?? "", status: null }),
    },
    {
      route: "confirm-payment",
      label: "서버 액션",
      call: async () => ({
        text: JSON.stringify(await (await exportOf("confirm-payment"))({ paymentId: "test-payment", productId: "week-deep", targetId: matchId, locale: "ko" })) ?? "",
        status: null,
      }),
    },
    {
      route: "payment-return",
      label: "결제 복귀",
      call: async () =>
        textOf(
          (await (await exportOf("payment-return"))(requestOf(session, `http://localhost/api/payment/return/ko/week-deep/${matchId}`), {
            params: Promise.resolve({ locale: "ko", productId: "week-deep", targetId: matchId }),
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
              body: JSON.stringify({ product: "week-deep", subjectId: matchId, periodKey: week }),
            }),
          )) as Response,
        ),
    },
  ];
}
