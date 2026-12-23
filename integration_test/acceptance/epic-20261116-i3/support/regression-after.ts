/**
 * `currentSubtypeRegression(renderer)` 에 넘기는 렌더러를 vitest 안에서 만든다. 앞 증분 판(`epic-20261116-i2/support/regression-after.ts`)에
 * 유형 페이지 메타 메서드 `typePageMeta` 를 더했다. 기준 파일(`before.typePageMeta`)이 이 칸을 담아서 바꾼 판도 같은 칸을 만들어야 견줄 수 있다.
 *
 * `plainNodeRenderer` 는 평 Node hook(`globalThis.__subtypeRenderStubs`)에 기대어 vitest 에서 그대로 못 쓴다.
 * 그래서 시험 파일 머리의 `vi.mock` 이 저장소·구매·`next/*`·`server-only` 를 바꾸고 이 파일은 그 위에서 페이지와 공유 그림을 부른다.
 * 시험 파일은 머리에 `env.test.ts` 와 같은 `vi.mock` 여섯 줄을 복사한다(`vi.mock` 은 호이스팅 때문에 지원 모듈이 대신 걸 수 없다).
 * `next/og` 는 바꾸지 않는다. 기준 파일의 공유 그림 sha256 은 실제 `ImageResponse` 의 응답 바이트에서 뽑았다.
 *
 * - `enableBaseRenderEnv()` 는 시험 파일의 `beforeAll` 에서 부른다. 기준을 뽑은 환경(영어 판 켬, 올해·이번 주 단계 닫힘)을 만든다.
 * - `afterRegression()` 은 파일마다 한 번만 부른다. 두 번째부터는 첫 호출의 결과를 그대로 낸다.
 * - 이 모듈 안에서는 단언하지 않는다.
 */

import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { JSDOM } from "jsdom";
import { vi } from "vitest";

import type { RegressionRenderer, SubtypeRegressionBase } from "@/test-support/subtype-regression";

import { REPO_ROOT, loadNarrate } from "./heads";

const CREATED_AT = "2026-11-17T00:00:00.000Z";

/** 기준 파일을 뽑을 때(`subtype-plain-renderer.ts`)와 같은 환경 값을 건다. 끝에서 `vi.unstubAllEnvs()` 로 되돌린다. */
export function enableBaseRenderEnv(): void {
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("FORTUNE_CALENDAR_PHASES", undefined);
}

async function renderToHtml(element: unknown): Promise<string> {
  // 루트 node_modules 에는 react-dom 이 없어 apps/web 에서 읽는다.
  const { ReactDOMServer } = await import("../../open-to-unlock/support/web-modules");
  const stream = await ReactDOMServer.renderToReadableStream(element as Parameters<typeof ReactDOMServer.renderToReadableStream>[0]);
  await stream.allReady;
  return new Response(stream).text();
}

/** 렌더 HTML 의 `main` 본문 글. 공통 틀(`data-frame-chrome`)은 빼고 접힌 본문(`hidden`)도 글로 읽고 공백은 하나로 줄인다. */
function mainTextOf(html: string): string {
  const { window } = new JSDOM(html);
  try {
    window.document.querySelectorAll("[data-frame-chrome]").forEach((node) => node.remove());
    const root = window.document.querySelector("main") ?? window.document.body;
    return (root.textContent ?? "").replace(/\s+/g, " ").trim();
  } finally {
    window.close();
  }
}

const SERVICE_NAME: Readonly<Record<string, string>> = { ko: "교차운세", en: "Crossfate" };

/**
 * 유형 페이지 글이다. 기준을 뽑을 때 `main` 맨 앞에 있던 서비스 이름은 이제 공통 틀의 머리에 있다(ADR-0078 2.7).
 * 틀의 머리에 그 이름이 실제로 있을 때만 옛 자리에 붙인다. 이름이 사라지면 기준과 어긋나 드러난다.
 */
function typePageTextOf(html: string, locale: string): string {
  const { window } = new JSDOM(html);
  try {
    const name = SERVICE_NAME[locale] ?? "";
    const inHeader = Array.from(window.document.querySelectorAll("header[data-frame-chrome] *")).some((node) => node.textContent?.trim() === name);
    return (inHeader ? name : "") + mainTextOf(html);
  } finally {
    window.close();
  }
}

async function sha256OfResponse(response: Response): Promise<string> {
  return createHash("sha256").update(Buffer.from(await response.arrayBuffer())).digest("hex");
}

async function seedRegressionRows(): Promise<void> {
  const { fixtureDb } = await import("@/test-support/epic-20261104/fixtures");
  const { subtypeKindFixtures, SUBTYPE_REGRESSION_PAIRS } = await import("@/test-support/subtype-sample");
  const db = fixtureDb();
  for (const fixture of await subtypeKindFixtures()) {
    await db
      .prepare("insert or ignore into readings (id, nickname, input, created_at) values (?, ?, ?, ?)")
      .bind(fixture.id, null, JSON.stringify(fixture.input), CREATED_AT)
      .run();
  }
  for (const pair of SUBTYPE_REGRESSION_PAIRS) {
    await db
      .prepare("insert or ignore into matches (id, reading_a, reading_b, created_at) values (?, ?, ?, ?)")
      .bind(pair.id, pair.a, pair.b, CREATED_AT)
      .run();
  }
}

/**
 * 공유 그림 안 유형 그림(`/types/` 아래 파일)을 `apps/web/public` 에서 읽어 주는 `fetch` 대역을 걸고 `run` 을 돈다.
 * 나머지 요청은 원래 `fetch` 로 보내고, 끝나면 원래 `fetch` 로 되돌린다.
 */
async function withTypeArtFetch<T>(run: () => Promise<T>): Promise<T> {
  const realFetch = globalThis.fetch;
  globalThis.fetch = (async (input: Parameters<typeof fetch>[0], init?: Parameters<typeof fetch>[1]) => {
    const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
    if (url.hostname === "localhost" && url.pathname.startsWith("/types/")) {
      const body = readFileSync(join(REPO_ROOT, "apps/web/public", decodeURIComponent(url.pathname)));
      return new Response(body, { headers: { "content-type": "image/svg+xml" } });
    }
    return realFetch(input, init);
  }) as typeof fetch;
  try {
    return await run();
  } finally {
    globalThis.fetch = realFetch;
  }
}

/**
 * 시험 D1 에 픽스처 입력과 궁합 짝 행을 넣고 그 D1 을 읽는 렌더러를 만든다. 시험 파일의 `vi.mock` 이 걸려 있어야 한다.
 * `typePageMeta` 는 라우트의 `generateMetadata` 가 낸 제목·설명과 로캘 주소를 기준 파일 칸과 같은 꼴로 낸다
 * (`apps/web/scripts/ops/subtype-type-page-meta.ts` 의 `withTypePageMeta` 와 같은 호출이다).
 */
export async function regressionRenderer(): Promise<RegressionRenderer> {
  await seedRegressionRows();
  const { default: resultOgImage } = await import("@/app/[locale]/result/[id]/opengraph-image");
  const { default: matchOgImage } = await import("@/app/[locale]/match/[id]/opengraph-image");
  const { default: MatchPage } = await import("@/app/[locale]/match/[id]/page");
  const { default: TypePage, generateMetadata } = await import("@/app/[locale]/type/[slug]/page");
  const { withI18nProvider } = await import("@/components/open-step/refund-policy-page");
  const { toSlug } = await import("@/lib/typeSlug");
  const { localePath } = await import("@/i18n/config");
  const { typePageMetaEntry } = await import("@/scripts/ops/subtype-type-page-meta");
  const { typeNames } = await loadNarrate();

  return {
    personalShareImageSha256: (fixtureId, locale) =>
      withTypeArtFetch(async () => sha256OfResponse(await resultOgImage({ params: Promise.resolve({ locale, id: fixtureId }) }))),
    compat: (pair, locale) =>
      withTypeArtFetch(async () => {
        const page = await MatchPage({ params: Promise.resolve({ locale, id: pair.id }) });
        return {
          bodyText: mainTextOf(await renderToHtml(withI18nProvider(locale, page))),
          shareImageSha256: await sha256OfResponse(await matchOgImage({ params: Promise.resolve({ locale, id: pair.id }) })),
        };
      }),
    typePageText: async (typeKey, locale) => {
      const name = typeNames(locale)[typeKey]?.name;
      if (name === undefined) return null;
      const page = await TypePage({ params: Promise.resolve({ locale, slug: toSlug(name) }) });
      return typePageTextOf(await renderToHtml(withI18nProvider(locale, page)), locale);
    },
    typePageMeta: async (typeKey, locale) => {
      const name = typeNames(locale)[typeKey]?.name;
      if (name === undefined) throw new Error(`유형 ${typeKey} 의 ${locale} 이름이 없다`);
      const slug = toSlug(name);
      const metadata = await generateMetadata({ params: Promise.resolve({ locale, slug }) });
      return typePageMetaEntry(metadata, localePath(locale, `/type/${slug}`));
    },
  };
}

let memo: Promise<SubtypeRegressionBase> | undefined;

/**
 * 바꾼 판에서 기준 파일과 같은 꼴의 값을 만든다. 파일마다 한 번만 부른다.
 * 기준을 뽑을 때 `OWNER_SECRET` 이 없었고 요청 쿠키가 비어 있었으므로 이 호출 동안 그 둘을 같게 맞추고 끝나면 되돌린다.
 */
export function afterRegression(): Promise<SubtypeRegressionBase> {
  memo ??= (async () => {
    const { currentSubtypeRegression } = await import("@/test-support/subtype-regression");
    const { setFixtureCookieHeader } = await import("@/test-support/epic-20261104/fixtures");
    const savedSecret = process.env.OWNER_SECRET;
    delete process.env.OWNER_SECRET;
    setFixtureCookieHeader("");
    try {
      return await currentSubtypeRegression(await regressionRenderer());
    } finally {
      if (savedSecret !== undefined) process.env.OWNER_SECRET = savedSecret;
    }
  })();
  return memo;
}
