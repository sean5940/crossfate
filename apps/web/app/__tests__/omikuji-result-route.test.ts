// @vitest-environment node
/**
 * 뽑기 결과 라우트(`/santong/result/<날짜>/<회차>`)가 쿠키 토큰과 저장소 기록으로 결과 화면과 찾을 수 없음 화면 중 무엇을 내는지 본다.
 * 기본 export 는 deps 를 받지 않으므로 요청 쿠키(`next/headers`)와 `getDrawStore` 를 이 파일의 시험 세계를 읽는 대역으로 바꾼다.
 * 붓글씨 글꼴은 Next 빌드 때만 풀리므로 이름만 돌려주는 대역으로 바꾼다.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import type { JSX } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { OMIKUJI_SLIP_RESULT_COPY_KO, formatPastSlipLine } from "@/components/omikuji/copy";
import { OmikujiResult } from "@/components/omikuji/OmikujiResult";
import { OmikujiResultNotFound } from "@/components/omikuji/OmikujiResultNotFound";
import { ScreenFrame } from "@/components/ui/ScreenFrame";
import type { SlipOutcomeV2 } from "@/server/omikuji/draw";
import { omikujiShareUrl } from "@/server/omikuji/paths";
import type { OmikujiSlipResultView } from "@/server/omikuji/result-view";
import { createOmikujiTestWorld, omikujiPageDeps, seedOmikujiDraw, type OmikujiTestWorld } from "@/test-support/omikuji";

import OmikujiResultPage, { generateMetadata, resolveOmikujiResultPage } from "../[locale]/santong/result/[day]/[n]/page";

const held = vi.hoisted(() => ({ world: null as OmikujiTestWorld | null, token: null as string | null }));

vi.mock("server-only", () => ({}));
vi.mock("next/font/local", () => ({ default: () => ({ className: "brush" }) }));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (name === "omikuji_token" && held.token !== null ? { name, value: held.token } : undefined),
  }),
}));
vi.mock("@/server/omikuji/draw-store", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  getDrawStore: () => {
    if (held.world === null) throw new Error("시험 세계를 먼저 넣는다");
    return held.world.store;
  },
}));

const ORIGIN = "https://crossfate.example";
const TOKEN_A = "a".repeat(32);
const TOKEN_B = "b".repeat(32);
const DAY = "2026-12-01";

afterEach(() => {
  held.world = null;
  held.token = null;
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

/** 토큰 A 로 그 날짜 1회차(대운)를 넣은 세계다. */
async function seededWorld(): Promise<OmikujiTestWorld> {
  const world = createOmikujiTestWorld({ db: "memory" });
  await seedOmikujiDraw(world, { token: TOKEN_A, kstDay: DAY, drawIndex: 1, grade: "daeun" });
  return world;
}

function deps(world: OmikujiTestWorld, token: string | null) {
  return omikujiPageDeps(world, { token, siteOrigin: ORIGIN });
}

/** 결과 라우트가 두른 공통 틀이 하나인지 보고 그 안의 화면 요소를 꺼낸다. */
function screenOf(element: JSX.Element): JSX.Element {
  expect(element.type).toBe(ScreenFrame);
  return (element.props as { children: JSX.Element }).children;
}

/** 기본 export 를 불러 던진 오류의 digest 를 낸다. 던지지 않으면 null 이다. */
async function digestOfDefault(params: { locale: string; day: string; n: string }): Promise<string | null> {
  try {
    await OmikujiResultPage({ params: Promise.resolve(params) });
    return null;
  } catch (error) {
    return String((error as { digest?: unknown }).digest);
  }
}

describe("결과 라우트 판정", () => {
  it("자기 토큰으로 기록이 있는 날짜·회차를 열면 결과 화면을 공유 주소·본편 길·다시 뽑기 주소와 함께 낸다", async () => {
    const world = await seededWorld();

    const out = await resolveOmikujiResultPage({ day: DAY, n: "1" }, deps(world, TOKEN_A));

    expect(out.kind).toBe("found");
    const screen = screenOf(out.element);
    expect(screen.type).toBe(OmikujiResult);
    const shares = await world.store.listShareRows();
    expect(shares).toHaveLength(1);
    const props = screen.props as { shareUrl: string; sajuHref: string; redrawHref: string };
    expect(props.shareUrl).toBe(omikujiShareUrl(ORIGIN, shares[0]!.shareId));
    expect(props.sajuHref).toBe("/birth");
    expect(props.redrawHref).toBe("/santong");
  });

  it.each([
    ["토큰이 없으면", null, { day: DAY, n: "1" }],
    ["다른 브라우저의 토큰이면", TOKEN_B, { day: DAY, n: "1" }],
    ["기록 없는 회차면", TOKEN_A, { day: DAY, n: "2" }],
    ["꼴만 맞고 없는 날짜면", TOKEN_A, { day: "2026-13-40", n: "1" }],
  ])("%s 찾을 수 없음 화면을 낸다", async (_label, token, params) => {
    const world = await seededWorld();

    const out = await resolveOmikujiResultPage(params, deps(world, token));

    expect(out.kind).toBe("not_found");
    expect(screenOf(out.element).type).toBe(OmikujiResultNotFound);
  });

  it("회차나 날짜 꼴이 틀리면 저장소를 열지 않고 찾을 수 없음 화면을 낸다", async () => {
    const world = await seededWorld();
    const findDraw = vi.spyOn(world.store, "findDraw");

    const wrongIndex = await resolveOmikujiResultPage({ day: DAY, n: "4" }, deps(world, TOKEN_A));
    const wrongDay = await resolveOmikujiResultPage({ day: "abc", n: "1" }, deps(world, TOKEN_A));

    expect([wrongIndex.kind, wrongDay.kind]).toEqual(["not_found", "not_found"]);
    expect(findDraw).toHaveBeenCalledTimes(0);
    await resolveOmikujiResultPage({ day: DAY, n: "1" }, deps(world, TOKEN_A));
    expect(findDraw).toHaveBeenCalledTimes(1);
  });

  it("찾을 수 없는 경우를 모두 거쳐도 공유 행이 늘지 않고 찾은 결과를 열 때만 하나 생긴다", async () => {
    const world = await seededWorld();

    for (const [token, params] of [
      [null, { day: DAY, n: "1" }],
      [TOKEN_B, { day: DAY, n: "1" }],
      [TOKEN_A, { day: DAY, n: "3" }],
      [TOKEN_A, { day: DAY, n: "4" }],
    ] as const) {
      await resolveOmikujiResultPage(params, deps(world, token));
    }

    expect(await world.store.listShareRows()).toHaveLength(0);
    await resolveOmikujiResultPage({ day: DAY, n: "1" }, deps(world, TOKEN_A));
    expect(await world.store.listShareRows()).toHaveLength(1);
  });
});

const SLIP_V2: SlipOutcomeV2 = {
  grade: "hankichi",
  stickNo: 17,
  poemNo: 2,
  artNo: 1,
  itemLines: [1, 2, 3, 1, 2, 3, 1, 2],
  copyEdition: 2,
  extraItemLines: [3, 1],
};

/** 토큰 A 로 그 날짜 1회차 쪽지를 넣은 세계다. */
async function slipWorld(outcome: SlipOutcomeV2 = SLIP_V2): Promise<OmikujiTestWorld> {
  const world = createOmikujiTestWorld({ db: "memory" });
  await world.store.issueSlip({ drawToken: TOKEN_A, requestKey: "slip-1", kstDay: DAY, issuedAt: `${DAY}T01:00:00.000Z`, outcome });
  return world;
}

describe("쪽지 2판 결과", () => {
  it("2판 쪽지를 열면 산가지 번호 줄과 열 항목을 표지·이름·풀이와 함께 차례로 그린다", async () => {
    const out = await resolveOmikujiResultPage({ day: DAY, n: "1" }, deps(await slipWorld(), TOKEN_A));
    expect(out.kind).toBe("found");
    const { view } = screenOf(out.element).props as { view: OmikujiSlipResultView };

    const html = renderToStaticMarkup(out.element);

    expect(html).toMatch(/data-ux-key="ux\.epic_20261220\.02\.stick_line"[^>]*>산가지 17번</);
    const rows = [...html.matchAll(/data-ux-key="([^"]*\.item_[a-z]+)"[^>]*><dt[^>]*>([^<]*)<\/dt><dd[^>]*>([^<]*)<\/dd>/g)];
    expect(rows.map(([, key, label, line]) => ({ key, label, line }))).toEqual(
      view.items.map(({ uxKey, label, line }) => ({ key: uxKey, label, line })),
    );
    expect(rows.map((row) => row[2])).toEqual(["소망", "재물", "인연", "귀인", "학업", "출행", "이사", "실물", "구설", "건강"]);  });

  it("지난 날 쪽지는 회차 대신 그 날짜로 적은 줄을 그린다", async () => {
    const world = await slipWorld();
    world.clock.set(new Date("2026-12-05T01:00:00.000Z"));

    const out = await resolveOmikujiResultPage({ day: DAY, n: "1" }, deps(world, TOKEN_A));

    expect(renderToStaticMarkup(out.element)).toContain(formatPastSlipLine(DAY));
  });
});

describe("결과를 열지 못한 때", () => {
  it("쪽지의 문구 번호가 풀 밖이면 404 없이 오류 상태를 그리고 로그에 토큰을 남기지 않는다", async () => {
    const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    held.world = await slipWorld({ ...SLIP_V2, extraItemLines: [99, 1] });
    held.token = TOKEN_A;

    const element = await OmikujiResultPage({ params: Promise.resolve({ locale: "ko", day: DAY, n: "1" }) });

    expect(screenOf(element).type).toBe(OmikujiResultNotFound);
    expect(logged).toHaveBeenCalledTimes(1);
    expect(logged.mock.calls[0]?.map(String).join(" ")).toContain("SlipContentError");
    expect(logged.mock.calls[0]?.map(String).join(" ")).not.toContain(TOKEN_A);
  });

  it.each(["findSlipByDay", "findDraw"] as const)("저장소의 %s 가 던지면 오류 상태를 내고 오류 글에 든 토큰은 로그에 싣지 않는다", async (method) => {
    const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const world = await seededWorld();
    vi.spyOn(world.store, method).mockRejectedValue(new Error(`D1 실패 ${TOKEN_A}`));

    const out = await resolveOmikujiResultPage({ day: DAY, n: "1" }, deps(world, TOKEN_A));

    expect(out.kind).toBe("error");
    expect(screenOf(out.element).type).toBe(OmikujiResultNotFound);
    expect(logged).toHaveBeenCalledTimes(1);
    const line = logged.mock.calls[0]?.map(String).join(" ");
    expect(line).toContain("D1 실패");
    expect(line).not.toContain(TOKEN_A);
  });
});

describe("결과 라우트 기본 export", () => {
  it("요청 쿠키에 남의 토큰이 있으면 리디렉트 없이 404 로 끝난다", async () => {
    held.world = await seededWorld();
    held.token = TOKEN_B;

    expect(await digestOfDefault({ locale: "ko", day: DAY, n: "1" })).toBe("NEXT_HTTP_ERROR_FALLBACK;404");
  });

  it("요청 쿠키에 자기 토큰이 있으면 결과 화면 요소를 돌려준다", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", ORIGIN);
    held.world = await seededWorld();
    held.token = TOKEN_A;

    const element = await OmikujiResultPage({ params: Promise.resolve({ locale: "ko", day: DAY, n: "1" }) });

    // 공통 틀(ScreenFrame)이 결과 화면을 감싼다(ADR-0078 6절).
    expect(screenOf(element).type).toBe(OmikujiResult);
  });

  it("산통 화면이 없는 언어로 열면 저장소를 열지 않고 404 로 끝난다", async () => {
    const world = await seededWorld();
    held.world = world;
    held.token = TOKEN_A;
    const findDraw = vi.spyOn(world.store, "findDraw");

    expect(await digestOfDefault({ locale: "ja", day: DAY, n: "1" })).toBe("NEXT_HTTP_ERROR_FALLBACK;404");
    expect(findDraw).toHaveBeenCalledTimes(0);
  });
});

describe("결과 라우트 메타데이터와 소스", () => {
  it("쿠키와 시험 세계 없이 메타데이터를 만들면 색인 금지 값이 나온다", async () => {
    const metadata = await generateMetadata({ params: Promise.resolve({ locale: "ko", day: DAY, n: "1" }) });

    expect(metadata.robots).toEqual({ index: false, follow: false });
    expect(metadata.title).toBe(OMIKUJI_SLIP_RESULT_COPY_KO.documentTitle);
  });

  it("라우트 소스에 리디렉트 호출과 옛 진입점 이름이 없다", () => {
    const source = readFileSync(fileURLToPath(new URL("../[locale]/santong/result/[day]/[n]/page.tsx", import.meta.url)), "utf8");

    expect(source).not.toMatch(/redirect\(|renderOmikujiResultPage/);
  });
});
