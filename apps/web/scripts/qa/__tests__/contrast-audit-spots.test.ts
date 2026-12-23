// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";

import {
  AUDIT_SCREENS,
  AUDIT_WATCH,
  auditContrast,
  auditExitCode,
  classifySpot,
  countSpotHitsInPage,
  main,
  PREVIEW_CARD_SPOT,
  RESULT_SHARE_SPOT,
  WATCHED_AUDIT_SCREENS,
  type ModuleLoader,
  type SpotHits,
} from "../contrast-audit";

const empty = { passes: [], violations: [], incomplete: [] };

/**
 * 짚은 자리 측정만 보는 가짜 playwright·axe 모듈이다.
 * axe 는 주소마다 정해 둔 통과 노드를 돌려주고, 브라우저 안 함수는 돌리지 않고 넘긴 인자만 모은 뒤 정해 둔 자리 수를 돌려준다.
 */
function fakeSpotModules(options: { passesByUrl?: Record<string, unknown[]>; hits?: SpotHits } = {}) {
  const evaluated: unknown[] = [];
  const evaluatedFns: unknown[] = [];
  class FakeAxeBuilder {
    page: { url(): string };
    constructor(init: { page: { url(): string } }) {
      this.page = init.page;
    }
    withRules() {
      return this;
    }
    async analyze() {
      return { violations: [], passes: options.passesByUrl?.[this.page.url()] ?? [], incomplete: [] };
    }
  }
  const loadModule: ModuleLoader = async (name) => {
    if (name !== "playwright") return { AxeBuilder: FakeAxeBuilder };
    return {
      chromium: {
        launch: async () => ({
          newContext: async () => ({
            newPage: async () => {
              let current = "";
              return {
                url: () => current,
                goto: async (url: string) => {
                  current = url;
                  return { ok: () => true, status: () => 200 };
                },
                locator: () => ({
                  count: async () => 1,
                  first: () => ({ click: async () => undefined, getAttribute: async () => "r1-body", isVisible: async () => true }),
                }),
                waitForSelector: async () => undefined,
                evaluate: async (fn: unknown, arg: unknown) => {
                  evaluated.push(arg);
                  evaluatedFns.push(fn);
                  return options.hits ?? { found: 0, passes: 0, violations: 0, incomplete: 0 };
                },
              };
            },
            close: async () => undefined,
          }),
          close: async () => undefined,
        }),
      },
    };
  };
  return { loadModule, evaluated, evaluatedFns };
}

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

describe("짚은 자리 측정", () => {
  it("짚은 자리가 있는 화면은 통과 노드 선택자를 넘겨 그 자리 수를 행에 담는다", async () => {
    const { loadModule, evaluated, evaluatedFns } = fakeSpotModules({
      passesByUrl: { "http://localhost:3000/result/abc/checkout": [{ id: "color-contrast", nodes: [{ target: [".card h2"] }] }] },
      hits: { found: 1, passes: 1, violations: 0, incomplete: 0 },
    });

    const rows = await auditContrast({
      baseUrl: "http://localhost:3000",
      screens: [{ id: "checkout-luck-deep", path: "/result/{p2ResultId}/checkout", watch: [PREVIEW_CARD_SPOT] }],
      themes: ["light"],
      ids: { p2ResultId: "abc" },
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
    const { loadModule } = fakeSpotModules({ hits: { found: 1, passes: 0, violations: 0, incomplete: 2 } });
    const seed = JSON.stringify({ p1ResultId: "r1", p2ResultId: "r2", matchId: "m1", inviteId: "i1", groupId: "g1", ownerCookie: "own_r1=x" });

    const result = await main(["--seed", "seed.json"], { loadModule, readFile: () => seed });

    expect(result.exitCode).toBe(1);
    expect(result.stdout).toContain(
      "  측정 자리 result-share-button: 재지 못함 (요소 1개, 통과 노드 0개, 미달 노드 0개, 판정 보류 노드 2개)",
    );
    // 짚은 자리 3개를 밝은 판과 어두운 판에서 한 번씩 잰다.
    expect(result.stderr.join("\n")).toContain("짚은 자리 6개 가운데 재지 못한 자리 6개");
  });

  it("결과 화면은 공유 버튼을, 결제 두 화면은 미리보기 카드를 짚는다", () => {
    expect(AUDIT_WATCH).toEqual({
      result: [RESULT_SHARE_SPOT],
      "checkout-luck-deep": [PREVIEW_CARD_SPOT],
      "checkout-match-deep": [PREVIEW_CARD_SPOT],
    });
  });

  it("기본 점검 목록은 화면 목록 그대로에 짚을 자리만 붙인다", () => {
    // toEqual 은 값이 undefined 인 칸을 없는 칸과 같게 본다.
    expect(WATCHED_AUDIT_SCREENS.map((screen) => ({ ...screen, watch: undefined }))).toEqual(AUDIT_SCREENS);
    expect(WATCHED_AUDIT_SCREENS.filter((screen) => screen.watch).map((screen) => screen.id)).toEqual([
      "result",
      "checkout-luck-deep",
      "checkout-match-deep",
    ]);
  });

  it("luck-deep 결제 화면은 시드가 사 둔 P1 이 아니라 사지 않은 P2 결과로 연다", () => {
    expect(AUDIT_SCREENS.find((screen) => screen.id === "checkout-luck-deep")?.path).toBe("/result/{p2ResultId}/checkout");
  });
});

beforeEach(() => {
  document.body.innerHTML = `
    <section data-ux-key="ux.epic_20261104.03.next_actions">
      <a id="match">궁합 보러 가기</a>
      <div><button id="share"> 공유 </button><button id="copy">링크 복사</button></div>
    </section>
    <div data-ux-key="ux.epic_20261104.04.preview_card">
      <h2 id="preview-title">미리보기</h2>
      <p id="preview-desc">설명</p>
    </div>
    <p id="outside">바깥 글</p>`;
});

describe("짚은 자리 노드 세기", () => {
  it("글이 「공유」 인 버튼만 공유 자리로 보고 다른 버튼의 노드는 세지 않는다", () => {
    const hits = countSpotHitsInPage({
      selector: RESULT_SHARE_SPOT.selector,
      text: RESULT_SHARE_SPOT.text ?? null,
      groups: { passes: ["#copy"], violations: ["#share"], incomplete: [] },
    });

    expect(hits).toEqual({ found: 1, passes: 0, violations: 1, incomplete: 0 });
  });

  it("미리보기 카드 안 글의 노드를 묶음별로 세고 카드 밖 노드는 세지 않는다", () => {
    const hits = countSpotHitsInPage({
      selector: PREVIEW_CARD_SPOT.selector,
      text: null,
      groups: { passes: ["#preview-title", "#outside"], violations: [], incomplete: ["#preview-desc"] },
    });

    expect(hits).toEqual({ found: 1, passes: 1, violations: 0, incomplete: 1 });
  });

  it("자리 요소가 화면에 없으면 찾은 수가 0이다", () => {
    document.body.innerHTML = "<main></main>";

    expect(countSpotHitsInPage({ selector: PREVIEW_CARD_SPOT.selector, text: null, groups: empty })).toEqual({
      found: 0,
      passes: 0,
      violations: 0,
      incomplete: 0,
    });
  });

  it("함수 소스만 떼어 바깥 변수 없이 돌려도 같은 수를 낸다(page.evaluate 는 소스만 브라우저로 보낸다)", () => {
    const detached = new Function("document", `return (${countSpotHitsInPage.toString()});`)(document) as typeof countSpotHitsInPage;

    expect(
      detached({
        selector: PREVIEW_CARD_SPOT.selector,
        text: null,
        groups: { passes: ["#preview-title"], violations: [], incomplete: ["#preview-desc"] },
      }),
    ).toEqual({ found: 1, passes: 1, violations: 0, incomplete: 1 });
  });

  it("문서에서 풀 수 없는 선택자는 건너뛴다", () => {
    const hits = countSpotHitsInPage({
      selector: PREVIEW_CARD_SPOT.selector,
      text: null,
      groups: { passes: ["#preview-title", "[[broken"], violations: [], incomplete: [] },
    });

    expect(hits.passes).toBe(1);
  });
});
