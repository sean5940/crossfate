import { describe, expect, it } from "vitest";

import {
  AUDIT_SCREENS,
  auditContrast,
  auditExitCode,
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
): { loadModule: ModuleLoader; opened: string[]; measured: string[] } {
  const opened: string[] = [];
  const measured: string[] = [];
  class FakeAxeBuilder {
    page: { url: string };
    constructor(options: { page: { url: string } }) {
      this.page = options.page;
    }
    withRules() {
      return this;
    }
    async analyze() {
      measured.push(this.page.url);
      return { violations: violationsByUrl[this.page.url] ?? [] };
    }
  }
  const loadModule: ModuleLoader = async (name) => {
    if (name === "playwright") {
      return {
        chromium: {
          launch: async () => ({
            newContext: async () => ({
              newPage: async () => {
                const page = {
                  url: "",
                  goto: async (url: string) => {
                    page.url = url;
                    opened.push(url);
                    const status = statusByUrl[url] ?? 200;
                    return { ok: () => status >= 200 && status < 300, status: () => status };
                  },
                  locator: () => ({ count: async () => 0, first: () => ({ click: async () => undefined }) }),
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
