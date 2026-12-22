import { describe, expect, it } from "vitest";

import {
  AUDIT_SCREENS,
  auditContrast,
  auditExitCode,
  CLOSED_SECTION_SELECTOR,
  expandFirstClosedSection,
  fillPathPlaceholders,
  main,
  summarizeContrast,
  type ModuleLoader,
} from "../contrast-audit";

const clean = { screen: "home", theme: "light", violations: 0, nodes: [] } as const;
const failing = { screen: "birth", theme: "light", violations: 2, nodes: ["a", "b"] } as const;

/** 화면을 열 때마다 주소를 모으고, 그 주소에 정해 둔 axe 위반을 돌려주는 가짜 playwright·axe 모듈이다. */
function fakeModules(
  violationsByUrl: Record<string, unknown[]>,
  statusByUrl: Record<string, number> = {},
  sectionToggles = 1,
  redirectByUrl: Record<string, string> = {},
): { loadModule: ModuleLoader; opened: string[]; measured: string[] } {
  const opened: string[] = [];
  const measured: string[] = [];
  class FakeAxeBuilder {
    page: { url(): string };
    constructor(options: { page: { url(): string } }) {
      this.page = options.page;
    }
    withRules() {
      return this;
    }
    async analyze() {
      measured.push(this.page.url());
      return { violations: violationsByUrl[this.page.url()] ?? [] };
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
                  url: () => current,
                  goto: async (url: string) => {
                    // 넘겨받기가 정해진 주소면 열린 주소가 그 목적지가 된다(실제 page.url() 처럼).
                    current = redirectByUrl[url] ?? url;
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
  return { loadModule, opened, measured };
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
    url: () => "http://localhost:3000/result/abc",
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
  it("자리표시를 채운 주소로 화면을 밝은 판과 어두운 판에서 한 번씩 연다", async () => {
    const { loadModule, opened } = fakeModules({});

    const rows = await auditContrast({
      baseUrl: "http://localhost:3000",
      screens: [{ id: "result", path: "/result/{p1ResultId}" }],
      ids: { p1ResultId: "abc" },
      loadModule,
    });

    expect(opened).toEqual(["http://localhost:3000/result/abc", "http://localhost:3000/result/abc"]);
    expect(rows.map((row) => row.theme)).toEqual(["light", "dark"]);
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

  it("결제 주소가 결과 화면으로 넘어가면 그 화면은 미달 1개 행이 되고 넘어간 화면은 재지 않는다", async () => {
    // 이미 산 결과의 결제 주소는 결과 화면으로 넘어간다. 넘어간 화면을 재면 결제 화면을 잰 것처럼 거짓 통과한다.
    const { loadModule, measured } = fakeModules({}, {}, 1, {
      "http://localhost:3000/result/paid/checkout": "http://localhost:3000/result/paid",
    });

    const rows = await auditContrast({
      baseUrl: "http://localhost:3000",
      screens: [{ id: "checkout-luck-deep", path: "/result/{p1ResultId}/checkout" }],
      themes: ["light"],
      ids: { p1ResultId: "paid" },
      loadModule,
    });

    expect(rows).toEqual([
      { screen: "checkout-luck-deep", theme: "light", violations: 1, nodes: ["다른 주소로 넘어갔다: /result/paid"] },
    ]);
    expect(measured).toEqual([]);
    expect(auditExitCode(rows)).toBe(1);
  });

  it("한글이 든 주소도 넘어가지 않았으면 그대로 잰다", async () => {
    const { loadModule, measured } = fakeModules({});

    const rows = await auditContrast({
      baseUrl: "http://localhost:3000",
      screens: [{ id: "type", path: "/type/구름을-딛는-매" }],
      themes: ["light"],
      loadModule,
    });

    expect(rows).toEqual([{ screen: "type", theme: "light", violations: 0, nodes: [] }]);
    expect(measured).toHaveLength(1);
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
