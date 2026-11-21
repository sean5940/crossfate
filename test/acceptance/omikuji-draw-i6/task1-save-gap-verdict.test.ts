// @vitest-environment node
/**
 * 간격 측정 판정 함수 인수 시험이다. TC-omikuji-draw-i6-002 를 다룬다(oracle: integration).
 * `gapBetween` 과 `saveGapVerdict` 가 8px 에서 허용 1px 안의 값과 가로 넘침 없음만 통과시키고
 * 위반을 폭마다 한 줄로 내는지 본다. 판정 함수만 지킨다. 실제 브라우저의 간격 값은 측정 스크립트 실행과 S5 측정이 낸다.
 *
 * 머리: 이 TC 가 쓰는 `SAVE_GAP_PX`·`SAVE_NOTE_MARGIN_CLASS`·`saveStatusMarginClass` 만 견준다(TASK-0a 가 이미 채운 값).
 * 판정 표는 테스트 안 독립 값이다. 항목마다 따로 돌려 앞 항목이 실패해도 뒤 항목이 돈다(plan-qa-07).
 * `saveGapVerdict` 가 던져도 TypeError 로 새지 않게 호출을 `expectOk` 로 감싼다.
 */

import { describe, expect, it, vi } from "vitest";

import { SAVE_GAP_PX, SAVE_NOTE_MARGIN_CLASS, saveStatusMarginClass } from "@/components/omikuji/save-gap";
import { gapBetween, saveGapVerdict, type SaveGapRow } from "@/scripts/qa/save-gap-check";

import { GAP, TOL } from "./support/constants";
import { expectOk, runSteps } from "./support/helpers";

// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("./support/modules")).nextFontModule);

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

const T002 = "TC-omikuji-draw-i6-002 간격 측정 판정 함수는 8px 에서 허용 1px 안의 값과 가로 넘침 없음만 통과시키고 위반은 폭마다 한 줄로 낸다";

const row = (width: number, gap: number, overflow = false): SaveGapRow => ({ width, gap, overflow });

/** 통과 표다. 세 폭이 허용 안이다. */
const PASS_ROWS: readonly SaveGapRow[] = [row(375, 8), row(390, 9), row(1280, 7)];

/** 위반 표다. `widths` 는 위반으로 세어야 하는 폭이다. */
const VIOLATION_CASES: ReadonlyArray<{ label: string; rows: readonly SaveGapRow[]; widths: readonly number[] }> = [
  { label: "거리 6", rows: [row(375, 6), row(390, 8), row(1280, 8)], widths: [375] },
  { label: "거리 10", rows: [row(375, 8), row(390, 10), row(1280, 8)], widths: [390] },
  { label: "가로 넘침", rows: [row(375, 8), row(390, 8), row(1280, 8, true)], widths: [1280] },
  { label: "한 폭에 두 위반이 겹침", rows: [row(375, 6, true), row(390, 8), row(1280, 8)], widths: [375] },
  { label: "두 폭이 위반", rows: [row(375, 6), row(390, 8), row(1280, 10)], widths: [375, 1280] },
  { label: "거리 9.1(경계 밖)", rows: [row(375, 8), row(390, 9.1), row(1280, 8)], widths: [390] },
];

/** 경계 안이라 통과여야 하는 표다. */
const BOUNDARY_PASS_CASES: ReadonlyArray<{ label: string; rows: readonly SaveGapRow[] }> = [
  { label: "거리 8.9", rows: [row(375, 8.9), row(390, 8), row(1280, 8)] },
  { label: "거리 7.1", rows: [row(375, 7.1), row(390, 8), row(1280, 8)] },
];

describe("TC-omikuji-draw-i6-002 간격 측정 판정", () => {
  it(T002, async () => {
    const steps: Array<readonly [string, () => void | Promise<void>]> = [
      [
        "머리",
        () => {
          expect(SAVE_GAP_PX, "머리: SAVE_GAP_PX").toBe(GAP);
          expect(SAVE_NOTE_MARGIN_CLASS, "머리: SAVE_NOTE_MARGIN_CLASS").toBe("mt-2");
          expect(saveStatusMarginClass(true), "머리: saveStatusMarginClass(true)").toBe("mt-2");
          expect(saveStatusMarginClass(false), "머리: saveStatusMarginClass(false)").toBe("");
          for (const cls of [SAVE_NOTE_MARGIN_CLASS, saveStatusMarginClass(true), saveStatusMarginClass(false)]) {
            expect(/^-m/.test(cls), `머리: 음수 여백 클래스 ${cls}`).toBe(false);
          }
        },
      ],
      [
        "(1) gapBetween",
        async () => {
          const exact = await expectOk(() => gapBetween(100, 108), "(1) gapBetween(100, 108)");
          expect(exact, "(1) gapBetween(100, 108)").toBeCloseTo(8, 9);
          const fraction = await expectOk(() => gapBetween(100.4, 108.9), "(1) gapBetween(100.4, 108.9)");
          expect(fraction, "(1) gapBetween(100.4, 108.9)").toBeCloseTo(8.5, 9);
          const zero = await expectOk(() => gapBetween(100, 100), "(1) gapBetween(100, 100)");
          expect(zero, "(1) gapBetween(100, 100)").toBeCloseTo(0, 9);
        },
      ],
      [
        "(2) 통과 표",
        async () => {
          const verdict = await expectOk(() => saveGapVerdict(PASS_ROWS), "(2) saveGapVerdict(통과 표)");
          expect(verdict.ok, "(2) 통과 표 ok").toBe(true);
          expect(verdict.violations, "(2) 통과 표 violations").toEqual([]);
        },
      ],
      ...VIOLATION_CASES.map(
        ({ label, rows, widths }) =>
          [
            `(3) ${label}`,
            async () => {
              const verdict = await expectOk(() => saveGapVerdict(rows), `(3) saveGapVerdict(${label})`);
              expect(verdict.ok, `(3) ${label} ok`).toBe(false);
              expect(verdict.violations.length, `(3) ${label} 위반 줄 수`).toBe(widths.length);
              for (const width of widths) {
                const lines = verdict.violations.filter((line) => line.includes(String(width)));
                expect(lines.length, `(3) ${label} 폭 ${width} 을 담은 줄 수`).toBe(1);
              }
              for (const other of [375, 390, 1280].filter((width) => !widths.includes(width))) {
                expect(verdict.violations.some((line) => line.includes(String(other))), `(3) ${label} 위반 아닌 폭 ${other} 이 줄에 없다`).toBe(false);
              }
            },
          ] as const,
      ),
      ...BOUNDARY_PASS_CASES.map(
        ({ label, rows }) =>
          [
            `(3) ${label}`,
            async () => {
              const verdict = await expectOk(() => saveGapVerdict(rows), `(3) saveGapVerdict(${label})`);
              expect(verdict.ok, `(3) ${label} ok(|gap − ${GAP}| ≤ ${TOL})`).toBe(true);
              expect(verdict.violations, `(3) ${label} violations`).toEqual([]);
            },
          ] as const,
      ),
      [
        "(4) 빈 배열",
        async () => {
          const verdict = await expectOk(() => saveGapVerdict([]), "(4) saveGapVerdict([])");
          expect(verdict.ok, "(4) 행이 없으면 통과로 치지 않는다 ok").toBe(false);
          expect(verdict.violations.length, "(4) 위반 줄 수").toBeGreaterThanOrEqual(1);
        },
      ],
    ];

    await runSteps(steps);
  });
});
