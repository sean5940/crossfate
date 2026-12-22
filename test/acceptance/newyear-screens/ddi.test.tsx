// @vitest-environment jsdom
/** 띠별 공개 쪽을 브라우저에 그려 보는 인수 시험이다. 그림이 모두 실패한 내 결과 화면도 함께 본다. */
import { fireEvent } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { renderNewyearDdiPageForTest, renderNewyearMyResultForTest } from "@/test-support/newyear-screens";

import { ddiRow, LOCALES, S_LUNAR, Y_1984, type Locale } from "./fixtures/samples";
import {
  click,
  eventsOf,
  expectNoGlbInDocument,
  expectNoLeak,
  gtag,
  installViewport,
  named,
  recordFetch,
  restoreBrowser,
  settle,
  show,
  until,
  watchErrors,
} from "./support/browser";
import { expectKitSlots, onlyUx, stateOf, stubNewyearEnv, textOf, viewOf, visibleText } from "./support/reading";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("./support/modules")).fontModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/modules")).headersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("./support/modules")).navigationHooks,
}));
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("./support/modules")).serverModule,
}));
vi.mock("@/lib/db", async () => (await import("./support/modules")).dbModule);

vi.setConfig({ testTimeout: 60_000 });

beforeEach(stubNewyearEnv);
afterEach(() => {
  restoreBrowser();
  vi.unstubAllEnvs();
});

async function showDdiPage(locale: Locale, slug: string): Promise<Element> {
  const { container } = show(locale, (await renderNewyearDdiPageForTest(locale, slug)).element);
  await settle();
  return container;
}

/** 그림 자리마다 크기와 대체 글을 적는다. */
const slotSizes = (root: Element) =>
  [...root.querySelectorAll<HTMLElement>("[data-kit-slot]")].map((slot) => {
    const image = slot.querySelector("img");
    return {
      style: [slot.style.width, slot.style.height],
      image: ["width", "height", "alt"].map((name) => image?.getAttribute(name) ?? null),
    };
  });

describe("띠별 공개 쪽", () => {
  it("TC-newyear-screens-015 띠별 공개 쪽이 그려질 때 공개 쪽·콘텐츠 보기 이벤트를, 입구를 누를 때 입구 이벤트를 보낸다", async () => {
    for (const locale of LOCALES) {
      for (const branch of [3, 0]) {
        const row = ddiRow(branch);
        for (const consent of ["granted", "denied"] as const) {
          const where = `${locale} ${row.slug} ${consent}`;
          const once = <T,>(params: T): T[] => (consent === "granted" ? [params] : []);
          restoreBrowser();
          const probe = gtag(consent);
          const viewport = installViewport();
          const root = await showDdiPage(locale, row.slug);
          viewport.enter(root);
          await settle();
          expect(named(probe, "ddi_page_view"), where).toEqual(once({ lang: locale }));
          expect(named(probe, "newyear_content_view"), where).toEqual(once({ surface: "ddi_page", lang: locale }));

          let atArrival: unknown[] = [];
          await click(onlyUx(root, "03.my_reading", where), () => {
            atArrival = named(probe, "ddi_page_cta_click");
          });
          await settle();
          expect(atArrival, `${where}: 이동 전 이벤트`).toEqual(once({ lang: locale }));
          expect(named(probe, "ddi_page_cta_click"), where).toEqual(once({ lang: locale }));
          expectNoLeak(probe, [row.slug, row.ko, row.en], where);
          if (consent === "denied") expect(eventsOf(probe), where).toEqual([]);
        }
      }
    }
  });

  it("TC-newyear-screens-024 내 결과 화면과 공개 쪽에서 그림이 모두 실패해도 글과 버튼이 그대로이고 자리 크기가 바뀌지 않는다", async () => {
    for (const locale of LOCALES) {
      for (const sample of [S_LUNAR, Y_1984, null]) {
        const where = `${locale} ${sample === null ? "공개 쪽" : sample.name}`;
        restoreBrowser();
        const errors = watchErrors();
        let root: Element;
        let requested: string[];
        if (sample === null) {
          requested = recordFetch();
          root = await showDdiPage(locale, "goat");
        } else {
          const { element } = renderNewyearMyResultForTest({ locale, stored: sample.input });
          requested = recordFetch();
          root = show(locale, element).container;
          await until(() => root.querySelector('[data-newyear-state="default"]') !== null);
          expect(stateOf(root, where), where).toBe("default");
        }
        const keys =
          sample === null
            ? ["03.my_reading", "03.samjae_chip", "03.birth_years"]
            : ["02.summary", "02.ddi_seal", "02.samjae_chip", "02.share_kakao", "02.share_copy", "02.cross_birth"];
        const texts = () => keys.map((key) => textOf(root, key, where));

        expectKitSlots(root.innerHTML, locale, where);
        const before = { sizes: slotSizes(root), texts: texts() };
        const images = [...root.querySelectorAll("img")];
        expect(images.length, `${where}: 그림 수`).toBeGreaterThan(0);
        for (const image of images) fireEvent.error(image);
        await settle();

        expect(slotSizes(root), `${where}: 자리 크기`).toEqual(before.sizes);
        expectKitSlots(root.innerHTML, locale, `${where} 실패 뒤`);
        expect(texts(), `${where}: 글`).toEqual(before.texts);
        expect(texts().filter((text) => text === ""), `${where}: 빈 글`).toEqual([]);
        if (sample !== null) expect(stateOf(root, where), where).toBe("default");
        if (sample === S_LUNAR) {
          await click(onlyUx(root, "02.months_more", where));
          await settle();
          const months = (await viewOf(locale, sample)).tojeong?.months ?? [];
          expect(months.length, `${where}: 달 글 수`).toBe(12);
          const shown = visibleText(root);
          expect(months.filter((text) => !shown.includes(text.replace(/\s+/g, " ").trim())), `${where}: 안 보이는 달 글`).toEqual([]);
        }
        errors.expectNone(where);
        expectNoGlbInDocument(requested, where);
      }
    }
  });
});
