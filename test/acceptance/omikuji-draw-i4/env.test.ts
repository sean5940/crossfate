// @vitest-environment node
/**
 * omikuji-draw-i4 인수 테스트(node 환경)가 기대는 시험 환경과 도우미가 이 저장소에서 서는지만 본다.
 * TC 단언은 넣지 않는다. TC 단언은 `task*.test.ts` 파일에 있다.
 * 보는 것 첫째: 이 디렉터리가 CIC-0002 명령에 잡히고 CIC-0001 제외 패턴에 걸린다.
 * 보는 것 둘째: `server-only`·`next/font/local`·`next/headers`·저장소 홀더 대역이 선다.
 * 보는 것 셋째: `sqliteD1()` 이 공유 기록 표를 갖고 시험 세계가 세 저장소로 서며 걷힌다.
 * 보는 것 넷째: 이 에픽이 더한 순수 도우미(Key 머리·이미지 머리 해석·끝맺음 판정·지시 값 해석)가 약속대로 움직인다.
 * 아직 채워지지 않은 구현의 반환값에 기대는 단언은 두지 않는다. 구현이 채워진 뒤에도 같은 시험이 통과해야 한다.
 */

import { readdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";

import { afterEach, describe, expect, it, vi } from "vitest";

import {
  COUNT_LINE_RE,
  DAY0,
  DAY1,
  GRADES,
  GRADE_NAMES,
  HYUNG,
  HYUNG_BEFORE,
  INK_ALT,
  INK_FILE,
  SHARE_ID_RE,
  T0,
  T1,
  T_EDGE_NEXT,
  T_EDGE_SAME,
  TOKEN_A,
  e2,
  i2,
  k4,
  o3,
  old01,
} from "./support/constants";
import { endWordOf, imageSize, inkExt, inkPathOf, isPng, outcomeOf, previewPathOf, tokensOf } from "./support/helpers";
import { drawStoreModule, holder, nextFontModule, resetHolder } from "./support/modules";
import { renderHtmlFromText } from "./support/pages";
import { DB_KINDS, WORLD_ROOT_PREFIX, disposeWorlds, makeWorld, seed, sid } from "./support/world";

// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("./support/modules")).nextFontModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/modules")).nextHeadersModule);
vi.mock("@/server/omikuji/draw-store", async (importOriginal) => (await import("./support/modules")).drawStoreModule(await importOriginal<object>()));

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

afterEach(() => {
  resetHolder();
  disposeWorlds();
});

/** vitest 의 제외 패턴(glob)을 정규식으로 바꾼다. 이 파일이 쓰는 `**` 와 `*` 만 다룬다. */
function globToRegExp(glob: string): RegExp {
  const body = glob
    .split("**")
    .map((part) => part.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, "[^/]*"))
    .join(".*");
  return new RegExp(`^${body}$`);
}

const CI_YML = readFileSync(new URL("../../../.github/workflows/ci.yml", import.meta.url), "utf8");

/** 파일 세계가 임시 폴더에 만든 폴더 수다. */
function worldRootCount(): number {
  return readdirSync(tmpdir()).filter((name) => name.startsWith(WORLD_ROOT_PREFIX)).length;
}

/** VP8X 머리를 가진 webp 바이트를 만든다. 가로세로는 1을 뺀 24비트 값으로 넣는다. */
function vp8xBytes(width: number, height: number, alpha: boolean): Uint8Array {
  const bytes = new Uint8Array(30);
  bytes.set([..."RIFF"].map((c) => c.charCodeAt(0)), 0);
  bytes.set([..."WEBP"].map((c) => c.charCodeAt(0)), 8);
  bytes.set([..."VP8X"].map((c) => c.charCodeAt(0)), 12);
  bytes[20] = alpha ? 0x10 : 0;
  const w = width - 1;
  const h = height - 1;
  bytes.set([w & 0xff, (w >> 8) & 0xff, (w >> 16) & 0xff], 24);
  bytes.set([h & 0xff, (h >> 8) & 0xff, (h >> 16) & 0xff], 27);
  return bytes;
}

/** IHDR 만 가진 png 바이트를 만든다. */
function pngBytes(width: number, height: number, colorType: number): Uint8Array {
  const bytes = new Uint8Array(33);
  bytes.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 0);
  bytes.set([0, 0, 0, 13], 8);
  bytes.set([..."IHDR"].map((c) => c.charCodeAt(0)), 12);
  bytes.set([(width >>> 24) & 0xff, (width >>> 16) & 0xff, (width >>> 8) & 0xff, width & 0xff], 16);
  bytes.set([(height >>> 24) & 0xff, (height >>> 16) & 0xff, (height >>> 8) & 0xff, height & 0xff], 20);
  bytes[24] = 8;
  bytes[25] = colorType;
  return bytes;
}

describe("env: 시험 루트와 CI 명령", () => {
  it("env: 이 디렉터리의 시험 파일은 CIC-0001 의 제외 패턴에 걸리고 일반 단위 시험 경로는 걸리지 않는다", () => {
    const excluded = /run: corepack pnpm test --exclude '([^']+)'/.exec(CI_YML)?.[1];
    expect(excluded, "ci.yml 의 CIC-0001 test 명령").toBe("**/acceptance/**");
    const pattern = globToRegExp(excluded ?? "");

    expect(pattern.test("test/acceptance/omikuji-draw-i4/env.test.ts")).toBe(true);
    expect(pattern.test("test/acceptance/omikuji-draw-i4/task1-result-server.test.ts")).toBe(true);
    expect(pattern.test("apps/web/server/omikuji/__tests__/omikuji-i4.test.ts")).toBe(false);
  });

  it("env: ci.yml 의 CIC-0002 명령이 test/acceptance 아래를 인수 시험 경로로 돌리고 리포트를 올린다", () => {
    expect(CI_YML).toContain("run: corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json");
    expect(CI_YML).toContain("name: ultra-acceptance-report");
  });
});

describe("env: 모듈 대체", () => {
  it("env: server-only 를 빈 모듈로 바꾸면 결과 보기 모듈과 문구 풀 모듈을 불러올 수 있다", async () => {
    const view = await import("@/server/omikuji/result-view");
    const verses = await import("@/server/omikuji/verses");

    expect(typeof view.loadResultView).toBe("function");
    expect(typeof view.inkArtSrc).toBe("function");
    expect(typeof verses.hyungClosingViolations).toBe("function");
  });

  it("env: next/font/local 은 어떤 글꼴 이름이든 붓글씨 대역 객체를 낸다", async () => {
    const local = (await import("@/node_modules/next/font/local/index.js")) as unknown as Record<string, (options: object) => unknown>;

    expect(local.default?.({ src: "./x.woff2" })).toEqual({ className: "brush", style: { fontFamily: "Brush" } });
    expect(nextFontModule.then).toBeUndefined();
  });

  it("env: next/headers 대체는 홀더에 토큰을 두면 omikuji_token 쿠키로 낸다", async () => {
    const { cookies } = await import("@/node_modules/next/headers.js");
    holder.token = TOKEN_A;

    expect((await cookies()).get("omikuji_token")?.value).toBe(TOKEN_A);
  });

  it("env: 홀더에 세계를 넣으면 getDrawStore 가 그 세계의 저장소를 낸다", async () => {
    const { getDrawStore } = await import("@/server/omikuji/draw-store");
    const world = makeWorld("memory");
    holder.world = world;

    expect(getDrawStore()).toBe(world.store);
    expect(drawStoreModule({ other: 1 })).toMatchObject({ other: 1 });
  });

  it("env: Next 의 찾을 수 없음 오류는 outcomeOf 가 not_found 로 나눈다", async () => {
    const { notFound } = await import("@/node_modules/next/navigation.js");

    expect((await outcomeOf(() => notFound())).kind).toBe("not_found");
  });
});

describe("env: sqliteD1 과 시험 세계", () => {
  it("env: sqliteD1() 은 공유 기록 표 omikuji_draw_shares 와 세 칸을 가진다", async () => {
    const { sqliteD1, tableColumns } = await import("@/lib/__tests__/sqliteD1");

    const columns = await tableColumns(sqliteD1());

    expect(columns.omikuji_draw_shares).toEqual(["draw_id", "share_id", "created_at"]);
  });

  it.each(["sqlite", "file", "memory"] as const)("env: %s 시험 세계는 createOmikujiTestWorld 로 서고 시드 한 건을 넣고 공유 ID 를 한 번 붙인다", async (db) => {
    const world = makeWorld(db);

    const record = await seed(world, { grade: "junghyung", verseNo: 2 });
    const shareId = await sid(world, record);

    expect([record.grade, record.verseNo]).toEqual(["junghyung", 2]);
    expect(await world.store.countDraws(TOKEN_A, DAY0)).toBe(1);
    expect(shareId).toMatch(SHARE_ID_RE);
    expect(await sid(world, record)).toBe(shareId);
    expect((await world.store.listShareRows()).map((row) => row.drawId)).toEqual([record.drawId]);
  });

  it("env: 시험 세계의 시계는 시작 시각을 내고 set 으로 옮긴 KST 자정 경계 시각을 낸다", () => {
    const world = makeWorld("memory", T0);

    expect(world.clock.now().toISOString()).toBe(T0);
    world.clock.set(new Date(T_EDGE_NEXT));

    expect(world.clock.now().toISOString()).toBe(T_EDGE_NEXT);
  });

  it("env: 파일 세계는 임시 폴더를 한 개 만들고 disposeWorlds 가 지우며 TMPDIR 을 원래대로 돌린다", async () => {
    const before = worldRootCount();
    const tmpdirBefore = process.env.TMPDIR;

    const world = makeWorld("file");
    await seed(world, { grade: "daeun" });

    expect(worldRootCount()).toBe(before + 1);
    expect(process.env.TMPDIR).toBe(tmpdirBefore);
    disposeWorlds();
    expect(worldRootCount()).toBe(before);
  });

  it("env: 저장소 구현 목록 DB_KINDS 는 sqlite 와 file 이다", () => {
    expect(DB_KINDS).toEqual(["sqlite", "file"]);
  });
});

describe("env: 상수와 순수 도우미", () => {
  it("env: k4 는 이 에픽 Key 머리를 붙이고 o3·i2·old01 은 앞 증분 머리를 붙인다", () => {
    expect(k4("02.redraw_past")).toBe("ux.omikuji_draw_i4.02.redraw_past");
    expect(o3("02.todo_line")).toBe("ux.omikuji_draw_i3.02.todo_line");
    expect(i2("03.reading_summary")).toBe("ux.omikuji_draw_i2.03.reading_summary");
    expect(old01("wish_hint")).toBe("ux.omikuji_draw.01.wish_hint");
    // epic-20261119 가 옮긴 뽑기 화면 요소는 새 레지스트리 머리를 붙인다.
    expect(old01("remaining")).toBe("ux.epic_20261119_i2.01.remaining");
    // k4 는 레지스트리 02·03 요소를 새 Key 로 바꾸고 e2 는 레지스트리 밖 요소에서 던진다.
    expect(k4("02.save_image")).toBe("ux.epic_20261119_i2.02.save_image");
    expect(k4("03.reading_summary")).toBe("ux.epic_20261119_i2.03.reading_summary");
    expect(e2("02.save_status")).toBe("ux.epic_20261119_i2.02.save_status");
    // 레지스트리 밖 요소는 앞 Key 가 그대로 남는다. 레지스트리의 02.redraw 와 이름이 겹쳐 보여도 갈린다.
    expect(k4("02.redraw_past")).toBe("ux.omikuji_draw_i4.02.redraw_past");
    expect(() => e2("02.redraw_past")).toThrow();
  });

  it("env: KST 자정 경계 두 시각은 UTC 날짜가 같고 KST 날짜는 하루 차이다", () => {
    const kst = (iso: string): string => new Date(new Date(iso).getTime() + 9 * 3_600_000).toISOString().slice(0, 10);

    expect([T_EDGE_SAME.slice(0, 10), T_EDGE_NEXT.slice(0, 10)]).toEqual([DAY0, DAY0]);
    expect([kst(T_EDGE_SAME), kst(T_EDGE_NEXT), kst(T0), kst(T1)]).toEqual([DAY0, DAY1, DAY0, DAY1]);
  });

  it("env: 횟수 숫자 줄 판정은 남은 횟수 글에 맞고 숫자 없는 뽑기 링크 글에는 맞지 않는다", () => {
    expect(COUNT_LINE_RE.test("다시 뽑기(오늘 2번 남음)")).toBe(true);
    expect(COUNT_LINE_RE.test("오늘 남은 뽑기 2번")).toBe(false);
    expect(COUNT_LINE_RE.test("오늘의 운세 뽑으러 가기")).toBe(false);
  });

  it("env: 단계 상수는 일곱 단계가 파일 이름과 수묵화 대체 글을 갖고 변경 전 흉 편수가 셋 모두 5 이상이다", () => {
    expect(Object.keys(INK_FILE).sort()).toEqual([...GRADES].sort());
    for (const grade of GRADES) expect(INK_ALT[grade].startsWith(`${GRADE_NAMES[grade]} 수묵화: `), grade).toBe(true);
    expect(Object.keys(HYUNG_BEFORE).sort()).toEqual([...HYUNG].sort());
    expect(Object.values(HYUNG_BEFORE).every((n) => n >= 5)).toBe(true);
  });

  it("env: inkExt 는 webp 나 png 이고 inkPathOf 와 previewPathOf 는 정적 자산 경로를 낸다", () => {
    expect([".webp", ".png"]).toContain(inkExt());
    expect(inkPathOf("daehyung")).toBe(`/omikuji/ink/daehyung${inkExt()}`);
    expect(previewPathOf("sohyung", 3)).toBe("/omikuji/og/v1/sohyung-3.png");
  });

  it("env: endWordOf 는 마지막 문장의 마지막 어절에서 끝 문장부호와 따옴표를 뗀다", () => {
    expect(endWordOf("오늘은 쉬어 가요. 구름은 내일이면 걷혀요.")).toBe("걷혀요");
    expect(endWordOf("이미 충분히 잘하고 있어요!")).toBe("있어요");
    expect(endWordOf("  「한 가지만 골라 보세요…」  ")).toBe("보세요");
    expect(endWordOf("첫 문장이에요. 구름은 곧 지나가요”.  ")).toBe("지나가요");
  });

  it("env: imageSize 는 webp VP8X 와 png IHDR 의 가로세로와 알파를 읽고 다른 형식은 null 이다", () => {
    expect(imageSize(vp8xBytes(1200, 600, true))).toEqual({ format: "webp", width: 1200, height: 600, alpha: true });
    expect(imageSize(vp8xBytes(1080, 1080, false))).toEqual({ format: "webp", width: 1080, height: 1080, alpha: false });
    expect(imageSize(pngBytes(800, 400, 6))).toEqual({ format: "png", width: 800, height: 400, alpha: true });
    expect(imageSize(pngBytes(800, 400, 2))?.alpha).toBe(false);
    expect(isPng(pngBytes(1, 1, 6))).toBe(true);
    expect(imageSize(new TextEncoder().encode("GIF89a........................"))).toBeNull();
  });

  it("env: tokensOf 는 지시 값을 쉼표로 나눠 공백을 떼고 소문자로 만든다", () => {
    expect([...tokensOf(" NoIndex ,nofollow")].sort()).toEqual(["noindex", "nofollow"].sort());
    expect(tokensOf(null).size).toBe(0);
  });

  it("env: renderHtmlFromText 는 문자열 HTML 을 data-ux-key 로 찾을 수 있게 읽는다", () => {
    const screen = renderHtmlFromText(`<p data-ux-key="${old01("remaining")}">  오늘 남은 뽑기 2번 </p>`);

    expect(screen.text(old01("remaining"))).toBe("오늘 남은 뽑기 2번");
  });
});
