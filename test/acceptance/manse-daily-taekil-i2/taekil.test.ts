// @vitest-environment node
/** 택일 화면의 인수 시험이다. */
import type { Page } from "playwright";
import { expect, it, vi } from "vitest";

import { pickTaekil } from "../../../packages/engines/src/date-tools";
import { toBirthInput } from "../../../apps/web/test-support/manse-daily-taekil-i2";
import { overflowWhileScrolling, SMALL_PHONE } from "../crossfate-s3-design-md/support/browser";
import { sleep } from "../epic-20261220/support/kit";
import { B1, BIRTHS, draftOf, type BirthSample } from "./fixtures/births";
import { expectNothingSent, openWithConsent, sent, settledSent, type Choice } from "./support/analytics";
import { runFailureFlows } from "./support/failure-flows";
import {
  expectedTaekil,
  findEmptyPair,
  monthLabel,
  MONTHS,
  PURPOSES,
  readTaekil,
  shows,
  taekilDatesWithoutFrom,
  taekilOf,
  toggleStates,
  type Purpose,
} from "./support/results";
import {
  BASE_TODAY,
  chooseMonth,
  chosenMonth,
  el,
  fillBirth,
  isPressed,
  monthOptions,
  openTool,
  press,
  read,
  readAll,
  reopenBlank,
  settle,
  squash,
  waitStatus,
} from "./support/screen";
import { useBrowser, useWeb } from "./support/suite";

vi.setConfig({ testTimeout: 900_000, hookTimeout: 2_400_000 });

const server = useWeb();
const chrome = useBrowser();

const RANGE_NOTE = "2027년 1월부터 2028년 1월까지 고를 수 있어요.";

async function choose(page: Page, purpose: Purpose, month: string): Promise<void> {
  if (!(await isPressed(page, "taekil", `purpose_${purpose}`))) await press(page, "taekil", `purpose_${purpose}`);
  await chooseMonth(page, monthLabel(month));
}

/** 고른 날과 규칙 글이 엔진 값과 같은지 단언한다. */
async function expectTaekil(page: Page, label: string, birth: BirthSample, purpose: Purpose, month: string): Promise<void> {
  const expected = expectedTaekil(birth, purpose, month);
  expect(await settle(() => readTaekil(page), expected), `${label}: 고른 날과 규칙`).toEqual(expected);
}

/** 접힌 까닭을 차례로 펼치며 글을 견준다. */
async function expectReasons(page: Page, label: string, birth: BirthSample, purpose: Purpose, month: string): Promise<void> {
  const reasons = taekilOf(birth, purpose, month).picks.map((pick) => squash(pick.reason));
  expect(await toggleStates(page), `${label}: 까닭이 접혀 있다`).toEqual(reasons.map(() => "false"));
  expect(await readAll(page, "taekil", "pick_reason"), `${label}: 접힌 까닭은 안 보인다`).toEqual([]);
  for (let index = 0; index < reasons.length; index += 1) {
    await el(page, "taekil", "reason_toggle").nth(index).click().catch(() => undefined);
  }
  expect(await toggleStates(page), `${label}: 까닭이 펼쳐진다`).toEqual(reasons.map(() => "true"));
  expect(await readAll(page, "taekil", "pick_reason"), `${label}: 까닭 글`).toEqual(reasons);
}

it("TC-manse-daily-taekil-i2-005 택일 화면의 고른 날과 까닭이 날짜 계산과 같고 이번 달에 지난 날이 없다", async () => {
  const { page, close } = await openTool(chrome.browser, server.web.baseUrl, "taekil", { viewport: SMALL_PHONE });
  const thisMonth = "2027-01";
  try {
    expect(await shows(page, "taekil", "month_select"), "달을 고르는 칸이 보인다").toBe(true);
    expect(await monthOptions(page), "고를 수 있는 달").toEqual(MONTHS.map(monthLabel));
    expect(await read(page, "taekil", "range_note"), "볼 수 있는 기간").toBe(RANGE_NOTE);

    let narrowed = 0;
    for (const birth of BIRTHS) {
      await reopenBlank(page, server.web.baseUrl, "taekil");
      await fillBirth(page, "taekil", birth);
      for (const purpose of PURPOSES) {
        for (const month of [thisMonth, "2027-02", "2028-01"]) {
          const label = `${birth.name} ${purpose} ${month}`;
          await choose(page, purpose, month);
          await press(page, "taekil", "submit");
          expect(await waitStatus(page, "taekil", "result"), `${label}: 상태`).toBe("result");
          await expectTaekil(page, label, birth, purpose, month);
          await expectReasons(page, label, birth, purpose, month);
          expect(await overflowWhileScrolling(page), `${label}: 가로 넘침`).toEqual([]);

          const { picks } = taekilOf(birth, purpose, month);
          for (const pick of picks.filter((entry) => entry.sonFree)) {
            expect([9, 0], `${label}: ${pick.date} 음력 끝자리`).toContain(pick.lunar.day % 10);
          }
          if (month !== thisMonth) continue;
          const dates = picks.map((pick) => pick.date);
          expect(dates.filter((date) => date < BASE_TODAY), `${label}: 지난 날`).toEqual([]);
          const whole = taekilDatesWithoutFrom(birth, purpose, month);
          if (!whole.some((date) => date < BASE_TODAY)) continue;
          narrowed += 1;
          expect(dates, `${label}: 시작 날 뒤의 날은 그대로 있다`).toEqual(
            expect.arrayContaining(whole.filter((date) => date >= BASE_TODAY)),
          );
        }
      }
    }
    expect(narrowed, "시작 날이 실제로 앞선 날을 덜어 낸 짝의 수").toBeGreaterThan(0);
  } finally {
    await close();
  }
});

it("TC-manse-daily-taekil-i2-011 택일 화면이 잘못된 입력과 계산 실패와 끊김에서 출생 입력과 목적과 달을 남기고 까닭과 다음 행동을 보인다", async () => {
  const month = "2027-02";
  await runFailureFlows(chrome.browser, server.web.baseUrl, {
    tool: "taekil",
    failTitle: "맞는 날을 고르지 못했어요",
    engineErrorFor1899: (birth) => {
      const result = pickTaekil(toBirthInput(draftOf(birth)), "contract", month, { from: `${month}-01` });
      return result.ok ? null : result.error;
    },
    expectResult: (page, birth) => expectTaekil(page, birth.name, birth, "contract", month),
    extra: {
      choose: (page) => choose(page, "contract", month),
      read: async (page) => {
        const pressed: string[] = [];
        for (const purpose of PURPOSES) if (await isPressed(page, "taekil", `purpose_${purpose}`)) pressed.push(purpose);
        return { purposes: pressed, month: await chosenMonth(page) };
      },
      expected: { purposes: ["contract"], month: monthLabel(month) },
    },
  });
});

it("TC-manse-daily-taekil-i2-012 고른 날이 없는 달에는 까닭과 다른 달을 고르는 길이 보이고 다른 달의 결과로 이어진다", async () => {
  const { page, close } = await openTool(chrome.browser, server.web.baseUrl, "taekil", { viewport: SMALL_PHONE });
  try {
    expect(await shows(page, "taekil", "purpose_move"), "목적을 고르는 버튼이 보인다").toBe(true);
    const pair = findEmptyPair(BIRTHS);
    expect(pair, "고른 날이 없는 짝").not.toBeNull();
    if (pair === null) return;
    const { birth, purpose, month, otherMonth } = pair;
    const label = `${birth.name} ${purpose} ${month}`;
    await fillBirth(page, "taekil", birth);
    await choose(page, purpose, month);
    await press(page, "taekil", "submit");
    expect(await waitStatus(page, "taekil", "result"), `${label}: 상태`).toBe("result");
    expect(await shows(page, "taekil", "empty_reason"), `${label}: 고른 날이 없는 까닭이 보인다`).toBe(true);
    expect(await read(page, "taekil", "empty_reason"), `${label}: 고른 날이 없는 까닭`).not.toBe("");
    await expectTaekil(page, label, birth, purpose, month);
    expect(await toggleStates(page), `${label}: 까닭 버튼`).toEqual([]);
    expect(await read(page, "taekil", "range_note"), `${label}: 볼 수 있는 기간`).toBe(RANGE_NOTE);
    expect(await shows(page, "taekil", "month_select"), `${label}: 달을 고르는 칸`).toBe(true);
    expect(await overflowWhileScrolling(page), `${label}: 가로 넘침`).toEqual([]);

    expect(await press(page, "taekil", "other_month"), `${label}: 「다른 달 고르기」 를 누른다`).toBe(true);
    const focused = () =>
      el(page, "taekil", "month_select")
        .first()
        .evaluate((node) => node.contains(document.activeElement))
        .catch(() => false);
    expect(await settle(focused, true, 3000), `${label}: 초점이 달 고르기로 간다`).toBe(true);
    await chooseMonth(page, monthLabel(otherMonth));
    await press(page, "taekil", "submit");
    await expectTaekil(page, `${birth.name} ${purpose} ${otherMonth}`, birth, purpose, otherMonth);
    expect(await readAll(page, "taekil", "empty_reason"), "고른 날이 있으면 까닭이 사라진다").toEqual([]);
  } finally {
    await close();
  }
});

it("TC-manse-daily-taekil-i2-013 택일 화면이 열기·결과·까닭 버튼 보임·까닭 펼침 이벤트를 보내고 빈 결과와 동의 없음에서는 정한 대로 보내지 않는다", async () => {
  const { baseUrl } = server.web;
  const month = "2027-01";
  const openTaekil = async (choice: Choice) => {
    const opened = await openWithConsent(chrome.browser, baseUrl, choice);
    await reopenBlank(opened.page, baseUrl, "taekil");
    return opened;
  };

  const accepted = await openTaekil("accept");
  try {
    const { page } = accepted;
    expect(await settledSent(accepted, "date_tool_open"), "화면을 열 때").toEqual([{ tool: "taekil" }]);
    await press(page, "taekil", "submit");
    expect(await waitStatus(page, "taekil", "input_error"), "빈 생년월일").toBe("input_error");
    expect(await settledSent(accepted, "date_tool_result", 0), "입력 오류 때").toEqual([]);

    expect(taekilOf(B1, "move", month).picks.length, "B1·이사·2027-01 의 고른 날").toBeGreaterThan(0);
    await fillBirth(page, "taekil", B1);
    await choose(page, "move", month);
    await press(page, "taekil", "submit");
    await expectTaekil(page, "동의함", B1, "move", month);
    expect(await settledSent(accepted, "date_tool_result"), "결과를 볼 때").toEqual([{ tool: "taekil" }]);
    const toggle = el(page, "taekil", "reason_toggle").first();
    await toggle.scrollIntoViewIfNeeded().catch(() => undefined);
    expect(await settledSent(accepted, "taekil_reason_view"), "까닭 버튼이 보일 때").toEqual([{}]);
    expect(sent(accepted, "taekil_reason_open"), "펼치기 전").toEqual([]);
    await press(page, "taekil", "reason_toggle");
    expect((await toggleStates(page))[0], "까닭이 펼쳐진다").toBe("true");
    expect(await settledSent(accepted, "taekil_reason_open"), "까닭을 펼칠 때").toEqual([{ purpose: "move" }]);
    await press(page, "taekil", "reason_toggle");
    expect((await toggleStates(page))[0], "까닭이 접힌다").toBe("false");
    await sleep(1000);
    expect(sent(accepted, "taekil_reason_open"), "까닭을 접을 때").toHaveLength(1);
    expect(sent(accepted, "taekil_reason_view"), "까닭 버튼 보임은 한 번이다").toHaveLength(1);
    expect(sent(accepted, "date_tool_result"), "결과는 한 번이다").toHaveLength(1);
    expect(sent(accepted, "date_tool_open"), "열기는 한 번이다").toHaveLength(1);
  } finally {
    await accepted.close();
  }

  const empty = await openTaekil("accept");
  try {
    const pair = findEmptyPair(BIRTHS);
    expect(pair, "고른 날이 없는 짝").not.toBeNull();
    if (pair === null) return;
    await fillBirth(empty.page, "taekil", pair.birth);
    await choose(empty.page, pair.purpose, pair.month);
    await press(empty.page, "taekil", "submit");
    expect(await shows(empty.page, "taekil", "empty_reason"), "고른 날이 없는 까닭이 보인다").toBe(true);
    await overflowWhileScrolling(empty.page);
    expect(await settledSent(empty, "date_tool_result"), "빈 결과를 볼 때").toEqual([{ tool: "taekil" }]);
    expect(sent(empty, "taekil_reason_view"), "빈 결과의 까닭 버튼 보임").toEqual([]);
    expect(sent(empty, "taekil_reason_open"), "빈 결과의 까닭 펼침").toEqual([]);
  } finally {
    await empty.close();
  }

  const rejected = await openTaekil("reject");
  try {
    const { page } = rejected;
    await press(page, "taekil", "submit");
    expect(await waitStatus(page, "taekil", "input_error"), "거절함: 빈 생년월일").toBe("input_error");
    await fillBirth(page, "taekil", B1);
    await choose(page, "move", month);
    await press(page, "taekil", "submit");
    await expectTaekil(page, "거절함", B1, "move", month);
    await expectReasons(page, "거절함", B1, "move", month);
    await press(page, "taekil", "reason_toggle");
    expect((await toggleStates(page))[0], "거절함: 까닭이 접힌다").toBe("false");
    await expectNothingSent(rejected, "택일");
  } finally {
    await rejected.close();
  }
});
