/**
 * 주소만 열어서는 나오지 않는 뽑기·결과·공유 화면의 상태다. 실패, 소진, 지난 날짜, 없는 주소가 여기 든다.
 * 공개 화면 목록(`screens.ts`)은 응답 200 과 언어 고르기까지 보므로 이 상태들을 섞지 않는다.
 */
import type { Page } from "playwright";

import { KEYS, holdDraw, kstDaysAgo, kstToday, newToken, sel, visible, visit, type KeyAlias } from "../../epic-20261220/support/kit";
import { I2_KEYS } from "../../epic-20261220-i2/support/page";
import { insertSlips, type SlipRow } from "../../epic-20261220-i2/support/slip-file";
import { resultPathOf, type Seed } from "./seed";

/** `filled` 는 화면 명세가 채운 버튼으로 정한 것이다. 명세가 모양을 정하지 않은 링크는 비워 둔다. */
export interface StateControl {
  name: string;
  selector: string;
  filled?: boolean;
}

export interface DrawState {
  name: string;
  /** 이 상태를 여는 브라우저의 뽑기 토큰이다. */
  token: string;
  /** 상태를 연다. 열지 못하면 거짓이다. */
  enter(page: Page): Promise<boolean>;
  controls: readonly StateControl[];
}

const RETRY: KeyAlias = ["ux.omikuji_draw.01.retry_button", "ux.epic_20261119_i2.01.retry_button"];
const REDRAW: KeyAlias = ["ux.omikuji_draw.02.redraw", "ux.epic_20261119_i2.02.redraw"];
const SHARED_NOT_FOUND: KeyAlias = ["ux.omikuji_draw.03.not_found_link", "ux.epic_20261119_i2.03.not_found_link"];

/** Key 가 없는 링크라 글로 찾아 이 표지를 붙인다. */
const GO_TEXT = "오늘의 운세 뽑으러 가기";
const GO_MARK = "data-go-probe";

/** 뽑기 요청에 500 을 준다. */
async function failDraws(page: Page): Promise<void> {
  await page.route("**/api/omikuji/draws", (route) =>
    route.request().method() === "POST"
      ? route.fulfill({ status: 500, contentType: "application/json", body: "{}" })
      : route.fallback(),
  );
}

/** 뽑기 요청을 붙잡아 둔다. 문맥을 닫으면 요청도 끝난다. */
async function holdDraws(page: Page): Promise<() => number> {
  let held = 0;
  await page.route("**/api/omikuji/draws", (route) => {
    if (route.request().method() !== "POST") return route.fallback();
    held += 1;
    return undefined;
  });
  return () => held;
}

export function drawStates(baseUrl: string, dataDir: string, seed: Seed): DrawState[] {
  const sample = seed.slips[0];
  if (sample === undefined) throw new Error("뽑기 기록이 없다");
  const open = async (page: Page, path: string) => (await visit(page, `${baseUrl}${path}`)) !== 0;
  /** 오늘 `count` 번 뽑은 기록이다. 자정을 넘기지 않게 화면을 열기 바로 전에 넣는다. */
  const drawnToday = (token: string, count: number): SlipRow[] => {
    const kstDay = kstToday();
    const rows = Array.from({ length: count }, (_, at) => ({
      ...sample,
      drawId: crypto.randomUUID(),
      requestKey: crypto.randomUUID(),
      drawToken: token,
      kstDay,
      drawIndex: at + 1,
      issuedAt: new Date().toISOString(),
    }));
    insertSlips(dataDir, rows);
    return rows;
  };
  const [soldOut, once] = [newToken(), newToken()];

  return [
    {
      name: "뽑기 응답 대기",
      token: newToken(),
      enter: async (page) => {
        const held = await holdDraws(page);
        if (!(await open(page, "/ko/omikuji")) || !(await holdDraw(page))) return false;
        for (let i = 0; i < 50 && held() === 0; i += 1) await page.waitForTimeout(200);
        return held() === 1 && (await visible(page.locator(sel(I2_KEYS.waitingMessage)), 20_000));
      },
      // 화면 명세는 기다리는 동안 「흔들기 시작」 을 누를 수 없는 꼴로 남긴다. 그 꼴의 색은 정하지 않아 높이와 모서리만 본다.
      controls: [{ name: "흔들기 시작", selector: sel(KEYS.shakeStart) }],
    },
    {
      name: "뽑기 실패",
      token: newToken(),
      enter: async (page) => {
        await failDraws(page);
        return (await open(page, "/ko/omikuji")) && (await holdDraw(page));
      },
      controls: [{ name: "다시 시도", selector: sel(RETRY), filled: true }],
    },
    {
      name: "뽑기 소진",
      token: soldOut,
      enter: (page) => {
        drawnToday(soldOut, 3);
        return open(page, "/ko/omikuji");
      },
      controls: [{ name: "오늘 마지막 결과 다시 보기", selector: sel(KEYS.lastResultLink), filled: true }],
    },
    {
      name: "오늘 결과",
      token: once,
      enter: async (page) => {
        const [row] = drawnToday(once, 1);
        return row !== undefined && open(page, resultPathOf(row));
      },
      controls: [{ name: "다시 뽑기", selector: sel(REDRAW) }],
    },
    {
      name: "지난 날짜 결과",
      token: seed.token,
      enter: async (page) => {
        if (!(await open(page, resultPathOf(sample)))) return false;
        return page
          .locator("a", { hasText: GO_TEXT })
          .first()
          .evaluate((node, mark) => node.setAttribute(mark, ""), GO_MARK, { timeout: 20_000 })
          .then(
            () => true,
            () => false,
          );
      },
      controls: [{ name: GO_TEXT, selector: `[${GO_MARK}]` }],
    },
    {
      name: "결과 열기 실패",
      token: newToken(),
      enter: (page) => open(page, `/ko/omikuji/result/${kstDaysAgo(20)}/1`),
      controls: [
        { name: "다시 열기", selector: sel(I2_KEYS.openRetry), filled: true },
        { name: "뽑기 화면으로 가기", selector: sel(I2_KEYS.backToDraw), filled: false },
      ],
    },
    {
      name: "없는 공유",
      token: newToken(),
      enter: (page) => open(page, "/ko/omikuji/s/S3NoSuchShr1"),
      controls: [{ name: GO_TEXT, selector: sel(SHARED_NOT_FOUND) }],
    },
  ];
}
