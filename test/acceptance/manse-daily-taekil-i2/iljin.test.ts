// @vitest-environment node
/** 오늘의 일진 화면의 인수 시험이다. */
import { expect, it, vi } from "vitest";

import { dailyIljin } from "../../../packages/engines/src/date-tools";
import { toBirthInput } from "../../../apps/web/test-support/manse-daily-taekil-i2";
import { overflowWhileScrolling, SMALL_PHONE } from "../crossfate-s3-design-md/support/browser";
import { B1, BIRTHS, draftOf } from "./fixtures/births";
import { runFailureFlows } from "./support/failure-flows";
import { expectedIljin, readIljin, shows } from "./support/results";
import { BASE_TODAY, openTool, read, reopenBlank, settle, submitBirth, waitStatus } from "./support/screen";
import { useBrowser, useWeb } from "./support/suite";

vi.setConfig({ testTimeout: 600_000, hookTimeout: 2_400_000 });

const server = useWeb();
const chrome = useBrowser();

const BEFORE_MIDNIGHT = { now: "2026-12-31T14:59:00Z", date: "2026-12-31", month: "2026년 12월", day: "31", weekday: "목요일" };
const MIDNIGHT = { now: "2026-12-31T15:00:00Z", date: "2027-01-01", month: "2027년 1월", day: "1", weekday: "금요일" };

it("TC-manse-daily-taekil-i2-004 오늘의 일진 화면이 한국 시각 오늘의 값을 보이고 자정에 날이 바뀐다", async () => {
  const { baseUrl } = server.web;
  const shownIljin = new Map<string, Set<string>>();
  for (const clock of [BEFORE_MIDNIGHT, MIDNIGHT]) {
    for (const timezoneId of ["Asia/Seoul", "America/Los_Angeles"]) {
      const { page, close } = await openTool(chrome.browser, baseUrl, "iljin", { viewport: SMALL_PHONE, now: clock.now, timezoneId });
      try {
        expect(await shows(page, "iljin", "year_field"), "태어난 해를 넣는 칸이 보인다").toBe(true);
        for (const birth of BIRTHS) {
          const label = `${clock.date} ${timezoneId} ${birth.name}`;
          await reopenBlank(page, baseUrl, "iljin");
          await submitBirth(page, "iljin", birth);
          expect(await waitStatus(page, "iljin", "result"), `${label}: 상태`).toBe("result");
          const expected = expectedIljin(birth, clock.date);
          const shown = await settle(() => readIljin(page), expected);
          expect(shown, `${label}: 화면 값`).toEqual(expected);
          expect(shown, `${label}: 날짜`).toMatchObject({ month: clock.month, day: clock.day, weekday: clock.weekday });
          expect(await read(page, "iljin", "midnight_note"), `${label}: 자정 안내`).toBe("오늘의 일진은 한국 시각 자정에 바뀌어요.");
          expect(await overflowWhileScrolling(page), `${label}: 가로 넘침`).toEqual([]);
          shownIljin.set(clock.date, (shownIljin.get(clock.date) ?? new Set()).add(shown.iljin));
        }
      } finally {
        await close();
      }
    }
  }
  const [before, after] = [BEFORE_MIDNIGHT, MIDNIGHT].map((clock) => [...(shownIljin.get(clock.date) ?? [])]);
  expect(before, "23:59 의 일진은 하나다").toHaveLength(1);
  expect(after, "00:00 의 일진은 하나다").toHaveLength(1);
  expect(after, "자정에 일진이 바뀐다").not.toEqual(before);

  const { context, page, close } = await openTool(chrome.browser, baseUrl, "iljin", { viewport: SMALL_PHONE, now: BEFORE_MIDNIGHT.now });
  try {
    await submitBirth(page, "iljin", B1);
    const old = expectedIljin(B1, BEFORE_MIDNIGHT.date);
    expect(await settle(() => readIljin(page), old), "자정 전에 본 값").toEqual(old);
    await context.clock.setFixedTime(MIDNIGHT.now);
    await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
    const next = expectedIljin(B1, MIDNIGHT.date);
    expect(await settle(() => readIljin(page), next), "열어 둔 화면이 새 날의 값으로 바뀐다").toEqual(next);
  } finally {
    await close();
  }
});

it("TC-manse-daily-taekil-i2-010 오늘의 일진 화면이 잘못된 입력과 계산 실패와 끊김에서 넣은 값을 남기고 까닭과 다음 행동을 보인다", async () => {
  await runFailureFlows(chrome.browser, server.web.baseUrl, {
    tool: "iljin",
    failTitle: "오늘의 일진을 계산하지 못했어요",
    engineErrorFor1899: (birth) => {
      const result = dailyIljin(toBirthInput(draftOf(birth)), BASE_TODAY);
      return result.ok ? null : result.error;
    },
    expectResult: async (page, birth) => {
      const expected = expectedIljin(birth, BASE_TODAY);
      expect(await settle(() => readIljin(page), expected), `${birth.name} 의 일진`).toEqual(expected);
    },
  });
});
