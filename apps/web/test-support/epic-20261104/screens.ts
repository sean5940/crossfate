// 시험 도움 모듈이라 운영 코드가 import 하지 않는다.
// ScreenId 는 loadCopyReview83 의 반환형도 써서 fixtures.ts 에 둔다.
// 부르는 시험이 server-only·next/headers·next/navigation 과 `@/lib/db`(fixtures.ts 의 대역 값)를 vi.mock 으로 바꾼다.
import { createRequire } from "node:module";

import { createElement, type JSX } from "react";
import { renderToReadableStream } from "react-dom/server";

import { withI18nProvider } from "@/components/open-step/refund-policy-page";
import { resultPageElement } from "@/components/result-layout/result-page-element";
import { receiptElement } from "@/components/receipt/receipt-element";
import type { AppLocale } from "@/i18n/config";

import { checkoutPageElement } from "./checkout";
import type { ScreenId } from "./fixtures";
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
async function routeElement(locale: AppLocale, route: string): Promise<JSX.Element> {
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

async function screenElement(
  screen: ScreenId,
  fixture: { locale: AppLocale; subjectId?: string; route?: string },
): Promise<JSX.Element> {
  const { locale, subjectId, route } = fixture;
  switch (screen) {
    case "result":
      return resultPageElement(locale, requireSubject(screen, subjectId));
    case "checkout":
      return checkoutPageElement({ product: "luck-deep", subjectId: requireSubject(screen, subjectId), locale });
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
  fixture: { locale: AppLocale; subjectId?: string; route?: string },
): Promise<string> {
  const stream = await renderToReadableStream(await screenElement(screen, fixture));
  await stream.allReady;
  const html = await new Response(stream).text();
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

/** 스텁이라 빈 HTML 과 0 을 낸다. */
export async function streamRouteForTest(input: {
  route: "result" | "checkout" | "invite" | "match";
  locale: AppLocale;
  subjectId: string;
  storeDelayMs: number;
}): Promise<{ firstChunkHtml: string; firstChunkAtMs: number; fullHtml: string }> {
  void input;
  return { firstChunkHtml: "", firstChunkAtMs: 0, fullHtml: "" };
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
