/**
 * 신년 시험 진입점이 지어낸 입력에서 실제로 관찰하는지 본다.
 * 쪽·공유 그림·움직임 파일 이름은 대역으로 바꿔 화면이 채워져도 이 시험이 흔들리지 않는다. 화면 내용은 여기서 보지 않는다.
 */
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { writeFile as writeFileCallback, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { fixtureDb } from "@/test-support/epic-20261104/fixtures";
import {
  fetchNewyearAssetForTest,
  fetchNewyearOgImageForTest,
  fetchNewyearPageForTest,
  newyearAssetUrlsForTest,
  newyearKitSlotsForTest,
  newyearLottieSlotsForTest,
  newyearMotionBudgetForTest,
  newyearOgElementForTest,
  newyearServerWritesForTest,
  NEWYEAR_MOTION_URL_PATTERN,
  renderNewyearDdiPageForTest,
  renderNewyearSharedPageForTest,
} from "@/test-support/newyear-screens";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("next/server", async (original) => ({
  ...(await original<typeof import("next/server")>()),
  connection: async () => undefined,
}));
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);

const shared = vi.hoisted(() => ({ view: null as unknown }));
vi.mock("@/server/newyear/view", async (original) => ({
  ...(await original<typeof import("@/server/newyear/view")>()),
  buildSharedNewyearView: () => shared.view,
}));

vi.mock("next/font/local", () => ({ default: () => ({ className: "", variable: "", style: {} }) }));
vi.mock("@/components/newyear/newyear-og", () => ({ newyearOgElement: async () => createElement("div") }));
vi.mock("@/server/newyear/motion", async (original) => ({
  ...(await original<typeof import("@/server/newyear/motion")>()),
  NEWYEAR_MOTION_FILE: "none-for-test.json",
}));

/** 받은 경로 값을 본문에 적는 쪽이다. 언어 판정은 실제 `pageContext` 가 한다. */
const fakePage = vi.hoisted(() => async (name: string) => {
  const { createElement: h } = await import("react");
  const { pageContext } = await import("@/i18n/server");
  type Props = { params: Promise<{ locale: string; token?: string; slug?: string }> };
  return {
    generateMetadata: () => ({
      title: name,
      robots: { index: false, follow: true },
      openGraph: { images: ["/from-page.png"] },
    }),
    default: async ({ params }: Props) => {
      await pageContext(params);
      const { token, slug } = await params;
      return h("main", null, [name, token ?? slug].filter(Boolean).join(":"));
    },
  };
});
vi.mock("@/app/[locale]/newyear/page", () => fakePage("input"));
vi.mock("@/app/[locale]/newyear/me/page", () => fakePage("me"));
vi.mock("@/app/[locale]/newyear/r/[token]/page", () => fakePage("shared"));
vi.mock("@/app/[locale]/newyear/ddi/[slug]/page", () => fakePage("ddi"));

vi.setConfig({ testTimeout: 60_000 });

afterEach(() => {
  shared.view = null;
  vi.unstubAllEnvs();
});

describe("fetchNewyearPageForTest", () => {
  it("신년 쪽 넷을 신년 틀 안에 그리고 robots 를 싣는다", async () => {
    const pages = [
      ["/newyear", "input"],
      ["/newyear/me", "me"],
      ["/newyear/r/811-goat", "shared:811-goat"],
      ["/newyear/ddi/rabbit", "ddi:rabbit"],
    ] as const;
    for (const [path, body] of pages) {
      const { status, html, headers } = await fetchNewyearPageForTest(path);
      expect(status, path).toBe(200);
      expect(headers.get("content-type")).toContain("text/html");
      expect(html).toContain("data-kr-theme");
      expect(html).toContain(`<main>${body}</main>`);
      expect(html).toContain('<meta name="robots" content="noindex, follow"');
    }
  });

  it("og:image 는 이미지 라우트가 옆에 있으면 그 주소가 쪽이 정한 주소를 이긴다", async () => {
    const images = (html: string) => [...html.matchAll(/<meta property="og:image" content="([^"]+)"/g)].map((m) => new URL(m[1] ?? "").pathname);
    expect(images((await fetchNewyearPageForTest("/newyear/r/811-goat")).html)).toEqual(["/newyear/r/811-goat/opengraph-image"]);
    expect(images((await fetchNewyearPageForTest("/newyear/ddi/rabbit")).html)).toEqual(["/from-page.png"]);
  });

  it("모르는 경로와 꺼진 언어는 404 이고 켜면 영어 쪽이 나온다", async () => {
    for (const path of ["/newyear/nope", "/newyear/r", "/nope", "/ko/newyear"]) {
      expect((await fetchNewyearPageForTest(path)).status, path).toBe(404);
    }
    vi.stubEnv("ENABLED_LOCALES", "ko");
    expect((await fetchNewyearPageForTest("/en/newyear")).status).toBe(404);
    vi.stubEnv("ENABLED_LOCALES", "ko,en");
    vi.stubEnv("GLOBAL_LAUNCH", "on");
    const en = await fetchNewyearPageForTest("/en/newyear");
    expect(en.status).toBe(200);
    expect(en.html).toContain('<html lang="en">');
  });

  it("첫 화면도 그린다", async () => {
    const { status, html } = await fetchNewyearPageForTest("/", { javascript: false, cookie: null });
    expect(status).toBe(200);
    expect(html).toContain("<title>");
  });
});

describe("newyearServerWritesForTest", () => {
  it("쓰지 않으면 0 이고 D1·파일 쓰기와 console 출력을 센다", async () => {
    expect(await newyearServerWritesForTest(async () => undefined)).toEqual({ storeWrites: 0, logLines: [] });
    const dir = await mkdtemp(join(tmpdir(), "newyear-writes-"));
    try {
      const seen = await newyearServerWritesForTest(async () => {
        fixtureDb().prepare("select 1");
        fixtureDb().prepare("insert into readings (id) values (?1)");
        await writeFile(join(dir, "a"), "a");
        writeFileSync(join(dir, "b"), "b");
        console.warn("해 %s", 1990);
      });
      expect(seen).toEqual({ storeWrites: 3, logLines: ["해 1990"] });
      const after = await newyearServerWritesForTest(async () => undefined);
      expect(after.storeWrites).toBe(0);
    } finally {
      await rm(dir, { recursive: true });
    }
  });

  it("콜백 쓰기도 세고 깊은 객체의 값도 로그에 남긴다", async () => {
    const dir = await mkdtemp(join(tmpdir(), "newyear-writes-"));
    try {
      const seen = await newyearServerWritesForTest(async () => {
        await new Promise((resolve) => writeFileCallback(join(dir, "c"), "c", resolve));
        console.error({ a: { b: { c: { d: { year: 1990 } } } } });
      });
      expect(seen.storeWrites).toBe(1);
      expect(seen.logLines.join()).toContain("1990");
    } finally {
      await rm(dir, { recursive: true });
    }
  });

  it("run 이 던져도 바꾼 함수를 되돌린다", async () => {
    const warn = console.warn;
    await expect(newyearServerWritesForTest(() => Promise.reject(new Error("끊김")))).rejects.toThrow("끊김");
    expect(console.warn).toBe(warn);
  });
});

describe("공유 이미지", () => {
  it("읽지 못하는 토큰이면 요소가 없고 404 다", async () => {
    expect(await newyearOgElementForTest("ko", "nope")).toBeNull();
    expect(await fetchNewyearOgImageForTest("ko", "nope")).toEqual({ status: 404, contentType: "", width: 0, height: 0 });
  });

  it("결과가 있으면 라우트가 넘긴 요소와 실제 PNG 크기를 낸다", async () => {
    shared.view = { ddi: { ipchun: { branch: 7, slug: "goat", name: "", hanja: "", stage: null } }, summary: "" };
    expect((await newyearOgElementForTest("ko", "goat"))?.type).toBe("div");
    expect(await fetchNewyearOgImageForTest("ko", "goat")).toEqual({
      status: 200,
      contentType: "image/png",
      width: 1200,
      height: 630,
    });
  });
});

describe("쪽 요소", () => {
  it("비동기 쪽 둘을 풀어서 준다", async () => {
    expect((await renderNewyearDdiPageForTest("ko", "rabbit")).element).toEqual(createElement("main", null, "ddi:rabbit"));
    expect((await renderNewyearSharedPageForTest("ko", "811-goat")).element).toEqual(createElement("main", null, "shared:811-goat"));
  });
});

describe("HTML 읽기", () => {
  it("그림 자리를 문서 순서대로 읽는다", () => {
    const html =
      '<span data-kit-slot="" style="width:168px;height:160px"><img data-kit-asset="zodiac-sheep" src="/a.webp" width="168" height="168" alt="양"></span>' +
      '<img src="/outside.webp" alt=""><span data-kit-slot=""><img src="/b.webp" alt=""></span>';
    expect(newyearKitSlotsForTest(html)).toEqual([
      { asset: "zodiac-sheep", src: "/a.webp", width: 168, height: 168, alt: "양", boxWidth: 168, boxHeight: 160 },
      { asset: "", src: "/b.webp", width: 0, height: 0, alt: "", boxWidth: 0, boxHeight: 0 },
    ]);
    expect(() => newyearKitSlotsForTest('<i data-kit-slot=""><img src="/c.webp"></i>')).toThrow("/c.webp");
  });

  it("자산 주소를 모으고 자산이 아닌 link 는 뺀다", () => {
    const html =
      '<link rel="canonical" href="/x"><link rel="preload" as="image" href="/p.webp" imagesrcset="/p1.webp 1x, /p2.webp 2x">' +
      '<picture><source srcset="/s.webp"><img src="/i.webp" srcset="/i1.webp 1x, /i2.webp 2x"></picture>' +
      '<script src="/a.js"></script><script type="module">import "/m1.js"; import x from "/m2.js"; import("/newyear/motion/gfx-06.json")</script>';
    const urls = newyearAssetUrlsForTest(html);
    expect(urls).toEqual([
      "/p.webp", "/p1.webp", "/p2.webp", "/s.webp", "/i.webp", "/i1.webp", "/i2.webp",
      "/a.js", "/m1.js", "/m2.js", "/newyear/motion/gfx-06.json",
    ]);
    expect(urls.filter((url) => NEWYEAR_MOTION_URL_PATTERN.test(url))).toEqual(["/newyear/motion/gfx-06.json"]);
  });

  it("로띠 자리의 상태와 크기를 읽는다", () => {
    const html =
      '<span data-lottie-slot="GFX-06" data-lottie-state="static" style="width: 240px; height: 160px" aria-hidden="true"><svg></svg></span>';
    expect(newyearLottieSlotsForTest(html)).toEqual([
      { state: "static", width: 240, height: 160, hasStaticSvg: true, ariaHidden: true },
    ]);
  });
});

describe("자산과 용량", () => {
  it("public 의 파일은 200, 없는 파일은 404 다", async () => {
    expect((await fetchNewyearAssetForTest("/_headers?v=1")).status).toBe(200);
    expect(await fetchNewyearAssetForTest("/newyear/nope.webp")).toEqual({ status: 404, contentType: "", bytes: new Uint8Array() });
  });

  it("설치된 재생기의 gzip 크기를 재고 움직임 파일이 없으면 통과할 수 없는 값을 낸다", async () => {
    const { playerGzipBytes, animationBytes, budget } = await newyearMotionBudgetForTest();
    expect(playerGzipBytes).toBeGreaterThan(10_000);
    expect(animationBytes <= budget.animationBytes).toBe(false);
  });
});
