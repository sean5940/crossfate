/**
 * 유형 페이지 서버 렌더와 다섯 절 찾기 도움이다(TC-001·007·009). 렌더 진입점은 앞 증분 시험과 같은 ADR-0032 방식이다.
 * `app/[locale]/type/[slug]/page` 의 기본 함수를 `withI18nProvider` 로 감싸 `renderToReadableStream` 으로 렌더한다.
 * 같은 파일 안에서 한 장을 두 번 렌더하지 않게 (로캘 유형) 단위로 결과를 기억한다.
 *
 * - 시험 파일은 머리의 `vi.mock` 여섯 줄과 `beforeAll` 의 `enableEnglishEnv()` 를 먼저 걸어야 한다.
 * - 이 모듈 안에서는 단언하지 않는다.
 */

import { JSDOM } from "jsdom";
import { vi } from "vitest";

import { EXPECTED_SECTIONS, SECTION_TITLES, loadNarrate, type Locale, type Section } from "./heads";

/** 영어 판 렌더에 필요한 환경이다. 환경 값만 고쳐 `enabledLocales()` 가 `['ko','en']` 을 내게 한다. 끝에서 `vi.unstubAllEnvs()` 로 되돌린다. */
export function enableEnglishEnv(): void {
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("FORTUNE_CALENDAR_PHASES", undefined);
}

export type RenderedTypePage = { html: string | null; error: string | null; slug: string | null };

const memo = new Map<string, Promise<RenderedTypePage>>();

/** 유형 페이지 한 장을 서버 렌더한다. 이름이 없거나 렌더가 던지면 `html` 이 null 이고 `error` 에 이유를 싣는다. */
export function renderTypePage(locale: Locale, typeKey: string): Promise<RenderedTypePage> {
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
        if (name === undefined) return { html: null, error: `${locale} 유형 이름이 없다`, slug: null };
        const slug = toSlug(name);
        const page = await TypePage({ params: Promise.resolve({ locale, slug }) });
        const stream = await ReactDOMServer.renderToReadableStream(withI18nProvider(locale, page) as Parameters<typeof ReactDOMServer.renderToReadableStream>[0]);
        await stream.allReady;
        return { html: await new Response(stream).text(), error: null, slug };
      } catch (error) {
        return { html: null, error: `렌더 실패: ${error instanceof Error ? error.message : String(error)}`, slug: null };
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

/** 렌더 HTML 의 `h1` 글(앞뒤 공백을 지운다)이다. 없으면 빈 목록이다. */
export function h1Texts(html: string): string[] {
  const { window } = new JSDOM(html);
  try {
    return Array.from(window.document.querySelectorAll("h1")).map((element) => (element.textContent ?? "").trim());
  } finally {
    window.close();
  }
}

export interface FoundSection {
  /** 그 절의 본문이 찾아진 곳의 수다. 성격·재물은 Key 요소 수이고 나머지는 제목 `h2` 수다. 하나여야 한다. */
  count: number;
  /** 절 제목과 같은 글인 `h2` 의 수다. 다섯 절 모두 하나여야 한다. */
  titleCount: number;
  /** 첫 본문의 글이다. 성격·재물은 Key 요소 안 글이다. 나머지는 제목 `h2` 다음 형제 요소의 글을 이은 것이다. */
  text: string;
  /** 성격·재물 Key 요소 안에 `h2` 가 들었는지다. 들었으면 절 제목이 본문에 섞인 것이다. 나머지 절은 늘 false 다. */
  headingInsideKey: boolean;
}

/**
 * 렌더 HTML 에서 다섯 절을 찾는다(UX-epic-20261116-i4-01 4절 UXDR-0049).
 * 성격·재물운은 `typePageUxKey` 요소 안 글이다. 애정·직업·흐름은 제목 `h2` 다음부터 같은 부모 안 다음 `h2` 앞까지의 글이다.
 * 문서 전체에서 다음 `h2` 까지 읽으면 흐름 절 뒤의 안내 상자와 버튼 글이 섞인다. 그래서 제목이 든 `section` 안으로 한정한다.
 */
export function findFiveSections(html: string, locale: Locale, keys: { personality: string; wealth: string }): Record<Section, FoundSection> {
  const { window } = new JSDOM(html);
  try {
    const { document } = window;
    const headings = Array.from(document.querySelectorAll("h2"));
    const result = {} as Record<Section, FoundSection>;
    for (const section of EXPECTED_SECTIONS) {
      const title = SECTION_TITLES[locale][section];
      const titled = headings.filter((heading) => (heading.textContent ?? "").trim() === title);
      if (section === "personality" || section === "wealth") {
        const found = Array.from(document.querySelectorAll(`[data-ux-key="${keys[section]}"]`));
        result[section] = {
          count: found.length,
          titleCount: titled.length,
          text: found[0]?.textContent ?? "",
          headingInsideKey: found[0] !== undefined && found[0].querySelector("h2") !== null,
        };
        continue;
      }
      const parts: string[] = [];
      for (let next = titled[0]?.nextElementSibling ?? null; next !== null && next.tagName !== "H2"; next = next.nextElementSibling) {
        parts.push(next.textContent ?? "");
      }
      result[section] = { count: titled.length, titleCount: titled.length, text: parts.join(" "), headingInsideKey: false };
    }
    return result;
  } finally {
    window.close();
  }
}
