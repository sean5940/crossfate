import { describe, expect, it } from "vitest";

import {
  AUDIT_SCREENS,
  auditContrast,
  auditExitCode,
  classifySpot,
  CLOSED_SECTION_SELECTOR,
  countSpotHitsInPage,
  expandFirstClosedSection,
  fillPathPlaceholders,
  main,
  PREVIEW_CARD_SPOT,
  redirectedPath,
  RESULT_SHARE_SPOT,
  summarizeContrast,
  type ModuleLoader,
  type SpotHits,
} from "../contrast-audit";

const clean = { screen: "home", theme: "light", violations: 0, nodes: [] } as const;
const failing = { screen: "birth", theme: "light", violations: 2, nodes: ["a", "b"] } as const;

/** 화면을 열 때마다 주소를 모으고, 그 주소에 정해 둔 axe 위반을 돌려주는 가짜 playwright·axe 모듈이다. */
function fakeModules(
  violationsByUrl: Record<string, unknown[]>,
  statusByUrl: Record<string, number> = {},
  sectionToggles = 1,
  spotPage: { passesByUrl?: Record<string, unknown[]>; hits?: SpotHits; redirectByUrl?: Record<string, string> } = {},
): { loadModule: ModuleLoader; opened: string[]; measured: string[]; evaluated: unknown[]; evaluatedFns: unknown[] } {
  const opened: string[] = [];
  const measured: string[] = [];
  const evaluated: unknown[] = [];
  const evaluatedFns: unknown[] = [];
  class FakeAxeBuilder {
    page: { url(): string };
    constructor(options: { page: { url(): string } }) {
      this.page = options.page;
    }
    withRules() {
      return this;
    }
    async analyze() {
      const url = this.page.url();
      measured.push(url);
      return { violations: violationsByUrl[url] ?? [], passes: spotPage.passesByUrl?.[url] ?? [], incomplete: [] };
    }
  }
  const loadModule: ModuleLoader = async (name) => {
    if (name === "playwright") {
      return {
        chromium: {
          launch: async () => ({
            newContext: async () => ({
              newPage: async () => {
                let current = "";
                const page = {
                  // 서버가 다른 주소로 다시 보내는 화면이면 옮겨 간 주소를 돌려준다.
                  url: () => current,
                  goto: async (url: string) => {
                    current = spotPage.redirectByUrl?.[url] ?? url;
                    opened.push(url);
                    const status = statusByUrl[url] ?? 200;
                    return { ok: () => status >= 200 && status < 300, status: () => status };
                  },
                  // 결과 화면처럼 aria-expanded 제목 버튼이 sectionToggles 개 있고 누르면 본문이 보이는 화면이다.
                  locator: (selector: string) => ({
                    count: async () => (selector === CLOSED_SECTION_SELECTOR ? sectionToggles : 0),
                    first: () => ({
                      click: async () => undefined,
                      getAttribute: async (name: string) => (name === "aria-controls" ? "r1-body" : null),
                      isVisible: async () => true,
                    }),
                  }),
                  waitForSelector: async () => undefined,
                  // 브라우저 안 함수는 돌리지 않고 넘긴 인자만 모은 뒤 정해 둔 자리 수를 돌려준다.
                  evaluate: async (fn: unknown, arg: unknown) => {
                    evaluated.push(arg);
                    evaluatedFns.push(fn);
                    return spotPage.hits ?? { found: 0, passes: 0, violations: 0, incomplete: 0 };
                  },
                };
                return page;
              },
              close: async () => undefined,
            }),
            close: async () => undefined,
          }),
        },
      };
    }
    return { AxeBuilder: FakeAxeBuilder };
  };
  return { loadModule, opened, measured, evaluated, evaluatedFns };
}

/**
 * 펼침만 보는 가짜 페이지다. 누른 선택자와 기다린 선택자를 모은다.
 * `clicks` 는 누를 때마다 일어나는 일이다. open 은 바로 펼침, late 는 기다림이 끝난 뒤에야 펼침, none 은 버려진 클릭이다.
 * 펼치면 그 버튼은 닫힌 버튼 선택자에서 빠진다(실제 locator 처럼).
 */
function fakeSectionPage(options: { toggleCount: number; controls: string | null; clicks: readonly ("open" | "late" | "none")[] }) {
  const clicked: string[] = [];
  const waited: string[] = [];
  const state = { open: false, late: false };
  const page = {
    clicked,
    waited,
    goto: async () => null,
    locator: (selector: string) => ({
      count: async () => (selector === CLOSED_SECTION_SELECTOR ? options.toggleCount - (state.open ? 1 : 0) : 0),
      first: () => ({
        click: async () => {
          const effect = options.clicks[clicked.length] ?? "none";
          clicked.push(selector);
          if (effect === "open") state.open = !state.open;
          if (effect === "late") state.late = true;
        },
        getAttribute: async (name: string) => (name === "aria-controls" ? options.controls : null),
        isVisible: async () => state.open,
      }),
    }),
    waitForSelector: async (selector: string) => {
      waited.push(selector);
      if (state.open) return;
      if (state.late) state.open = true;
      throw new Error("timeout");
    },
  };
  return page;
}

describe("대비 점검 종료 코드", () => {
  it("모든 측정의 미달이 0개면 종료 코드 0이다", () => {
    expect(auditExitCode([clean, { ...clean, screen: "result" }])).toBe(0);
  });

  it("미달이 있는 측정이 하나라도 있으면 종료 코드 1이다", () => {
    expect(auditExitCode([clean, failing])).toBe(1);
  });

  it("잰 행이 하나도 없으면 종료 코드 1이다", () => {
    expect(auditExitCode([])).toBe(1);
  });
});

describe("짚은 자리 판정", () => {
  it.each([
    [{ found: 0, passes: 0, violations: 0, incomplete: 0 }, "요소 없음"],
    [{ found: 1, passes: 0, violations: 0, incomplete: 3 }, "재지 못함"],
    [{ found: 1, passes: 2, violations: 0, incomplete: 1 }, "통과"],
    [{ found: 1, passes: 2, violations: 1, incomplete: 0 }, "미달"],
  ] as const)("%o 이면 %s 다", (hits, status) => {
    expect(classifySpot(hits)).toBe(status);
  });
});

describe("대비 미달 요소 세기", () => {
  it("다른 규칙의 위반은 세지 않고 color-contrast 요소만 센다", () => {
    const summary = summarizeContrast([
      { id: "color-contrast", nodes: [{ target: [".price"] }, { target: ["#cta", "span"] }] },
      { id: "image-alt", nodes: [{ target: ["img"] }] },
    ]);

    expect(summary).toEqual({ violations: 2, nodes: [".price", "#cta span"] });
  });
});

describe("화면 주소 자리표시", () => {
  it("자리표시를 시드 값으로 채운다", () => {
    expect(fillPathPlaceholders("/match/{matchId}/checkout", { matchId: "m1" })).toBe("/match/m1/checkout");
  });

  it("값이 없는 자리표시가 있으면 던진다", () => {
    expect(() => fillPathPlaceholders("/invite/{inviteId}", { matchId: "m1" })).toThrow("inviteId");
  });

  it("점검 화면 목록은 홈·생년월일·결과·결제 둘·초대·잠긴 궁합·유형·그룹·영수증 열 곳을 덮는다", () => {
    expect(AUDIT_SCREENS.map((screen) => screen.id)).toEqual([
      "home",
      "birth",
      "result",
      "checkout-luck-deep",
      "checkout-match-deep",
      "invite",
      "match-locked",
      "type",
      "group",
      "receipt",
    ]);
  });
});

describe("대비 점검 실행", () => {
  it("자리표시를 채운 주소로 화면을 연다", async () => {
    const { loadModule, opened } = fakeModules({});

    await auditContrast({
      baseUrl: "http://localhost:3000",
      screens: [{ id: "result", path: "/result/{p1ResultId}" }],
      ids: { p1ResultId: "abc" },
      loadModule,
    });

    expect(opened).toEqual(["http://localhost:3000/result/abc"]);
  });

  it("값이 없는 자리표시가 있으면 어떤 화면도 열기 전에 던진다", async () => {
    const { loadModule, opened } = fakeModules({});

    await expect(
      auditContrast({ baseUrl: "http://localhost:3000", screens: [{ id: "result", path: "/result/{p1ResultId}" }], ids: {}, loadModule }),
    ).rejects.toThrow("p1ResultId");
    expect(opened).toEqual([]);
  });

  it("미달 요소가 있는 화면은 그 화면과 테마의 미달 수로 담긴다", async () => {
    const { loadModule } = fakeModules({
      "http://localhost:3000/birth": [{ id: "color-contrast", nodes: [{ target: [".hint"] }] }],
    });

    const rows = await auditContrast({
      baseUrl: "http://localhost:3000",
      screens: [{ id: "birth", path: "/birth" }],
      themes: ["light"],
      loadModule,
    });

    expect(rows).toEqual([{ screen: "birth", theme: "light", violations: 1, nodes: [".hint"] }]);
  });

  it("404 응답이면 그 화면은 미달 1개 행이 되고 대비는 재지 않으며 종료 코드 1이다", async () => {
    const { loadModule, measured } = fakeModules({}, { "http://localhost:3000/result/missing": 404 });

    const rows = await auditContrast({
      baseUrl: "http://localhost:3000",
      screens: [{ id: "result", path: "/result/{p1ResultId}", expandFirstSection: true }],
      themes: ["light"],
      ids: { p1ResultId: "missing" },
      loadModule,
    });

    expect(rows).toEqual([{ screen: "result", theme: "light", violations: 1, nodes: ["HTTP 404"] }]);
    expect(measured).toEqual([]);
    expect(auditExitCode(rows)).toBe(1);
  });

  it("결과 화면은 aria-expanded 제목 버튼을 aria-controls 로 붙잡아 누르고 그 본문이 보일 때까지 기다린다", async () => {
    const page = fakeSectionPage({ toggleCount: 3, controls: "r1-body", clicks: ["open"] });

    expect(await expandFirstClosedSection(page)).toBeNull();
    expect(page.clicked).toEqual(['button[aria-controls="r1-body"]']);
    expect(page.waited).toEqual(['[id="r1-body"]']);
  });

  it("펼칠 구획이 없으면 그 까닭을 돌려준다", async () => {
    const page = fakeSectionPage({ toggleCount: 0, controls: null, clicks: [] });

    expect(await expandFirstClosedSection(page)).toBe("펼칠 접힌 구획을 찾지 못했다");
    expect(page.clicked).toEqual([]);
  });

  it("첫 클릭이 버려지면 같은 버튼을 한 번 더 눌러 펼친다", async () => {
    const page = fakeSectionPage({ toggleCount: 2, controls: "r1-body", clicks: ["none", "open"] });

    expect(await expandFirstClosedSection(page)).toBeNull();
    expect(page.clicked).toEqual(['button[aria-controls="r1-body"]', 'button[aria-controls="r1-body"]']);
  });

  it("눌러도 본문이 보이지 않으면 한 번 더 누른 뒤 재지 못한 까닭을 돌려준다", async () => {
    const page = fakeSectionPage({ toggleCount: 1, controls: "r1-body", clicks: ["none", "none"] });

    expect(await expandFirstClosedSection(page)).toBe("접힌 구획 버튼을 눌렀지만 펼친 본문이 보이지 않는다");
    expect(page.clicked).toHaveLength(2);
  });

  it("앞선 클릭이 늦게 먹어 본문이 이미 보이면 다시 누르지 않고 펼친 것으로 본다", async () => {
    const page = fakeSectionPage({ toggleCount: 2, controls: "r1-body", clicks: ["late"] });

    expect(await expandFirstClosedSection(page)).toBeNull();
    expect(page.clicked).toHaveLength(1);
  });

  it("펼치지 못한 결과 화면은 +펼침 행을 미달 1개로 담고 그 판은 재지 않는다", async () => {
    const { loadModule, measured } = fakeModules({}, {}, 0);

    const rows = await auditContrast({
      baseUrl: "http://localhost:3000",
      screens: [{ id: "result", path: "/result/{p1ResultId}", expandFirstSection: true }],
      themes: ["light"],
      ids: { p1ResultId: "abc" },
      loadModule,
    });

    expect(rows).toEqual([
      { screen: "result", theme: "light", violations: 0, nodes: [] },
      { screen: "result+펼침", theme: "light", violations: 1, nodes: ["펼칠 접힌 구획을 찾지 못했다"] },
    ]);
    expect(measured).toHaveLength(1);
    expect(auditExitCode(rows)).toBe(1);
  });

  it("펼친 판 측정 행은 화면 이름에 +펼침을 붙인다", async () => {
    const { loadModule, measured } = fakeModules({});

    const rows = await auditContrast({
      baseUrl: "http://localhost:3000",
      screens: [{ id: "result", path: "/result/{p1ResultId}", expandFirstSection: true }],
      themes: ["light"],
      ids: { p1ResultId: "abc" },
      loadModule,
    });

    expect(rows.map((row) => [row.screen, row.violations])).toEqual([
      ["result", 0],
      ["result+펼침", 0],
    ]);
    expect(measured).toHaveLength(2);
  });

  it("짚은 자리가 있는 화면은 통과 노드 선택자를 넘겨 그 자리 수를 행에 담는다", async () => {
    const { loadModule, evaluated, evaluatedFns } = fakeModules({}, {}, 1, {
      passesByUrl: { "http://localhost:3000/result/abc/checkout": [{ id: "color-contrast", nodes: [{ target: [".card h2"] }] }] },
      hits: { found: 1, passes: 1, violations: 0, incomplete: 0 },
    });

    const rows = await auditContrast({
      baseUrl: "http://localhost:3000",
      screens: [{ id: "checkout-luck-deep", path: "/result/{p1ResultId}/checkout", watch: [PREVIEW_CARD_SPOT] }],
      themes: ["light"],
      ids: { p1ResultId: "abc" },
      loadModule,
    });

    expect(evaluated).toEqual([
      { selector: PREVIEW_CARD_SPOT.selector, text: null, groups: { passes: [".card h2"], violations: [], incomplete: [] } },
    ]);
    expect(evaluatedFns).toEqual([countSpotHitsInPage]);
    expect(rows[0]?.spots).toEqual([{ spot: "preview-card", found: 1, passes: 1, violations: 0, incomplete: 0, status: "통과" }]);
    expect(auditExitCode(rows)).toBe(0);
  });

  it("짚은 자리가 통과·미달 어느 노드로도 안 나오면 미달 0개여도 종료 코드 1이고 그 까닭을 출력한다", async () => {
    const { loadModule } = fakeModules({}, {}, 1, { hits: { found: 1, passes: 0, violations: 0, incomplete: 2 } });

    const seed = JSON.stringify({ p1ResultId: "r1", p2ResultId: "r2", matchId: "m1", inviteId: "i1", groupId: "g1", ownerCookie: "own_r1=x" });

    const result = await main(["--seed", "seed.json"], { loadModule, readFile: () => seed });

    expect(result.exitCode).toBe(1);
    expect(result.stdout).toContain(
      "  측정 자리 result-share-button: 재지 못함 (요소 1개, 통과 노드 0개, 미달 노드 0개, 판정 보류 노드 2개)",
    );
    expect(result.stderr.join("\n")).toContain("짚은 자리 3개 가운데 재지 못한 자리 3개");
  });

  it("결제 화면이 결과 화면으로 다시 보내지면 그 행은 미달 1개로 남고 대비는 재지 않는다", async () => {
    const { loadModule, measured } = fakeModules({}, {}, 1, {
      redirectByUrl: { "http://localhost:3000/result/r1/checkout": "http://localhost:3000/result/r1" },
    });

    const rows = await auditContrast({
      baseUrl: "http://localhost:3000",
      screens: [{ id: "checkout-luck-deep", path: "/result/{p1ResultId}/checkout", watch: [PREVIEW_CARD_SPOT] }],
      themes: ["light"],
      ids: { p1ResultId: "r1" },
      loadModule,
    });

    expect(rows).toEqual([{ screen: "checkout-luck-deep", theme: "light", violations: 1, nodes: ["다른 화면으로 옮겨 갔다: /result/r1"] }]);
    expect(measured).toEqual([]);
  });

  it("쿼리만 다르고 경로가 같으면 옮겨 간 것으로 보지 않는다", () => {
    expect(redirectedPath("http://localhost:3000/result/r2/checkout", "http://localhost:3000/result/r2/checkout?from=x")).toBeNull();
  });

  it("luck-deep 결제 화면은 시드가 사 둔 P1 이 아니라 사지 않은 P2 결과로 연다", () => {
    expect(AUDIT_SCREENS.find((screen) => screen.id === "checkout-luck-deep")?.path).toBe("/result/{p2ResultId}/checkout");
  });

  it("결과 화면은 공유 버튼을, 결제 두 화면은 미리보기 카드를 짚는다", () => {
    const watched = Object.fromEntries(AUDIT_SCREENS.filter((screen) => screen.watch).map((screen) => [screen.id, screen.watch]));

    expect(watched).toEqual({
      result: [RESULT_SHARE_SPOT],
      "checkout-luck-deep": [PREVIEW_CARD_SPOT],
      "checkout-match-deep": [PREVIEW_CARD_SPOT],
    });
  });

  it("axe 패키지가 없으면 설치 명령을 안내하고 종료 코드 2로 끝낸다", async () => {
    const loadModule: ModuleLoader = async (name) => {
      if (name === "playwright") return { chromium: { launch: async () => ({}) } };
      throw new Error("Cannot find package '@axe-core/playwright'");
    };

    const result = await main([], { loadModule });

    expect(result.exitCode).toBe(2);
    expect(result.stderr.join("\n")).toContain("corepack pnpm add -D -w @axe-core/playwright");
  });
});
