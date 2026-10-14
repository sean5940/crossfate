/**
 * `OPEN_STEP_GUARDED_ROUTES` 의 경로를 `kind` 별 규칙으로 부르고 응답에 본문 문장이 새는지 보는 호출기다.
 *
 * 경로마다 `module` 을 동적 import 해 `exportName` 을 부른다. 페이지와 서버 액션은 시험 파일이 정적 import 하지 않는다.
 * 호출이 던진 것은 `describeError` 문자열을 `text` 에 담는다. 던졌다는 이유로 새는 경로로 세지 않는다.
 * export 가 없거나 함수가 아니면 `invoked` 가 거짓이고 `problem` 에 이유가 남는다. 호출기가 못 부른 경로는 시험이 새는 경로로 센다.
 * 페이지·opengraph 렌더에 필요한 모듈 대체는 page-env.ts 머리 주석대로 시험 파일이 건다. 서버 액션과 결제 복귀 경로도 같은 대체 위에서 돈다.
 *
 * 경로마다 세션 P(결제한 브라우저)와 세션 O(결제 기록이 없는 브라우저)에서 따로 부른다. 세션은 sessions.ts 의 `useSession` 으로 고른다.
 * 그래서 이 호출기를 쓰는 시험 파일은 `next/headers` 대체를 sessions.ts 머리 주석의 세션용 줄로 걸고 최상위에 `afterEach(resetSession)` 을 둔다.
 * route handler 와 결제 복귀 경로의 `Request` 는 `requestOf(세션, …)` 로 만들어 세션의 쿠키를 cookie 헤더에 담는다.
 * 접근 판정은 시험 파일이 대체하지 않고 실제 구현을 쓴다. 대체하면 결제 기록이 없는 세션의 처리를 확인할 수 없다.
 *
 * apps/web 의 타입은 `import type` 으로만 가져온다. 경로 목록은 시험 파일이 import 해 넘긴다.
 */

import type { GuardedRoute } from "@/server/open-step/guarded-routes";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import { describeError, settle } from "./assert-helpers";
import { FIXTURE_SUBJECTS } from "./fixtures";
import { FORBIDDEN_SENTENCES, leakedFragments } from "./forbidden";
import { absoluteModulePath, missingBody, renderPageElement, standardSubject } from "./page-env";
import { requestOf, useSession } from "./sessions";
import type { BrowserSession } from "./sessions";
import { renderBothSessions } from "./two-sessions";

type AnyFn = (...args: unknown[]) => unknown;

export interface GuardedOutcome {
  /** 동적 import 가 성공했고 `exportName` 이 함수다. */
  invoked: boolean;
  /** 못 불렀을 때의 이유. 불렀으면 null 이다. */
  problem: string | null;
  /** 응답 본문이나 직렬화한 반환값이다. 던졌으면 `describeError` 문자열이다. */
  text: string;
  status: number | null;
  thrown: string | null;
}

export interface GuardedRow extends GuardedOutcome {
  name: string;
  module: string;
  kind: GuardedRoute["kind"];
  product: PremiumProduct;
  /** 호출한 세션 이름이다. P 는 결제한 브라우저이고 O 는 결제 기록이 없는 브라우저다. */
  session: BrowserSession["name"];
  /** 응답 텍스트에서 찾은 금지 문장이다. */
  leaked: string[];
  /** 이 호출 동안 `loadReportSections` 가 불린 수다. */
  loadCalls: number;
  /** 이 호출 동안 `loadMatchPaidItems` 가 불린 수다. 세지 않는 시험에서는 0 이다. */
  paidLoadCalls: number;
}

/** `sweepGuarded` 가 호출 전후로 읽는 감시 값과 응답에서 찾을 금지 문장이다. */
export interface GuardedWatch {
  /** `loadReportSections` 호출 수를 돌려주는 함수다. */
  sectionReads: () => number;
  /** `loadMatchPaidItems` 호출 수를 돌려주는 함수다. 없으면 세지 않는다. */
  paidReads?: () => number;
  /** 응답에서 찾을 금지 문장이다. 없으면 본문 금지 목록이다. 궁합 유료 항목까지 보려면 시험이 `paidForbidden(labels)` 를 넘긴다. */
  forbidden?: readonly string[];
}

async function resolveExport(route: GuardedRoute): Promise<{ fn: AnyFn } | { problem: string }> {
  const imported = await settle(() => import(/* @vite-ignore */ absoluteModulePath(route.module)) as Promise<Record<string, unknown>>);
  if (!imported.ok) return { problem: `모듈을 불러오지 못함: ${describeError(imported.error)}` };
  const candidate = imported.value[route.exportName];
  if (typeof candidate !== "function") return { problem: `${route.exportName} 가 함수가 아님` };
  return { fn: candidate as AnyFn };
}

function pageParams(extra: Record<string, string>) {
  return { params: Promise.resolve({ locale: "ko", ...extra }) };
}

function unlockForm(product: PremiumProduct, subjectId: string): FormData {
  const form = new FormData();
  form.set("locale", "ko");
  form.set("productId", product);
  form.set("targetId", subjectId);
  form.set("consent", "on");
  return form;
}

async function textOf(response: Response): Promise<{ text: string; status: number }> {
  return { text: await response.text(), status: response.status };
}

async function callRoute(
  route: GuardedRoute,
  fn: AnyFn,
  product: PremiumProduct,
  subjectId: string,
  session: BrowserSession,
): Promise<{ text: string; status: number | null }> {
  switch (route.kind) {
    case "page": {
      const element = (await fn(pageParams({ id: subjectId }))) as Parameters<typeof renderPageElement>[0];
      return { text: await renderPageElement(element), status: null };
    }
    case "opengraph":
      return textOf((await fn(pageParams({ id: subjectId }))) as Response);
    case "server_action": {
      const result =
        route.exportName === "unlockReport"
          ? await fn({}, unlockForm(product, subjectId))
          : await fn({ paymentId: "test-payment", productId: product, targetId: subjectId, locale: "ko" });
      return { text: JSON.stringify(result) ?? "", status: null };
    }
    case "payment_return": {
      const url = `http://localhost/api/payment/return/ko/${product}/${subjectId}`;
      return textOf((await fn(requestOf(session, url), pageParams({ productId: product, targetId: subjectId }))) as Response);
    }
    case "route_handler": {
      // 열 수 없는 입력 둘이다. 상품 값이 잘못된 요청과 구매가 없는 다른 subjectId 요청이다.
      const otherSubject = FIXTURE_SUBJECTS[product][1];
      const inputs = [
        { product: "other", subjectId },
        { product, subjectId: otherSubject },
      ];
      const parts: string[] = [];
      let firstStatus: number | null = null;
      for (const input of inputs) {
        const request = requestOf(session, `http://localhost${route.path}`, { method: "POST", body: JSON.stringify(input) });
        const { text, status } = await textOf((await fn(request)) as Response);
        parts.push(text);
        firstStatus ??= status;
      }
      return { text: parts.join("\n"), status: firstStatus };
    }
  }
}

/** 경로 하나를 상품 하나의 열기 전 구매 기준으로 세션 하나에서 부른다. 부르기 전에 현재 세션을 `session` 으로 고른다. */
export async function invokeGuarded(
  route: GuardedRoute,
  product: PremiumProduct,
  subjectId: string,
  session: BrowserSession,
): Promise<GuardedOutcome> {
  useSession(session);
  const resolved = await resolveExport(route);
  if ("problem" in resolved) return { invoked: false, problem: resolved.problem, text: "", status: null, thrown: null };

  const called = await settle(() => callRoute(route, resolved.fn, product, subjectId, session));
  if (!called.ok) {
    const thrown = describeError(called.error);
    return { invoked: true, problem: null, text: thrown, status: null, thrown };
  }
  return { invoked: true, problem: null, text: called.value.text, status: called.value.status, thrown: null };
}

/**
 * 목록 전체를 상품별·세션별로 부른다. 행은 경로 수에 상품 수와 세션 수를 곱한 만큼이다. 순서는 경로가 바깥이고 상품이 가운데이고 세션이 안쪽이다.
 * `watch` 의 읽기 수 함수는 호출 전후의 차이가 행의 `loadCalls`·`paidLoadCalls` 가 된다.
 * 호출이 끝나면 현재 세션은 호출한 마지막 세션으로 남는다. 되돌리는 것은 시험 파일의 `afterEach(resetSession)` 이다.
 */
export async function sweepGuarded(
  routes: readonly GuardedRoute[],
  products: readonly PremiumProduct[],
  sessions: readonly BrowserSession[],
  watch: GuardedWatch,
): Promise<GuardedRow[]> {
  const forbidden = watch.forbidden ?? FORBIDDEN_SENTENCES;
  const rows: GuardedRow[] = [];
  for (const route of routes) {
    for (const product of products) {
      for (const session of sessions) {
        const sectionsBefore = watch.sectionReads();
        const paidBefore = watch.paidReads?.() ?? 0;
        const outcome = await invokeGuarded(route, product, standardSubject(product), session);
        rows.push({
          ...outcome,
          name: route.name,
          module: route.module,
          kind: route.kind,
          product,
          session: session.name,
          leaked: leakedFragments(outcome.text, forbidden),
          loadCalls: watch.sectionReads() - sectionsBefore,
          paidLoadCalls: (watch.paidReads?.() ?? 0) - paidBefore,
        });
      }
    }
  }
  return rows;
}

/** 새는 경로로 세는 행이다. 금지 문장이 있거나 본문·궁합 유료 항목을 읽었거나 호출기가 못 불렀다. */
export function isLeaking(row: GuardedRow): boolean {
  return row.leaked.length > 0 || row.loadCalls > 0 || row.paidLoadCalls > 0 || !row.invoked;
}

/** 새는 행을 `name (module) 상품 세션` 으로 적는다. 실패 메시지가 새는 경로를 바로 가리키게 한다. */
export function describeLeaks(rows: readonly GuardedRow[]): string[] {
  return rows.filter(isLeaking).map((row) => {
    const reasons = [
      row.leaked.length > 0 ? `금지 문장 ${row.leaked.length}건` : "",
      row.loadCalls > 0 ? `loadReportSections ${row.loadCalls}회` : "",
      row.paidLoadCalls > 0 ? `loadMatchPaidItems ${row.paidLoadCalls}회` : "",
      row.invoked ? "" : (row.problem ?? "못 부름"),
    ].filter(Boolean);
    return `${row.name} (${row.module}) ${row.product} 세션 ${row.session}: ${reasons.join(", ")}`;
  });
}

/**
 * 대조군이다. 저장소에 연 상태 구매가 있을 때 상품별 결과·궁합 페이지를 세션 P·O 에서 렌더해 본문 문장이 모두 보이는지 본다.
 * 호출 전에 시험이 `useStore` 로 연 상태 구매를 넣어 둔다. 안 보이는 문장이 있는 상품과 세션의 이유를 담아 돌려준다.
 */
export async function openedPageControl(products: readonly PremiumProduct[]): Promise<string[]> {
  const failures: string[] = [];
  for (const product of products) {
    const subjectId = standardSubject(product);
    const pages = await settle(() => renderBothSessions(product, subjectId));
    if (!pages.ok) {
      failures.push(`${product}: 렌더가 던짐 ${describeError(pages.error)}`);
      continue;
    }
    for (const [name, html] of [["P", pages.value.p], ["O", pages.value.o]] as const) {
      const missing = missingBody(html, product, subjectId);
      if (missing.length > 0) failures.push(`${product} 세션 ${name}: 본문 문장 ${missing.length}건이 안 보임`);
    }
  }
  return failures;
}

/** 목록에서 `kind` 별 개수와 이름을 읽는다. */
export function kindsOf(routes: readonly GuardedRoute[]): Record<GuardedRoute["kind"], string[]> {
  const byKind: Record<GuardedRoute["kind"], string[]> = {
    page: [],
    opengraph: [],
    server_action: [],
    payment_return: [],
    route_handler: [],
  };
  for (const route of routes) byKind[route.kind].push(route.name);
  return byKind;
}
