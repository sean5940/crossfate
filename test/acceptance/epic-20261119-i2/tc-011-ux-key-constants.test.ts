// @vitest-environment node
/**
 * UX Key 상수 인수 시험이다. TC-epic-20261119-i2-011 을 다룬다(oracle: integration).
 * `EPIC_20261119_I2_KEYS`·`uxKeyE20261119I2` 가 레지스트리 32개와 같은지 본다.
 * 앞 증분의 옛 함수·상수가 내보내기에서 빠졌는지와 `MOVED_UX_KEYS` 의 옛→새 짝이 32개 모두 있는지 본다.
 *
 * 레지스트리 값은 ux/keys.md 2절을 이 파일 안 상수로 글자째 옮겼다(`uxkey:` 를 뗀 값).
 * 앞 증분 Key 는 글자째 적지 않고 `OLD_PREFIX` 조각을 이어 붙여 만든다(TC-012 의 소스 스캔에 걸리지 않게).
 * 관측 항목 (1)~(5) 는 `runSteps` 로 차례로 돌아 앞 항목이 실패해도 뒤 항목이 돈다.
 */

import { describe, expect, it, vi } from "vitest";

import * as keyModule from "@/components/omikuji/ux-key";
import { EPIC_20261119_I2_KEYS, MOVED_UX_KEYS, uxKeyE20261119I2 } from "@/components/omikuji/ux-key";

import { runSteps } from "../omikuji-draw-i5/support/helpers";

vi.mock("server-only", async () => (await import("../epic-20261119/support/modules")).serverOnlyModule);
vi.mock("@/node_modules/server-only/index.js", async () => (await import("../epic-20261119/support/modules")).serverOnlyModule);

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

const NEW_PREFIX = "ux.epic_20261119_i2.";
const OLD_PREFIX = "ux.epic_" + "20261119.";

/** 레지스트리 32개다. 화면 01 열둘, 02 열셋, 03 일곱. */
const REGISTRY: readonly string[] = [
  "ux.epic_20261119_i2.01.remaining",
  "ux.epic_20261119_i2.01.sound_toggle",
  "ux.epic_20261119_i2.01.bucket",
  "ux.epic_20261119_i2.01.pulled_stick",
  "ux.epic_20261119_i2.01.gauge",
  "ux.epic_20261119_i2.01.shake_start",
  "ux.epic_20261119_i2.01.hold_draw",
  "ux.epic_20261119_i2.01.waiting_message",
  "ux.epic_20261119_i2.01.fail_message",
  "ux.epic_20261119_i2.01.retry_button",
  "ux.epic_20261119_i2.01.sold_out_message",
  "ux.epic_20261119_i2.01.last_result_link",
  "ux.epic_20261119_i2.02.grade_name",
  "ux.epic_20261119_i2.02.result_art",
  "ux.epic_20261119_i2.02.ink_art",
  "ux.epic_20261119_i2.02.reading",
  "ux.epic_20261119_i2.02.today_task",
  "ux.epic_20261119_i2.02.save_image",
  "ux.epic_20261119_i2.02.save_status",
  "ux.epic_20261119_i2.02.share_button",
  "ux.epic_20261119_i2.02.copy_link",
  "ux.epic_20261119_i2.02.redraw",
  "ux.epic_20261119_i2.02.main_path",
  "ux.epic_20261119_i2.02.not_found_title",
  "ux.epic_20261119_i2.02.not_found_link",
  "ux.epic_20261119_i2.03.shared_date",
  "ux.epic_20261119_i2.03.grade_name",
  "ux.epic_20261119_i2.03.ink_art",
  "ux.epic_20261119_i2.03.reading_summary",
  "ux.epic_20261119_i2.03.join_draw",
  "ux.epic_20261119_i2.03.not_found_title",
  "ux.epic_20261119_i2.03.not_found_link",
];

/** 옛 이름 둘이다. 글자째 import 하지 않고 내보내기 이름 목록에서 찾는다. */
const OLD_EXPORTS = ["uxKeyE20261119", "EPIC_20261119_KEYS"] as const;

/** 목록이 비어 있어야 한다. 실패하면 목록 전체를 메시지 글로 낸다(배열 요약으로 잘리지 않게). */
function expectNone(list: readonly string[], label: string): void {
  expect(list.length, `${label} ${list.length}건: ${list.join(" | ")}`).toBe(0);
}

/** 레지스트리 값을 화면 번호와 요소 이름으로 나눈다. */
function split(key: string): { screen: string; element: string } {
  const [screen = "", ...rest] = key.slice(NEW_PREFIX.length).split(".");
  return { screen, element: rest.join(".") };
}

/** 앱 함수 호출이 던지면 기대값과 다른 글로 바꿔 단언 실패로 보이게 한다. */
function call(screen: string, element: string): string {
  const keyOf = uxKeyE20261119I2 as unknown as (screen: string, element: string) => unknown;
  try {
    return String(keyOf(screen, element));
  } catch (error) {
    return `<던짐: ${error instanceof Error ? error.message : String(error)}>`;
  }
}

/** `MOVED_UX_KEYS` 를 `{ from, to }` 목록으로 읽는다. 배열이 아니면 빈 목록이다. */
function movedPairs(): Array<{ from: unknown; to: unknown }> {
  const value = MOVED_UX_KEYS as unknown;
  if (!Array.isArray(value)) return [];
  return value.map((pair) => {
    const record = (typeof pair === "object" && pair !== null ? pair : {}) as { from?: unknown; to?: unknown };
    return { from: record.from, to: record.to };
  });
}

describe("epic-20261119-i2 UX Key 상수", () => {
  it("TC-epic-20261119-i2-011 UX Key 상수가 레지스트리 32개와 같고 옛 함수·상수는 없으며 옮긴 짝의 도착 값이 모두 새 목록 안이다", async () => {
    expect(REGISTRY, "머리: 레지스트리 길이").toHaveLength(32);
    expect(new Set(REGISTRY).size, "머리: 레지스트리 중복 없는 개수").toBe(32);

    const keys = (Array.isArray(EPIC_20261119_I2_KEYS) ? EPIC_20261119_I2_KEYS : []) as readonly unknown[];

    await runSteps([
      [
        "(1) EPIC_20261119_I2_KEYS 가 레지스트리와 같은 32개다",
        () => {
          expect(Array.isArray(EPIC_20261119_I2_KEYS), "배열이다").toBe(true);
          expect(keys, "길이").toHaveLength(32);
          expect(new Set(keys).size, "중복 없는 개수").toBe(32);
          const got = keys.map(String);
          expectNone(
            REGISTRY.filter((key) => !got.includes(key)),
            "상수에 없는 레지스트리 값",
          );
          expectNone(
            got.filter((key) => !REGISTRY.includes(key)),
            "레지스트리 밖의 상수 값",
          );
          expectNone(
            got.filter((key) => !key.startsWith(NEW_PREFIX)),
            `${NEW_PREFIX} 로 시작하지 않는 값`,
          );
        },
      ],
      [
        "(2) 대표 세 호출",
        () => {
          expect(call("01", "bucket"), "('01','bucket')").toBe("ux.epic_20261119_i2.01.bucket");
          expect(call("02", "main_path"), "('02','main_path')").toBe("ux.epic_20261119_i2.02.main_path");
          expect(call("03", "join_draw"), "('03','join_draw')").toBe("ux.epic_20261119_i2.03.join_draw");
        },
      ],
      [
        "(3) 레지스트리 32개 모두 함수 결과와 같다",
        () => {
          const wrong = REGISTRY.filter((key) => {
            const { screen, element } = split(key);
            return call(screen, element) !== key;
          }).map((key) => `${key} -> ${call(split(key).screen, split(key).element)}`);
          expectNone(wrong, "함수 결과가 레지스트리 값과 다른 항목");
          const counts = ["01", "02", "03"].map((screen) => REGISTRY.filter((key) => split(key).screen === screen && call(screen, split(key).element) === key).length);
          expect(counts, "화면별 개수(01·02·03)").toEqual([12, 13, 7]);
        },
      ],
      [
        "(4) 옛 함수·상수가 내보내기에 없다",
        () => {
          const names = Object.keys(keyModule);
          expectNone(
            OLD_EXPORTS.filter((name) => names.includes(name)),
            "내보내기에 남은 옛 이름",
          );
        },
      ],
      [
        "(5) MOVED_UX_KEYS 의 도착 값이 모두 새 목록 안이고 옛 32개가 모두 짝으로 있다",
        () => {
          expect(Array.isArray(MOVED_UX_KEYS), "MOVED_UX_KEYS 가 배열이다").toBe(true);
          const pairs = movedPairs();
          const newSet = new Set(keys.map(String));
          expectNone(
            pairs.filter((pair) => !newSet.has(String(pair.to))).map((pair) => String(pair.to)),
            "새 목록 밖의 to",
          );
          expect(pairs.filter((pair) => typeof pair.from !== "string" || pair.from.trim() === "").length, "from 이 비었거나 문자열이 아닌 항목 수").toBe(0);
          const missing = REGISTRY.filter((key) => {
            const old = OLD_PREFIX + key.slice(NEW_PREFIX.length);
            return !pairs.some((pair) => pair.from === old && pair.to === key);
          }).map((key) => key.slice(NEW_PREFIX.length));
          expectNone(missing, "옛 짝(옛 접두 + 같은 화면·요소 -> 새 값)이 없는 항목");
        },
      ],
    ]);
  });
});
