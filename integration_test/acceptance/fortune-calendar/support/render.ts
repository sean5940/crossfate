/**
 * 보호 경로의 페이지를 HTML 로 그리고 `data-ux-key` 를 문서 순서로 읽는 도우미다.
 *
 * - `renderGuarded(name, { locale, id, searchParams })`: `FORTUNE_CALENDAR_GUARDED_ROUTES` 에서 이름으로 찾은 페이지 모듈의 기본 export 를
 *   `{ params: Promise.resolve({ locale, id }), searchParams: Promise.resolve(...) }` 로 불러 `react-dom/server` 로 HTML 문자열을 만든다.
 *   종류가 `page` 가 아닌 이름과 목록에 없는 이름은 던진다. 페이지가 던지면(예: `notFound()`) 그대로 던진다.
 *   페이지와 문구 공급자는 동적으로 불러 이 모듈을 불러도 수집 단계에서 앱 코드가 돌지 않는다.
 *   페이지가 쓰는 `next/headers`·`next/navigation`·`@/lib/db` 대체는 시험 파일이 머리에 건다(module-mocks.ts, open-to-unlock `page-env.ts` 머리 주석).
 * - `renderPageModule(pageModule, args)`: 이미 불러온 모듈로 같은 일을 한다. `renderGuarded` 가 쓰고 모듈을 직접 넘겨 시험할 수도 있다.
 * - `uxKeysInOrder(html)`: HTML 에 나온 `data-ux-key` 값을 문서 순서대로 모은다. 같은 Key 가 여러 번이면 그만큼 담긴다.
 * - `areaTextByTitle(html, { areaKey, titleKey, title })`: 같은 Key 가 여럿인 `deep_area`·`tips_area` 를 안의 제목 요소 글자로 가른다.
 *   `areaKey` 요소 가운데 `titleKey` 요소의 글자가 `title` 과 같은 첫 요소의 `{ text, keys }` 를 낸다. 없으면 null 이다.
 *   `keys` 는 그 요소 안 `data-ux-key` 를 문서 순서로 담는다(요소 자신은 뺀다).
 *
 * DOM 읽기는 open-to-unlock `dom-reading.ts` 의 jsdom 읽기를 쓰므로 node·jsdom 환경 모두에서 선다.
 * apps/web 의 타입은 `import type` 으로만 가져온다.
 */

import type { ReactElement } from "react";

import { FORTUNE_CALENDAR_GUARDED_ROUTES } from "@/server/fortune-calendar/guarded-routes";

import { findAllByKey, parseHtml } from "../../open-to-unlock/support/dom-reading";

export interface RenderArgs {
  locale?: string;
  id: string;
  searchParams?: Record<string, string>;
}

export interface PageModule {
  default: (props: {
    params: Promise<{ locale: string; id: string }>;
    searchParams: Promise<Record<string, string>>;
  }) => Promise<ReactElement> | ReactElement;
}

export async function renderPageModule(pageModule: PageModule, args: RenderArgs): Promise<string> {
  const { renderPageElement } = await import("../../open-to-unlock/support/page-env");
  const element = await pageModule.default({
    params: Promise.resolve({ locale: args.locale ?? "ko", id: args.id }),
    searchParams: Promise.resolve(args.searchParams ?? {}),
  });
  return renderPageElement(element);
}

export async function renderGuarded(name: string, args: RenderArgs): Promise<string> {
  const route = FORTUNE_CALENDAR_GUARDED_ROUTES.find((entry) => entry.name === name);
  if (route === undefined) throw new Error(`보호 경로 목록에 ${name} 이 없다`);
  if (route.kind !== "page") throw new Error(`${name} 은 페이지가 아니다(종류 ${route.kind}). renderGuarded 는 페이지만 그린다`);
  const { absoluteModulePath } = await import("../../open-to-unlock/support/page-env");
  const pageModule = (await import(/* @vite-ignore */ absoluteModulePath(route.module))) as PageModule;
  return renderPageModule(pageModule, args);
}

export function uxKeysInOrder(html: string): string[] {
  const { document, close } = parseHtml(html);
  try {
    return Array.from(document.querySelectorAll("[data-ux-key]"), (node) => node.getAttribute("data-ux-key") ?? "");
  } finally {
    close();
  }
}

export interface AreaReading {
  text: string;
  keys: string[];
}

export function areaTextByTitle(html: string, query: { areaKey: string; titleKey: string; title: string }): AreaReading | null {
  const { document, close } = parseHtml(html);
  try {
    for (const area of findAllByKey(document, query.areaKey)) {
      const titleNode = area.querySelector(`[data-ux-key="${query.titleKey}"]`);
      if (titleNode === null || (titleNode.textContent ?? "").trim() !== query.title) continue;
      return {
        text: area.textContent ?? "",
        keys: Array.from(area.querySelectorAll("[data-ux-key]"), (node) => node.getAttribute("data-ux-key") ?? ""),
      };
    }
    return null;
  } finally {
    close();
  }
}
