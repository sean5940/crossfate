/**
 * type-intro-pages-32 인수 테스트(node 환경)가 함께 쓰는 렌더·DOM 도우미예요.
 *
 * 렌더하는 시험 파일은 머리에 seo-geo-aeo 의 `vi.mock` 줄을 복사해야 해요(`seo-geo-aeo/support/page-call.ts` 머리 주석).
 * 홈을 렌더하는 시험은 `seo-geo-aeo/json-ld-pages.test.ts` 머리처럼 `@/lib/db`·`purchase-store`·`release`·`next/server` 대체도 더해요.
 * 페이지 모듈은 정적 import 하지 않고 동적 import 해요. 이 파일은 값만 만들고 단언은 하지 않아요.
 */

import { createHash } from "node:crypto";

import { JSDOM } from "jsdom";

import type { ReactElement } from "react";

import { loadAxes } from "../../e2-e3-54-23/support/axes-access";
import { absoluteModulePath, renderToHtmlStream } from "../../open-to-unlock/support/page-env";
import { requireFromWeb } from "../../open-to-unlock/support/web-modules";
import { LAYOUT_MODULE, pageCall, renderUrl, type Rendered } from "../../seo-geo-aeo/support/page-call";
import { layoutMetadataOf } from "../../seo-geo-aeo/support/tc-helpers";
import { PROD_ORIGIN, TYPE_SLUGS } from "./constants";

export type { Rendered };

/** 공백 문자 연속을 공백 하나로 접고 앞뒤 공백을 떼요. 화면 글은 모두 이 값으로 견줘요. */
export function norm(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

/** 주소의 경로만 꺼내 퍼센트 인코딩을 풀고 끝 `/` 하나를 떼요(뿌리는 그대로예요). 주소는 이 값이 글자 그대로 같은지로 견줘요. */
export function pathOf(href: string): string {
  const decoded = decodeURI(new URL(href, PROD_ORIGIN).pathname);
  return decoded.length > 1 && decoded.endsWith("/") ? decoded.slice(0, -1) : decoded;
}

/** HTML 을 jsdom 문서로 읽어요. 다 쓰면 `closeDoc` 으로 닫아요. */
export function docOf(html: string): Document {
  return new JSDOM(html).window.document;
}

export function closeDoc(doc: Document): void {
  doc.defaultView?.close();
}

/** `data-ux-key` 가 `key` 인 요소를 문서 순서대로 모두 내요. 없으면 빈 배열이에요. */
export function byKey(root: ParentNode, key: string): Element[] {
  return [...root.querySelectorAll(`[data-ux-key="${key}"]`)];
}

/** script·style 을 뺀 body 글이에요. `norm` 을 거친 값이라 `norm(상수)` 와 포함 관계로 견줘요. */
export function bodyTextOf(html: string): string {
  const doc = docOf(html);
  const body = doc.body.cloneNode(true) as HTMLElement;
  for (const node of body.querySelectorAll("script,style")) node.remove();
  const text = norm(body.textContent ?? "");
  closeDoc(doc);
  return text;
}

/** 한국어 유형 페이지를 그 페이지 모듈만으로 렌더해요(문구 공급자만 감싸요). 404 면 `html` 이 null 이에요. */
export function renderKoType(slug: string): Promise<Rendered> {
  return renderUrl(`${PROD_ORIGIN}/type/${slug}`);
}

/** 영어 유형 페이지예요. 호출하는 시험이 `ENABLED_LOCALES` 를 `ko,en` 으로 정해야 해요. */
export function renderEnType(slug: string): Promise<Rendered> {
  return renderUrl(`${PROD_ORIGIN}/en/type/${slug}`);
}

/** 허브(`/type`)를 렌더해요. 영어는 404 여야 하는 쪽이라 언어를 고를 수 있어요. */
export function renderHub(locale: "ko" | "en" = "ko"): Promise<Rendered> {
  return renderUrl(`${PROD_ORIGIN}${locale === "ko" ? "" : "/en"}/type`);
}

/** 한국어 홈(`/`)을 렌더해요. 홈 렌더에 필요한 대체는 호출하는 시험 파일 머리에 둬요. */
export function renderHome(): Promise<Rendered> {
  return renderUrl(`${PROD_ORIGIN}/`);
}

const { isHTTPAccessFallbackError } = requireFromWeb("next/dist/client/components/http-access-fallback/http-access-fallback") as {
  isHTTPAccessFallbackError: (error: unknown) => boolean;
};

/**
 * 한국어 유형 페이지 요소를 `[locale]` 레이아웃의 `children` 에 넣어 합성 렌더해요.
 * 재미용 고지는 레이아웃 푸터에 있어서 페이지 모듈만 렌더한 결과에는 없어요. 레이아웃이 문구 공급자를 직접 감싸요.
 * not-found 를 던지면 404 로 보고 그 밖의 오류는 그대로 던져요.
 */
export async function renderKoPageInLayout(slug: string): Promise<Rendered> {
  const { module, params } = pageCall(`${PROD_ORIGIN}/type/${slug}`);
  const pageModule = (await import(/* @vite-ignore */ absoluteModulePath(module))) as {
    default: (props: { params: Promise<unknown>; searchParams: Promise<unknown> }) => Promise<ReactElement> | ReactElement;
  };
  const layoutModule = (await import(/* @vite-ignore */ absoluteModulePath(LAYOUT_MODULE))) as {
    default: (props: { children: unknown; params: Promise<{ locale: string }> }) => Promise<ReactElement>;
  };
  try {
    const children = await pageModule.default({ params: Promise.resolve(params), searchParams: Promise.resolve({}) });
    const html = await renderToHtmlStream(await layoutModule.default({ children, params: Promise.resolve({ locale: "ko" }) }));
    return { status: 200, html };
  } catch (error) {
    if (isHTTPAccessFallbackError(error)) return { status: 404, html: null };
    throw error;
  }
}

export interface KoTypePage extends Rendered {
  slug: string;
}

let koTypePagesCache: Promise<readonly KoTypePage[]> | null = null;

/** 한국어 유형 페이지 32쪽의 합성 렌더예요. 시험 파일 안에서 한 번만 돌고 나머지는 같은 결과를 받아요. */
export function koTypePages(): Promise<readonly KoTypePage[]> {
  if (koTypePagesCache === null) {
    const run = async (): Promise<readonly KoTypePage[]> => {
      const pages: KoTypePage[] = [];
      for (const slug of TYPE_SLUGS.ko) pages.push({ slug, ...(await renderKoPageInLayout(slug)) });
      return pages;
    };
    koTypePagesCache = run().catch((error: unknown) => {
      koTypePagesCache = null;
      throw error;
    });
  }
  return koTypePagesCache;
}

/**
 * 페이지 메타데이터의 `title` 값을 브라우저 탭에 뜨는 글로 풀어요.
 * 한국어 레이아웃의 `title.template` 이 있으면 `%s` 를 페이지 제목으로 바꾸고 없으면 페이지 제목 그대로예요.
 * `title.absolute` 가 있으면 템플릿을 건너뛰어요.
 */
export async function resolvedTitle(title: unknown): Promise<string> {
  const record = typeof title === "object" && title !== null ? (title as { absolute?: unknown; default?: unknown }) : {};
  if (typeof record.absolute === "string") return record.absolute;
  const text = typeof title === "string" ? title : typeof record.default === "string" ? record.default : "";
  const layoutTitle = (await layoutMetadataOf("ko")).title;
  const template = typeof layoutTitle === "object" && layoutTitle !== null ? (layoutTitle as { template?: unknown }).template : undefined;
  return typeof template === "string" && template.includes("%s") ? template.replace("%s", text) : text;
}

/** 유형 키 목록이에요. 워크스페이스 패키지는 동적 import 로만 읽어요. */
export async function typeKeys(): Promise<readonly string[]> {
  const { TYPE_KEYS } = await loadAxes();
  return TYPE_KEYS;
}

/** git blob 해시예요. `sha1('blob ' + 바이트 길이 + '\0' + 바이트)` 이고 `git rev-parse <커밋>:<경로>` 와 같은 값이에요. */
export function gitBlobSha(content: Uint8Array | string): string {
  const bytes = typeof content === "string" ? Buffer.from(content, "utf8") : Buffer.from(content);
  return createHash("sha1").update(`blob ${bytes.length}\0`).update(bytes).digest("hex");
}
