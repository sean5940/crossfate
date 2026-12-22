/**
 * 평 node 에서 궁합 본문·유형 페이지·공유 그림을 그리는 쪽이다(`dump-subtype-regression.ts` 만 쓴다).
 * 시험이 `vi.mock` 으로 하는 일은 `subtype-render-hook.mjs` 가 모듈 해석 단계에서 한다.
 * 이 파일은 그 대역 모듈이 읽는 값을 `globalThis` 에 넣은 뒤 페이지와 그림 함수를 부른다.
 */

import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Writable } from "node:stream";

import type { CompatRegression, RegressionRenderer } from "../../test-support/subtype-regression.ts";

const WEB_ROOT = fileURLToPath(new URL("../..", import.meta.url));

/** 렌더 HTML 을 끝까지 모아 문자열로 낸다. */
export async function renderToHtml(element: unknown): Promise<string> {
  const { renderToPipeableStream } = await import("react-dom/server");
  return new Promise<string>((done, fail) => {
    const chunks: Buffer[] = [];
    const sink = new Writable({
      write(chunk: Buffer, _encoding, callback) {
        chunks.push(Buffer.from(chunk));
        callback();
      },
    });
    sink.on("finish", () => done(Buffer.concat(chunks).toString("utf8")));
    const stream = renderToPipeableStream(element as Parameters<typeof renderToPipeableStream>[0], {
      onAllReady() {
        stream.pipe(sink);
      },
      onShellError: fail,
      onError: fail,
    });
  });
}

/** 렌더 HTML 의 `main` 본문 글. 접힌 본문(`hidden`)도 글로 읽고 공백은 하나로 줄인다. */
function mainTextOf(html: string): string {
  const { JSDOM } = createRequire(import.meta.url)("jsdom") as {
    JSDOM: new (html: string) => { window: { document: Document; close(): void } };
  };
  const { window } = new JSDOM(html);
  try {
    const root = window.document.querySelector("main") ?? window.document.body;
    return (root.textContent ?? "").replace(/\s+/g, " ").trim();
  } finally {
    window.close();
  }
}

async function sha256OfResponse(response: Response): Promise<string> {
  return createHash("sha256").update(Buffer.from(await response.arrayBuffer())).digest("hex");
}

/**
 * 저장소·구매·열기 상태·서버 액션은 hook 의 대역 모듈이 읽는 `globalThis.__subtypeRenderStubs` 에 넣는다.
 * `/types/*.svg` 요청은 `apps/web/public` 에서 읽어 준다(공유 그림 안 유형 그림).
 */
export async function plainNodeRenderer(
  fixtures: readonly { id: string; input: unknown }[],
  pairs: readonly { id: string; a: string; b: string }[],
): Promise<RegressionRenderer> {
  // 영어 화면은 두 환경 변수가 함께 있어야 열린다. 올해·이번 주 단계는 닫아 현재 시각이 본문에 흐르지 않게 한다.
  process.env.ENABLED_LOCALES = "ko,en";
  process.env.GLOBAL_LAUNCH = "on";
  delete process.env.FORTUNE_CALENDAR_PHASES;
  delete process.env.OWNER_SECRET;

  const { createElement } = await import("react");
  const globals = globalThis as unknown as Record<string, unknown>;
  globals.__subtypeRender = { createElement };

  const createdAt = "2026-11-17T00:00:00.000Z";
  const readings = new Map(fixtures.map(({ id, input }) => [id, { id, input, createdAt }]));
  const matches = new Map(pairs.map(({ id, a, b }) => [id, { id, a, b, createdAt }]));
  const getReading = async (id: string) => readings.get(id) ?? null;
  const getMatch = async (id: string) => matches.get(id) ?? null;
  globals.__subtypeRenderStubs = {
    store: { getReading, getMatch },
    db: {
      d1Binding: () => null,
      store: () => ({ kind: "file", getReading, getMatch }),
      storeKind: () => "file",
    },
    purchase: {
      findPurchase: async () => null,
      findUnlockedPurchase: async () => null,
      isUnlocked: async () => false,
      paymentAdapter: () => ({ live: false, notice: null }),
    },
    "report-view": { getReportView: async () => ({ kind: "unchanged" }) },
    actions: {},
  };

  const realFetch = globalThis.fetch;
  globalThis.fetch = (async (input: Parameters<typeof fetch>[0], init?: Parameters<typeof fetch>[1]) => {
    const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
    if (url.hostname === "localhost" && url.pathname.startsWith("/types/")) {
      const body = readFileSync(join(WEB_ROOT, "public", decodeURIComponent(url.pathname)));
      return new Response(body, { headers: { "content-type": "image/svg+xml" } });
    }
    return realFetch(input, init);
  }) as typeof fetch;

  const { withI18nProvider } = await import("../../components/open-step/refund-policy-page.tsx");
  const { default: resultOgImage } = await import("../../app/[locale]/result/[id]/opengraph-image.tsx");
  const { default: matchOgImage } = await import("../../app/[locale]/match/[id]/opengraph-image.tsx");
  const { default: MatchPage } = await import("../../app/[locale]/match/[id]/page.tsx");
  const { default: TypePage } = await import("../../app/[locale]/type/[slug]/page.tsx");
  const { typeNames } = await import("@crossfate/narrate");
  const { toSlug } = await import("../../lib/typeSlug.ts");

  return {
    personalShareImageSha256: async (fixtureId, locale) =>
      sha256OfResponse(await resultOgImage({ params: Promise.resolve({ locale, id: fixtureId }) })),
    compat: async (pair, locale): Promise<CompatRegression> => {
      const page = await MatchPage({ params: Promise.resolve({ locale, id: pair.id }) });
      return {
        bodyText: mainTextOf(await renderToHtml(withI18nProvider(locale, page))),
        shareImageSha256: await sha256OfResponse(await matchOgImage({ params: Promise.resolve({ locale, id: pair.id }) })),
      };
    },
    typePageText: async (typeKey, locale) => {
      const name = typeNames(locale)[typeKey]?.name;
      if (name === undefined) return null;
      const page = await TypePage({ params: Promise.resolve({ locale, slug: toSlug(name) }) });
      return mainTextOf(await renderToHtml(withI18nProvider(locale, page)));
    },
  };
}
