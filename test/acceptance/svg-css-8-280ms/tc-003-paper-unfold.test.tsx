// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 결과 화면의 화선지 판이 두 겹을 펼치는지 보는 인수 시험이다. TC-svg-css-8-280ms-003 을 다룬다(oracle: widget).
 * 움직임을 켠 문맥에서 「흔들어 뽑기」 로 확정하고 이동 대역이 받은 결과 경로 `R` 의 결과 화면을 같은 문서·같은 `sessionStorage` 에서 이어 그린다.
 * 렌더 직후·한 프레임 뒤·첫 겹 뒤·끝에서 판의 `data-paper`, 겹 Key 수, 등급·풀이·저장·공유의 보임을 읽는다.
 * 같은 `R` 을 다시 그리면(새로고침·저장한 주소) 처음부터 펼친 판이고 `animate` 가 늘지 않는지도 본다.
 * 펼치는 판은 옛 원통 기록에만 남았다(ADR-0069 2.6). 그래서 같은 토큰·`R` 에 대운 옛 기록을 심은 세계로 판을 그린다.
 * 방금 뽑은 새 쪽지는 마지막에 따로 그려 접힌 판 없이 처음부터 다 보이는지 본다.
 */

import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { stubAnimate } from "@/test-support/omikuji";

import { installResizeObserverStub, resetResizeObserverStub } from "../epic-20261102/support/consent-render";
import { GRADE_NAMES, PROD_ORIGIN, advanceMs, flushMount, renderPanel, renderResult, resetWidgetWorld, softChecks } from "../epic-20261119/support/kit";
import { randomForRoll, rollFor } from "../epic-20261119/support/roll";

import {
  ART,
  FOLD,
  FOLD2,
  FOLD3,
  FRAME,
  FRESH_KEY,
  GRADE,
  READING,
  SAVE,
  SETTLE,
  SHARE,
  SLIP_AT_ONCE,
  UNFOLD,
  animOn,
  confirmShake,
  countKey,
  firstKey,
  legacyResultWorld,
  openDrawWorld,
  readSlipResult,
  routeOnce,
  tick,
  unmountPanel,
  visible,
} from "./support/kit";

vi.mock("server-only", async () => (await import("../epic-20261119/support/modules")).serverOnlyModule);
vi.mock("@/node_modules/server-only/index.js", async () => (await import("../epic-20261119/support/modules")).serverOnlyModule);
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("../epic-20261119/support/modules")).sqliteD1NodeOnlyModule);
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("../epic-20261119/support/modules")).nextFontModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("../epic-20261119/support/modules")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../omikuji-draw-i5/support/navigation")).navigationModule,
}));

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

let anim: ReturnType<typeof stubAnimate> | null = null;

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", PROD_ORIGIN);
  installResizeObserverStub();
  window.sessionStorage.clear();
});

afterEach(() => {
  anim?.restore();
  anim = null;
  vi.unstubAllEnvs();
  resetWidgetWorld();
  resetResizeObserverStub();
});

interface Snapshot {
  paper: string | null;
  fold2: number;
  fold3: number;
  fold2El: HTMLElement | null;
  fold3El: HTMLElement | null;
  art: HTMLElement | null;
  gradeText: string;
  shown: Record<"grade" | "reading" | "save" | "share", boolean>;
  counts: Record<"grade" | "reading" | "save" | "share", number>;
}

/** 읽은 시점마다 다시 찾은 겹 노드 가운데 어느 하나에라도 걸린 `animate` 호출이다. 겹을 다시 만들어도 놓치지 않으려는 것이다. */
function callsOn(calls: Parameters<typeof animOn>[0], nodes: ReadonlyArray<HTMLElement | null>): ReturnType<typeof animOn> {
  const picked = new Set(nodes.flatMap((node) => animOn(calls, node)));
  return calls.filter((call) => picked.has(call));
}

function snap(): Snapshot {
  const art = firstKey(document, ART);
  return {
    paper: art?.getAttribute("data-paper") ?? null,
    fold2: countKey(document, FOLD2),
    fold3: countKey(document, FOLD3),
    fold2El: firstKey(document, FOLD2),
    fold3El: firstKey(document, FOLD3),
    art,
    gradeText: (firstKey(document, GRADE)?.textContent ?? "").replace(/\s+/g, " ").trim(),
    shown: {
      grade: visible(firstKey(document, GRADE)),
      reading: visible(firstKey(document, READING)),
      save: visible(firstKey(document, SAVE)),
      share: visible(firstKey(document, SHARE)),
    },
    counts: {
      grade: countKey(document, GRADE),
      reading: countKey(document, READING),
      save: countKey(document, SAVE),
      share: countKey(document, SHARE),
    },
  };
}

describe("TC-svg-css-8-280ms-003 화선지 판이 두 겹을 펼친다", () => {
  it("TC-svg-css-8-280ms-003 움직임을 켠 문맥에서 뽑기가 끝나 결과 화면으로 오면 화선지 판이 접힘에서 시작해 두 겹을 펼친 뒤 펼침으로 끝나고 그때 등급·풀이·저장·공유가 보이며 다시 연 결과는 처음부터 펼친 판이다", async () => {
    // 머리: animate 대역의 성질, 독립 상수, 새 발급 표시가 처음에 없음
    const head = stubAnimate();
    expect(typeof (Element.prototype as { animate?: unknown }).animate, "머리: stubAnimate 뒤 animate 는 함수").toBe("function");
    head.restore();
    expect(typeof (Element.prototype as { animate?: unknown }).animate, "머리: restore 뒤 animate 는 undefined").toBe("undefined");
    expect([FOLD, UNFOLD, FRAME], "머리: FOLD·UNFOLD·FRAME").toEqual([240, 480, 16]);
    expect(window.sessionStorage.getItem(FRESH_KEY), "머리: 새 발급 표시가 처음에 없다").toBeNull();

    const { world, server, clock } = openDrawWorld("available-android", { random: randomForRoll(rollFor("daeun")) });
    anim = stubAnimate();

    // (가)
    const panel = await renderPanel({ remaining: 3 });
    await flushMount();
    await confirmShake(panel.container, clock);
    await advanceMs(SETTLE);
    const route = routeOnce("(가)");
    const fresh = window.sessionStorage.getItem(FRESH_KEY);
    unmountPanel();

    // (나) 같은 결과 경로의 옛 기록을 그린다.
    const legacy = await legacyResultWorld(server.token(), route);
    await renderResult(legacy, server.token(), route);
    await flushMount();
    const atMount = snap();
    // (다)
    await tick(FRAME);
    const afterFrame = snap();
    const fold2Calls = callsOn(anim.calls, [atMount.fold2El, afterFrame.fold2El]);
    // (라)
    await tick(FOLD);
    const afterFirst = snap();
    const fold3Calls = callsOn(anim.calls, [atMount.fold3El, afterFrame.fold3El, afterFirst.fold3El]);
    // (마)
    await tick(FOLD + FRAME);
    const atEnd = snap();

    const soft = softChecks();
    soft.check("(1) 판", () => {
      expect(atMount.paper, "(1) 렌더 직후 data-paper").toBe("folded");
    });
    soft.check("(1) 겹", () => {
      expect([atMount.fold2, atMount.fold3], "(1) 렌더 직후 겹 Key 수").toEqual([1, 1]);
      for (const el of [atMount.fold2El, atMount.fold3El]) {
        expect(el?.getAttribute("aria-hidden"), "(1) 겹의 aria-hidden").toBe("true");
        expect((el?.textContent ?? "").trim(), "(1) 겹의 글자").toBe("");
      }
    });
    soft.check("(1) 등급", () => {
      expect(atMount.shown.grade, "(1) 렌더 직후 등급 보임").toBe(true);
      expect(atMount.gradeText, "(1) 등급 글자").toBe(GRADE_NAMES.daeun);
    });
    soft.check("(1) 풀이", () => {
      expect(atMount.shown.reading, "(1) 렌더 직후 풀이 숨김").toBe(false);
    });
    soft.check("(5)", () => {
      expect(atMount.art !== null && atMount.fold2El !== null && atMount.art.contains(atMount.fold2El), "(5) FOLD2 는 ART 의 자손").toBe(true);
      expect(atMount.art !== null && atMount.fold3El !== null && atMount.art.contains(atMount.fold3El), "(5) FOLD3 는 ART 의 자손").toBe(true);
    });
    soft.check("(2)", () => {
      expect(afterFrame.paper, "(2) 한 프레임 뒤 data-paper").toBe("unfolding");
      expect(fold2Calls.length, "(2) FOLD2 animate 호출 수").toBeGreaterThanOrEqual(1);
      expect(fold2Calls.some((call) => call.keyframes.some((frame) => frame.transform !== undefined)), "(2) FOLD2 키프레임에 transform").toBe(true);
    });
    soft.check("(3)", () => {
      expect(fold3Calls.length, `(3) 첫 겹 뒤까지 FOLD3 animate 호출 수(그때 data-paper=${afterFirst.paper})`).toBeGreaterThanOrEqual(1);
    });
    soft.check("(4)", () => {
      expect(atEnd.paper, "(4) 끝 data-paper").toBe("open");
      expect([atEnd.fold2, atEnd.fold3], "(4) 끝 겹 Key 수").toEqual([0, 0]);
      expect(atEnd.counts, "(4) 끝 등급·풀이·저장·공유 수").toEqual({ grade: 1, reading: 1, save: 1, share: 1 });
      expect(atEnd.shown, "(4) 끝 등급·풀이·저장·공유 보임").toEqual({ grade: true, reading: true, save: true, share: true });
    });

    // (바)
    cleanup();
    const before = anim.calls.length;
    await renderResult(legacy, server.token(), route);
    await flushMount();
    const reopened = snap();
    await tick(UNFOLD + 2 * FRAME);
    soft.check("(6)", () => {
      expect(reopened.paper, "(6) 다시 연 렌더 직후 data-paper").toBe("open");
      expect([reopened.fold2, reopened.fold3], "(6) 다시 연 렌더 겹 Key 수").toEqual([0, 0]);
      expect(anim?.calls.length ?? 0, "(6) 다시 연 동안 animate 호출 수").toBe(before);
    });

    // (사) 방금 뽑은 새 쪽지는 펼치지 않는다.
    const slip = await readSlipResult(world, server.token(), route, anim.calls, fresh);
    soft.check("(7)", () => {
      expect(fresh, "(7) 이동 직후 새 발급 표시").not.toBeNull();
      expect(slip, "(7) 새 쪽지 결과").toEqual(SLIP_AT_ONCE);
    });
    soft.done();
  });
});
