/**
 * 유형 페이지 서버 렌더와 화면 Key 읽기 도움이다(TC-001·004). 렌더 진입점은 앞 증분 시험과 같은 ADR-0032 방식이다
 * (`app/[locale]/type/[slug]/page` 의 기본 함수를 `withI18nProvider` 로 감싸 `renderToReadableStream` 으로 렌더).
 * 같은 파일 안에서 한 장을 두 번 렌더하지 않게 (로캘, 유형) 단위로 결과를 기억한다.
 *
 * - 시험 파일은 머리의 `vi.mock` 여섯 줄과 `beforeAll` 의 `enableBaseRenderEnv()` 를 먼저 걸어야 한다.
 * - 이 모듈 안에서는 단언하지 않는다.
 */

import { JSDOM } from "jsdom";

import { loadNarrate } from "./heads";

export type RenderedTypePage = { html: string | null; error: string | null };

const memo = new Map<string, Promise<RenderedTypePage>>();

/** 유형 페이지 한 장을 서버 렌더한다. 이름이 없거나 렌더가 던지면 `html` 이 null 이고 `error` 에 이유를 싣는다. */
export function renderTypePage(locale: "ko" | "en", typeKey: string): Promise<RenderedTypePage> {
  const cacheKey = `${locale}|${typeKey}`;
  let cached = memo.get(cacheKey);
  if (cached === undefined) {
    cached = (async (): Promise<RenderedTypePage> => {
      try {
        const { default: TypePage } = await import("@/app/[locale]/type/[slug]/page");
        const { withI18nProvider } = await import("@/components/open-step/refund-policy-page");
        const { toSlug } = await import("@/lib/typeSlug");
        // 루트 node_modules 에는 react-dom 이 없어 apps/web 에서 읽는다(open-to-unlock web-modules).
        const { ReactDOMServer } = await import("../../open-to-unlock/support/web-modules");
        const { typeNames } = await loadNarrate();
        const name = typeNames(locale)[typeKey as keyof ReturnType<typeof typeNames>]?.name;
        if (name === undefined) return { html: null, error: `${locale} 유형 이름이 없다` };
        const page = await TypePage({ params: Promise.resolve({ locale, slug: toSlug(name) }) });
        const stream = await ReactDOMServer.renderToReadableStream(withI18nProvider(locale, page) as Parameters<typeof ReactDOMServer.renderToReadableStream>[0]);
        await stream.allReady;
        return { html: await new Response(stream).text(), error: null };
      } catch (error) {
        return { html: null, error: `렌더 실패: ${error instanceof Error ? error.message : String(error)}` };
      }
    })();
    memo.set(cacheKey, cached);
  }
  return cached;
}

/** 렌더 HTML 의 `[data-ux-key]` 요소를 문서 순서대로 낸다. 값이 중복이면 중복 그대로다. */
export function uxKeyElements(html: string): { key: string; text: string }[] {
  const { window } = new JSDOM(html);
  try {
    return Array.from(window.document.querySelectorAll("[data-ux-key]")).map((element) => ({
      key: element.getAttribute("data-ux-key") ?? "",
      text: element.textContent ?? "",
    }));
  } finally {
    window.close();
  }
}

/** 렌더 HTML 의 `data-ux-key` 값 집합이다. */
export function uxKeySet(html: string): Set<string> {
  return new Set(uxKeyElements(html).map((element) => element.key));
}
