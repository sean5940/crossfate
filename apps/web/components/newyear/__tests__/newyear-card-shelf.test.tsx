/** 연하장 화면에 펼쳐 둔 완성된 카드를 서버 HTML 과 그림 파일로 본다. */
import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

// @ts-expect-error jsdom 꾸러미에 형 선언이 없다. 화면을 그리는 도우미가 node 환경에서만 돌아 환경을 jsdom 으로 바꾸지 못한다.
import { JSDOM } from "jsdom";
import sharp from "sharp";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import cardCopy from "@/i18n/newyear-card.json";
import { NEWYEAR_CARD_LOCALES } from "@/i18n/newyear-card-locales";
import { helloAndText, markBreaks, withoutBreaks } from "@/lib/newyear/card-breaks";
import { cardScene } from "@/lib/newyear/card-scene";
import { SHELF_SIZE, SHELF_TO, shelfFile, shelfPicture, shelfStyle } from "@/lib/newyear/card-shelf";
import { SHELF_VERSION } from "@/lib/newyear/card-shelf-version";
import manifest from "@/scripts/newyear-cards/manifest.json";
import { drawingHash, picturesHash } from "@/scripts/newyear-cards/marks.mts";
import { cardTextsOf } from "@/server/newyear/card-texts";
import { DDI_SLUGS } from "@/server/newyear/constants";
import { loadDdiStories } from "@/server/newyear/ddi-story";
import { fetchNewyearPageForTest } from "@/test-support/newyear-screens";

vi.mock("server-only", () => ({}));
vi.mock("next/font/local", () => ({ default: () => ({ className: "", variable: "", style: {} }) }));
vi.mock("next/headers", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("next/navigation", async (original) => ({
  ...(await original<typeof import("next/navigation")>()),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/",
}));

vi.setConfig({ testTimeout: 60_000 });

const PUBLIC_DIR = fileURLToPath(new URL("../../../public/", import.meta.url));
const pathOf = (locale: string) => `${locale === "ko" ? "" : `/${locale}`}/newyear/card`;
const AGAIN = "newyear:cards 로 그림을 다시 만든다";

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://newyear.example");
  vi.stubEnv("ENABLED_LOCALES", "ko,en,ja,zh-hant,th");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
});
afterEach(() => vi.unstubAllEnvs());

describe("연하장 화면에 펼친 카드", () => {
  it.each(NEWYEAR_CARD_LOCALES)("그림 열두 장과 인사말 서른여섯 개가 스크립트 없이도 있다(%s)", async (locale) => {
    const { status, html } = await fetchNewyearPageForTest(pathOf(locale));
    expect(status).toBe(200);
    const document = new JSDOM(html).window.document as Document;
    const { art, hello, shelf } = cardCopy[locale];
    const stories = (await loadDdiStories(locale))!;
    const cells = [...document.querySelectorAll('[data-ux-key="ux.newyear_card.01.shelf"] > li')];
    expect(cells.map((cell) => cell.querySelector("img")?.getAttribute("src"))).toEqual(DDI_SLUGS.map((slug) => shelfPicture(locale, slug)));
    for (const [index, slug] of DDI_SLUGS.entries()) {
      const name = cells[index]!.querySelector("p")?.textContent ?? "";
      const text = withoutBreaks(cardTextsOf(locale, slug, stories[slug])[SHELF_TO]);
      expect(cells[index]!.querySelector("img")?.getAttribute("alt")).toBe(art.replace("{name}", name).replace("{text}", helloAndText(locale, hello[SHELF_TO], text)));
      // 단추 열두 개의 글이 같아 소리로 읽을 때는 띠 이름을 함께 읽는다.
      expect(cells[index]!.querySelector("button")?.getAttribute("aria-label")).toBe(`${name}, ${shelf.use}`);
    }
    const greetings = [...document.querySelectorAll('[data-ux-key="ux.newyear_card.01.shelf_texts"] li > p')].map((line) => line.textContent ?? "");
    expect(new Set(greetings).size).toBe(36);
    for (const greeting of greetings) expect(greeting).toBe(withoutBreaks(greeting));
  });

  it.each(NEWYEAR_CARD_LOCALES)("그림에 적힌 줄이 지금 카드에 그려지는 줄과 같다(%s)", async (locale) => {
    const stories = (await loadDdiStories(locale))!;
    const { hello, seal } = cardCopy[locale];
    for (const [index, slug] of DDI_SLUGS.entries()) {
      const text = markBreaks(locale, cardTextsOf(locale, slug, stories[slug])[SHELF_TO]);
      const scene = cardScene(shelfStyle(index), { hello: hello[SHELF_TO], text, name: "", seal: [seal[0]!, seal[1]!], address: `crossfate.app${pathOf(locale)}` });
      expect(manifest.lines[locale][slug], `${slug} ${AGAIN}`).toEqual(scene.flatMap((item) => (item.kind === "text" ? [item.text] : [])));
    }
  });

  it("그림이 지금 카드와 같은 모양으로 그린 것이고 주소의 판 값이 그림에서 나온다", () => {
    expect(manifest.drawing, AGAIN).toBe(drawingHash());
    expect(SHELF_VERSION, AGAIN).toBe(picturesHash((file) => readFileSync(join(PUBLIC_DIR, file))));
    expect(shelfPicture("ko", "goat")).toBe(`${shelfFile("ko", "goat")}?v=${SHELF_VERSION}`);
    // 주소에 판 값이 있어 1년 동안 캐시한다.
    expect(readFileSync(join(PUBLIC_DIR, "_headers"), "utf8")).toMatch(/^\/newyear\/cards\/\*\n {2}Cache-Control: public,max-age=31536000,immutable$/m);
  });

  it.each(NEWYEAR_CARD_LOCALES)("그림은 저장해 보내기에 알맞은 크기이고 휴대폰에서 받기에 무겁지 않다(%s)", async (locale) => {
    for (const slug of DDI_SLUGS) {
      const file = join(PUBLIC_DIR, shelfFile(locale, slug));
      expect(await sharp(file).metadata(), slug).toMatchObject({ format: "jpeg", ...SHELF_SIZE });
      expect(statSync(file).size, slug).toBeLessThanOrEqual(110 * 1024);
    }
  });
});
