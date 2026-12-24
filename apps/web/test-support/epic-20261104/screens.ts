// 시험 도움 모듈이라 운영 코드가 import 하지 않는다.
// ScreenId 는 loadCopyReview83 의 반환형도 써서 fixtures.ts 에 둔다.
// 부르는 시험이 server-only·next/headers·next/navigation 과 `@/lib/db`(fixtures.ts 의 대역 값)를 vi.mock 으로 바꾼다.
import { createRequire } from "node:module";

import { createElement, Suspense, type JSX } from "react";
import { renderToReadableStream } from "react-dom/server";
import { vi } from "vitest";

import { HAEYO_EDITION_LIVE_AT } from "@/components/open-step/legal-editions";
import { withI18nProvider } from "@/components/open-step/refund-policy-page";
import { resultPageElement } from "@/components/result-layout/result-page-element";
import { receiptElement } from "@/components/receipt/receipt-element";
import type { CopyLocale } from "@/i18n/config";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import { checkoutPageElement } from "./checkout";
import { fixtureDb, type ScreenId } from "./fixtures";
import { birthPageElement, invitePageElement } from "./forms";
import { lockedMatchPageElement } from "./match";

/** 화면마다 route 를 주지 않았을 때 쓰는 주소다. 대상이 아이디로 정해지는 화면은 route 를 보지 않는다. */
const DEFAULT_ROUTE: Partial<Record<ScreenId, string>> = { home: "/", birth: "/birth" };

function requireSubject(screen: ScreenId, subjectId: string | undefined): string {
  if (subjectId === undefined) throw new Error(`${screen} 화면은 subjectId 가 있어야 합니다`);
  return subjectId;
}

/**
 * route 에서 로캘 접두어(`/en`)와 쿼리를 떼고 첫 칸으로 페이지를 고른다.
 * 쓰는 칸은 빈 칸·`birth`·`legal`·`system`·`compare`·`type`·`group`·`__404__` 이고 그 밖이면 던진다.
 */
async function routeElement(locale: CopyLocale, route: string): Promise<JSX.Element> {
  const [rawPath = "", rawQuery = ""] = route.split("?");
  const path = rawPath.replace(/^\/(?:ko|en)(?=\/|$)/, "");
  const [first = "", second] = path.split("/").filter((part) => part !== "");
  const slug = second === undefined ? undefined : decodeURIComponent(second);
  const query = new URLSearchParams(rawQuery);
  const needSlug = (): string => {
    if (slug === undefined) throw new Error(`route 에 두 번째 칸이 없습니다: ${route}`);
    return slug;
  };

  let page: JSX.Element;
  switch (first) {
    case "": {
      const { default: Home } = await import("@/app/[locale]/page");
      page = await Home({ params: Promise.resolve({ locale }) });
      break;
    }
    case "birth":
      return birthPageElement(locale, { start: query.get("start") ?? undefined });
    case "legal": {
      const { default: LegalPage } = await import("@/app/[locale]/legal/[slug]/page");
      page = await LegalPage({ params: Promise.resolve({ locale, slug: needSlug() }) });
      break;
    }
    case "system": {
      const { default: SystemPage } = await import("@/app/[locale]/system/[slug]/page");
      page = await SystemPage({ params: Promise.resolve({ locale, slug: needSlug() }) });
      break;
    }
    case "compare": {
      const { default: ComparePage } = await import("@/app/[locale]/compare/[slug]/page");
      page = await ComparePage({ params: Promise.resolve({ locale, slug: needSlug() }) });
      break;
    }
    case "type": {
      const { default: TypePage } = await import("@/app/[locale]/type/[slug]/page");
      page = await TypePage({ params: Promise.resolve({ locale, slug: needSlug() }) });
      break;
    }
    case "group": {
      const { default: GroupPage } = await import("@/app/[locale]/group/[id]/page");
      page = await GroupPage({ params: Promise.resolve({ locale, id: needSlug() }), searchParams: Promise.resolve({}) });
      break;
    }
    case "__404__": {
      const { default: NotFound } = await import("@/app/[locale]/not-found");
      page = createElement(NotFound);
      break;
    }
    default:
      throw new Error(`screenTextForTest 가 고르지 못하는 route 입니다: ${route}`);
  }
  return withI18nProvider(locale, page);
}

/**
 * 그룹 행에는 route 도 subjectId 도 없다. 저장소의 첫 결과를 만든 사람으로 그룹을 하나 만들고 그 주소를 낸다.
 * 쿠키 없이 그리므로 들어오기 화면(`JoinForm`)이 나온다. 같은 requestId 로 다시 부르면 만든 그룹을 그대로 쓴다.
 */
async function seededGroupRoute(): Promise<string> {
  const first = await fixtureDb().prepare("select id from readings order by created_at, id limit 1").first<{ id: string }>();
  if (first === null) throw new Error("그룹을 만들 결과가 저장소에 없습니다");
  const { getGroupStore } = await import("@/server/groups/group-store");
  const groupId = "screen-text-group";
  await getGroupStore().createGroup({ id: groupId, creatorResultId: first.id, requestId: "screen-text-request", now: new Date() });
  return `/group/${groupId}`;
}

/**
 * 홈 페이지는 `await connection()` 으로 요청 범위를 요구해 요청 밖에서는 던진다.
 * `next/server` 의 `connection` 만 비운 모듈로 바꾼 뒤 처음 불러오게 한다. 한 번만 건다.
 */
let connectionStubbed = false;
function stubConnection(): void {
  if (connectionStubbed) return;
  connectionStubbed = true;
  vi.doMock("@/node_modules/next/server.js", async (importOriginal) => ({
    ...(await importOriginal<object>()),
    connection: async () => undefined,
  }));
}

/** 그룹 화면은 단계가 열려 있어야 그려진다. 호출 동안만 `group` 단계를 켜고 다른 시험이 둔 값은 되돌린다. */
async function withGroupPhaseOpen<T>(run: () => Promise<T>): Promise<T> {
  const before = process.env.FORTUNE_CALENDAR_PHASES;
  process.env.FORTUNE_CALENDAR_PHASES = "group";
  try {
    return await run();
  } finally {
    if (before === undefined) delete process.env.FORTUNE_CALENDAR_PHASES;
    else process.env.FORTUNE_CALENDAR_PHASES = before;
  }
}

async function screenElement(
  screen: ScreenId,
  fixture: { locale: CopyLocale; subjectId?: string; route?: string },
): Promise<JSX.Element> {
  const { locale, subjectId, route } = fixture;
  switch (screen) {
    case "result":
      return resultPageElement(locale, requireSubject(screen, subjectId));
    case "checkout":
      // 지금 시각이면 법 고지 옛 판이 서 있어 83건이 고치기 전 글(「환불해 드립니다」)이 늘 보인다. 새 판이 서는 시각 한 시간 뒤로 그린다.
      return checkoutPageElement({
        product: "luck-deep",
        subjectId: requireSubject(screen, subjectId),
        locale,
        now: new Date(Date.parse(HAEYO_EDITION_LIVE_AT) + 60 * 60 * 1000),
      });
    case "group":
      return routeElement(locale, route ?? (await seededGroupRoute()));
    case "invite": {
      const inviteId = subjectId ?? route?.split(/[?#]/)[0]?.split("/").filter((part) => part !== "").at(-1);
      return invitePageElement(locale, requireSubject(screen, inviteId));
    }
    case "match":
      return lockedMatchPageElement(locale, requireSubject(screen, subjectId));
    case "receipt":
      return receiptElement({ product: "luck-deep", subjectId: requireSubject(screen, subjectId), locale, opened: false });
    default: {
      const target = route ?? DEFAULT_ROUTE[screen];
      if (target === undefined) throw new Error(`${screen} 화면은 route 가 있어야 합니다`);
      return routeElement(locale, target);
    }
  }
}

// jsdom 은 타입 패키지가 없어 쓰는 모양만 적는다(forms.ts 와 같은 방식).
interface TextDom {
  window: { document: Document; close(): void };
}

/**
 * 화면을 스트리밍 렌더로 끝까지 읽어 사람이 보는 글을 모은다. 모으는 값은 body 의 textContent 와
 * `title`·`aria-label`·`placeholder` 속성이다. 스트리밍 렌더가 붙이는 script·style 은 글이 아니라 뺀다.
 */
export async function screenTextForTest(
  screen: ScreenId,
  fixture: { locale: CopyLocale; subjectId?: string; route?: string },
): Promise<string> {
  stubConnection();
  const renderHtml = async (): Promise<string> => {
    const stream = await renderToReadableStream(await screenElement(screen, fixture));
    await stream.allReady;
    return new Response(stream).text();
  };
  const html = screen === "group" ? await withGroupPhaseOpen(renderHtml) : await renderHtml();
  const { JSDOM } = createRequire(import.meta.url)("jsdom") as { JSDOM: new (html: string) => TextDom };
  const { window } = new JSDOM(html);
  try {
    const { document } = window;
    for (const element of Array.from(document.querySelectorAll("script, style"))) element.remove();
    const attributes = Array.from(document.querySelectorAll("[title], [aria-label], [placeholder]")).flatMap((element) =>
      ["title", "aria-label", "placeholder"].map((name) => element.getAttribute(name) ?? "").filter((value) => value !== ""),
    );
    return [document.body.textContent ?? "", ...attributes].join("\n");
  } finally {
    window.close();
  }
}

type StreamRoute = "result" | "checkout" | "invite" | "match";

/** route 의 `loading.tsx` 를 그린 요소다. 결제는 대상이 궁합이면 match-deep 결제 화면의 것을 쓴다. */
async function loadingElement(route: StreamRoute, product: PremiumProduct): Promise<JSX.Element> {
  switch (route) {
    case "result": {
      const { default: Loading } = await import("@/app/[locale]/result/[id]/loading");
      return createElement(Loading);
    }
    case "checkout": {
      const { default: Loading } =
        product === "luck-deep"
          ? await import("@/app/[locale]/result/[id]/checkout/loading")
          : await import("@/app/[locale]/match/[id]/checkout/loading");
      return createElement(Loading);
    }
    case "invite": {
      const { default: Loading } = await import("@/app/[locale]/invite/[id]/loading");
      return createElement(Loading);
    }
    case "match": {
      const { default: Loading } = await import("@/app/[locale]/match/[id]/loading");
      return createElement(Loading);
    }
  }
}

/**
 * 화면을 `loading.tsx` 를 fallback 으로 둔 Suspense 안에서 스트리밍으로 읽는다.
 * 본문은 `storeDelayMs` 만큼 기다린 뒤에 만들어 저장소 읽기가 늦은 것처럼 한다.
 * `firstChunkHtml` 은 그 기다림이 끝나기 전에 나온 모든 조각을 이은 글이고 `firstChunkAtMs` 는 첫 조각이 나온 시각이다.
 * 결제는 상품 칸이 없어 대상 아이디가 궁합이면 match-deep 아니면 luck-deep 으로 본다.
 */
export async function streamRouteForTest(input: {
  route: StreamRoute;
  locale: CopyLocale;
  subjectId: string;
  storeDelayMs: number;
}): Promise<{ firstChunkHtml: string; firstChunkAtMs: number; fullHtml: string }> {
  const { route, locale, subjectId, storeDelayMs } = input;
  const { getMatch } = await import("@/lib/store");
  const product: PremiumProduct = (await getMatch(subjectId)) === null ? "luck-deep" : "match-deep";
  const loading = await loadingElement(route, product);

  let delayDone = false;
  async function Late(): Promise<JSX.Element> {
    await new Promise<void>((resolve) => setTimeout(resolve, storeDelayMs));
    delayDone = true;
    switch (route) {
      case "result":
        return resultPageElement(locale, subjectId);
      case "checkout":
        return checkoutPageElement({ product, subjectId, locale });
      case "invite":
        return invitePageElement(locale, subjectId);
      case "match":
        return lockedMatchPageElement(locale, subjectId);
    }
  }

  // `<html>` 이 없으면 React 가 문서 머리를 늦은 본문에 들어 있을 수 있다고 보고 본문이 끝날 때까지 첫 조각을 내지 않는다.
  // 운영 레이아웃이 `<html>`·`<body>` 를 Suspense 바깥에 두므로 같은 모양으로 감싼다.
  const startedAt = performance.now();
  const stream = await renderToReadableStream(
    createElement(
      "html",
      { lang: locale },
      createElement("body", null, withI18nProvider(locale, createElement(Suspense, { fallback: loading }, createElement(Late)))),
    ),
  );
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let firstChunkHtml = "";
  let fullHtml = "";
  let firstChunkAtMs: number | null = null;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    const text = decoder.decode(value, { stream: true });
    firstChunkAtMs ??= performance.now() - startedAt;
    if (!delayDone) firstChunkHtml += text;
    fullHtml += text;
  }
  fullHtml += decoder.decode();
  return { firstChunkHtml, firstChunkAtMs: firstChunkAtMs ?? 0, fullHtml };
}

/** PNG 머리(IHDR)의 너비·높이다. PNG 가 아니면 0 이다. */
function pngSize(bytes: Uint8Array): { width: number; height: number } {
  const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (bytes.length < 24 || signature.some((byte, i) => bytes[i] !== byte)) return { width: 0, height: 0 };
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return { width: view.getUint32(16), height: view.getUint32(20) };
}

/**
 * 결과·궁합 공유 이미지 라우트(`opengraph-image.tsx`)의 기본 함수를 한국어 경로로 불러 응답 모양을 낸다.
 * 너비·높이는 응답 PNG 의 IHDR 에서 읽는다. 유형 그림 self-fetch 가 실패하면 라우트가 문양으로 물러서고 크기는 같다.
 */
export async function fetchOgImageForTest(
  kind: "result" | "match",
  id: string,
): Promise<{ status: number; contentType: string; width: number; height: number }> {
  const route =
    kind === "result"
      ? await import("@/app/[locale]/result/[id]/opengraph-image")
      : await import("@/app/[locale]/match/[id]/opengraph-image");
  const response = await route.default({ params: Promise.resolve({ locale: "ko", id }) });
  const bytes = new Uint8Array(await response.arrayBuffer());
  return {
    status: response.status,
    contentType: response.headers.get("content-type") ?? "",
    ...pngSize(bytes),
  };
}
