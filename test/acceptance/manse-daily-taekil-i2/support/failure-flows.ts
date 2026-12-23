/**
 * 세 화면이 똑같이 겪는 갈래다: 입력 잘못 넷, 기다림, 계산 실패, 처음 끊김, 결과를 본 뒤 끊김.
 * 갈래마다 새 문맥을 쓴다. 계산 실패와 끊김은 화면을 다 연 뒤에 만든다.
 */
import type { Browser, Page } from "playwright";
import { expect } from "vitest";

import { sleep } from "../../epic-20261220/support/kit";
import { B1, B6, type BirthSample } from "../fixtures/births";
import {
  fieldsPointingToError,
  fillBirth,
  formOf,
  openTool,
  press,
  read,
  readForm,
  statusOf,
  waitStatus,
  type Opened,
  type Tool,
} from "./screen";
import { shows } from "./results";

const SCRIPTS = /\/_next\/static\/.*\.js/;

const INPUT_ERRORS: readonly { label: string; date: readonly [string, string, string]; text: string; fields: string[] }[] = [
  { label: "빈 생년월일", date: ["", "", ""], text: "생년월일을 넣어 주세요.", fields: ["year", "month", "day"] },
  {
    label: "없는 날짜",
    date: ["1990", "2", "30"],
    text: "이 달에는 그런 날이 없어요. 날짜를 다시 확인해 주세요.",
    fields: ["day"],
  },
  {
    label: "내일",
    date: ["2027", "1", "16"],
    text: "생년월일이 오늘보다 뒤예요. 태어난 날짜를 다시 확인해 주세요.",
    fields: ["year"],
  },
  {
    label: "계산할 수 없는 해",
    date: ["1899", "5", "5"],
    text: "이 해는 아직 계산할 수 없어요. 태어난 해를 다시 확인해 주세요.",
    fields: ["year"],
  },
];

export interface FailurePlan {
  tool: Tool;
  failTitle: string;
  /** 1899년 5월 5일을 엔진에 직접 넣어 받은 오류다. */
  engineErrorFor1899(birth: BirthSample): string | null;
  /** 결과가 그 표본의 엔진 값과 같은지 단언한다. */
  expectResult(page: Page, birth: BirthSample): Promise<void>;
  /** 출생 입력 말고 더 고르는 값이다. */
  extra?: {
    choose(page: Page): Promise<void>;
    read(page: Page): Promise<unknown>;
    expected: unknown;
  };
}

export async function runFailureFlows(browser: Browser, baseUrl: string, plan: FailurePlan): Promise<void> {
  const { tool } = plan;

  const withScreen = async (branch: string, run: (opened: Opened) => Promise<void>) => {
    const opened = await openTool(browser, baseUrl, tool);
    try {
      expect(await shows(opened.page, tool, "submit"), `${branch}: 「결과 보기」 가 보인다`).toBe(true);
      await plan.extra?.choose(opened.page);
      await run(opened);
      expect(opened.errors, `${branch}: 잡히지 않은 예외`).toEqual([]);
      expect(await statusOf(opened.page, tool), `${branch}: 화면이 계속 보인다`).not.toBeNull();
    } finally {
      await opened.close();
    }
  };
  const expectKept = async (branch: string, page: Page, birth: BirthSample) => {
    expect(await readForm(page, tool), `${branch}: 넣은 출생 입력이 남는다`).toEqual(formOf(birth));
    if (plan.extra !== undefined) {
      expect(await plan.extra.read(page), `${branch}: 고른 값이 남는다`).toEqual(plan.extra.expected);
    }
  };
  const fillB1 = async (branch: string, page: Page) => {
    await fillBirth(page, tool, B1);
    await expectKept(`${branch}(누르기 전)`, page, B1);
  };
  const expectRetryWorks = async (branch: string, page: Page) => {
    expect(await press(page, tool, "retry"), `${branch}: 「다시 시도」 를 누른다`).toBe(true);
    expect(await waitStatus(page, tool, "result"), `${branch}: 다시 시도한 뒤 상태`).toBe("result");
    await plan.expectResult(page, B1);
  };

  for (const { label, date, text, fields } of INPUT_ERRORS) {
    await withScreen(label, async ({ page }) => {
      const [year, month, day] = date;
      const birth: BirthSample = { ...B1, name: label, year, month, day };
      if (year === "1899") expect(plan.engineErrorFor1899(birth), "엔진이 1899년을 거절한다").toBe("out_of_range");
      await fillBirth(page, tool, birth);
      await press(page, tool, "submit");
      expect(await waitStatus(page, tool, "input_error"), `${label}: 상태`).toBe("input_error");
      expect(await read(page, tool, "birth_error"), `${label}: 오류 글`).toBe(text);
      expect(await fieldsPointingToError(page, tool), `${label}: 고칠 칸`).toEqual(fields);
      await expectKept(label, page, birth);
    });
  }

  await withScreen("기다림", async ({ context, page }) => {
    await fillB1("기다림", page);
    await context.route(SCRIPTS, async (route) => {
      await sleep(2000);
      await route.continue().catch(() => undefined);
    });
    await press(page, tool, "submit");
    expect(await waitStatus(page, tool, "loading"), "기다림: 상태").toBe("loading");
    expect(await read(page, tool, "waiting"), "기다림: 안내 글").not.toBe("");
    await expectKept("기다림", page, B1);
    expect(await waitStatus(page, tool, "result"), "기다림: 끝난 뒤 상태").toBe("result");
    await plan.expectResult(page, B1);
  });

  await withScreen("계산 실패", async ({ context, page }) => {
    await fillB1("계산 실패", page);
    await context.route(SCRIPTS, (route) => route.abort());
    await press(page, tool, "submit");
    expect(await waitStatus(page, tool, "failed"), "계산 실패: 상태").toBe("failed");
    expect(await read(page, tool, "fail_title"), "계산 실패: 제목").toBe(plan.failTitle);
    expect(await read(page, tool, "fail_reason"), "계산 실패: 까닭").not.toBe("");
    await expectKept("계산 실패", page, B1);
    await context.unroute(SCRIPTS);
    await expectRetryWorks("계산 실패", page);
  });

  await withScreen("처음 끊김", async ({ context, page }) => {
    await fillB1("처음 끊김", page);
    await context.setOffline(true);
    await press(page, tool, "submit");
    expect(await waitStatus(page, tool, "offline"), "처음 끊김: 상태").toBe("offline");
    expect(await read(page, tool, "offline_title"), "처음 끊김: 제목").toBe("인터넷 연결이 끊겼어요");
    expect(await read(page, tool, "offline_reason"), "처음 끊김: 까닭").not.toBe("");
    await expectKept("처음 끊김", page, B1);
    await context.setOffline(false);
    await expectRetryWorks("처음 끊김", page);
  });

  await withScreen("결과를 본 뒤 끊김", async ({ context, page }) => {
    await fillB1("결과를 본 뒤 끊김", page);
    await press(page, tool, "submit");
    expect(await waitStatus(page, tool, "result"), "결과를 본 뒤 끊김: B1 상태").toBe("result");
    await plan.expectResult(page, B1);
    await context.setOffline(true);
    expect(await press(page, tool, "edit_input"), "결과를 본 뒤 끊김: 「고치기」 를 누른다").toBe(true);
    await fillBirth(page, tool, B6);
    await expectKept("결과를 본 뒤 끊김(누르기 전)", page, B6);
    await press(page, tool, "submit");
    await plan.expectResult(page, B6);
    expect(await statusOf(page, tool), "결과를 본 뒤 끊김: B6 상태").toBe("result");
  });
}
