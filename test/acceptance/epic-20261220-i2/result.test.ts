// @vitest-environment node
/**
 * 결과 화면 인수 시험(TC-002·005·009·010·011·014·015·017)이다. 운영 빌드 위 Playwright chromium 이다.
 * 쪽지 기록은 서버의 저장 파일에 직접 넣는다(`support/slip-file.ts` 머리 설명). 시험마다 토큰을 따로 쓴다.
 */
import type { Browser, Page } from "playwright";
import { afterAll, beforeAll, expect, it, vi } from "vitest";

import type { IssueDrawInput } from "@/server/omikuji/draw-store";
import { createFileDrawStore } from "@/server/omikuji/file-draw-store";

import {
  KEYS,
  allGtagCalls,
  answerConsent,
  countKey,
  firstIndex,
  keysInOrder,
  kstDaysAgo,
  newToken,
  openTab,
  pageGtagCalls,
  sel,
  sleep,
  tap,
  textOf,
  visible,
  visit,
} from "../epic-20261220/support/kit";
import { startMeasuredWeb, type MeasuredWeb } from "../epic-20261220/support/web";
import { launchChromium } from "../three-js-bucket/web-server";

import {
  HIDDEN_TERMS,
  ITEMS_V1,
  ITEMS_V2,
  JAPANESE_NUMBER_MARKS,
  OLD_GRADE_NAMES,
  OLD_ITEM_LABELS,
  OPEN_FAIL,
  RESULT_DOCUMENT_TITLE,
  gradeOf,
  stickLabel,
  termsIn,
  type Grade,
} from "./support/expected";
import { I2_KEYS, collectText, itemRows, leaks, scrollTo, settledEvents, type EventSecrets } from "./support/page";
import { insertSlips, linesV1, linesV2, poemOf, readDrawFile, slipRows, type SlipRow } from "./support/slip-file";

vi.setConfig({ testTimeout: 600_000, hookTimeout: 2_400_000 });

let web: MeasuredWeb;
let browser: Browser;

beforeAll(async () => {
  web = await startMeasuredWeb();
  browser = await launchChromium({ webgl: true });
});

afterAll(async () => {
  await browser?.close().catch(() => undefined);
  await web?.stop();
});

function resultUrl(kstDay: string): string {
  return `${web.baseUrl}/santong/result/${kstDay}/1`;
}

/** 열 등급 기록을 한 토큰으로 넣는다. */
function seedTen(edition: 1 | 2): { token: string; rows: SlipRow[] } {
  const token = newToken();
  const rows = slipRows(edition, token);
  insertSlips(web.dataDir, rows);
  return { token, rows };
}

function rowOf(rows: readonly SlipRow[], grade: Grade): SlipRow {
  const row = rows.find((entry) => entry.grade === grade);
  if (row === undefined) throw new Error(`넣은 기록에 없는 등급이다: ${grade}`);
  return row;
}

function sijoOf(page: Page): Promise<string[]> {
  return Promise.all([KEYS.sijoChojang, KEYS.sijoJungjang, KEYS.sijoJongjang].map((keys) => textOf(page.locator(sel(keys)))));
}

function secretsOf(row: SlipRow): EventSecrets {
  return {
    texts: [...linesV2(row), ...poemOf(2, row.grade, row.poemNo)],
    stickNo: row.stickNo,
    ids: [row.drawToken, row.drawId],
  };
}

/** 동의 띠가 결과 화면 버튼을 가리지 않게 첫 화면에서 먼저 동의한다. */
async function acceptConsent(page: Page): Promise<boolean> {
  await visit(page, `${web.baseUrl}/ko`);
  return answerConsent(page, "accept");
}

it("TC-epic-20261220-i2-002 첫 화면 뽑기 입구와 새 결과 화면의 보이는 글·문서 제목에 숨길 낱말이 0개다", async () => {
  const { token, rows } = seedTen(2);
  const tab = await openTab(browser, web.baseUrl, { width: 375, token });
  try {
    const page = tab.page;
    expect(await visit(page, `${web.baseUrl}/ko`)).toBe(200);
    const entry = page.locator('a[href$="/santong"]');
    expect(await entry.count(), "뽑기 입구 링크").toBeGreaterThan(0);
    // 입구 글 자체는 첫 화면 재배치를 보는 TC-crossfate-s3-design-md-004 가 본다.
    expect((await entry.allInnerTexts()).some((text) => text.trim() !== ""), "글이 있는 뽑기 입구").toBe(true);
    expect(termsIn(await collectText(page), HIDDEN_TERMS)).toEqual([]);

    for (const row of rows) {
      expect(await visit(page, resultUrl(row.kstDay)), row.grade).toBe(200);
      expect(await visible(page.locator(sel(KEYS.gradeName))), `${row.grade} 등급 이름`).toBe(true);
      expect(await scrollTo(page, KEYS.shareBox), `${row.grade} 공유 묶음`).toBe(true);
      await sleep(500);

      const art = await page
        .locator(KEYS.resultArt.map((key) => `[data-ux-key="${key}"] img`).join(", "))
        .first()
        .getAttribute("alt", { timeout: 3000 })
        .catch(() => null);
      const text = await collectText(page);
      expect(art ?? "", `${row.grade} 그림 대체 글`).not.toBe("");
      expect(text, row.grade).toContain(art ?? "");
      for (const keys of [I2_KEYS.saveImage, I2_KEYS.nativeShare, KEYS.copyLink]) {
        expect((await collectText(page, sel(keys))).trim(), `${row.grade} ${keys[0]}`).not.toBe("");
      }
      expect(termsIn(text, HIDDEN_TERMS), row.grade).toEqual([]);
      expect(await page.title(), row.grade).toBe(RESULT_DOCUMENT_TITLE);
      const robots = await page.locator('meta[name="robots"]').first().getAttribute("content", { timeout: 3000 }).catch(() => null);
      expect(robots ?? "", row.grade).toContain("noindex");
    }
  } finally {
    await tab.close();
  }
});

it("TC-epic-20261220-i2-005 열 등급 새 결과 화면마다 2판 등급 이름·한자와 「산가지 N번」 번호 줄이 보인다", async () => {
  const { token, rows } = seedTen(2);
  const tab = await openTab(browser, web.baseUrl, { width: 375, token });
  try {
    const page = tab.page;
    for (const row of rows) {
      await visit(page, resultUrl(row.kstDay));
      expect(await visible(page.locator(sel(KEYS.gradeName))), `${row.grade} 등급 이름`).toBe(true);
      const { v2 } = gradeOf(row.grade);
      expect(await textOf(page.locator(sel(KEYS.gradeName))), row.grade).toBe(v2.ko);
      expect(await textOf(page.locator(sel(KEYS.gradeHanja))), row.grade).toBe(v2.hanja);
      if (["hankichi", "suekichi", "sueshokichi"].includes(row.grade)) {
        expect(termsIn(await collectText(page), OLD_GRADE_NAMES), row.grade).toEqual([]);
      }
      const stick = await textOf(page.locator(sel(KEYS.stickLine)));
      expect(stick, row.grade).toBe(stickLabel(row.stickNo));
      expect(JAPANESE_NUMBER_MARKS.test(stick), row.grade).toBe(false);
      expect(await countKey(page, I2_KEYS.openFail), row.grade).toBe(0);
    }
  } finally {
    await tab.close();
  }
});

it("TC-epic-20261220-i2-009 열 등급 새 결과 화면마다 시조 세 줄 아래 열 항목이 정한 차례로 보이고 본편 길이 있다", async () => {
  const { token, rows } = seedTen(2);
  const tab = await openTab(browser, web.baseUrl, { width: 375, token });
  try {
    const page = tab.page;
    for (const row of rows) {
      await visit(page, resultUrl(row.kstDay));
      expect(await visible(page.locator(sel(KEYS.itemList))), `${row.grade} 항목 목록`).toBe(true);

      const order = await keysInOrder(page);
      const positions = [KEYS.sijoChojang, KEYS.sijoJungjang, KEYS.sijoJongjang, KEYS.itemList, KEYS.sajuCta].map((keys) =>
        firstIndex(order, keys),
      );
      expect(positions.filter((at) => at < 0), `${row.grade} 빠진 요소`).toEqual([]);
      expect(positions, `${row.grade} 문서 차례`).toEqual([...positions].sort((a, b) => a - b));

      expect(await sijoOf(page), row.grade).toEqual(poemOf(2, row.grade, row.poemNo));
      const lines = linesV2(row);
      const shown = await itemRows(page, KEYS.itemList);
      expect(shown, row.grade).toEqual(ITEMS_V2.map(({ key, label }, at) => ({ key, label, line: lines[at] })));
      expect(shown.filter(({ label }) => (OLD_ITEM_LABELS as readonly string[]).includes(label)), row.grade).toEqual([]);
      expect(await visible(page.locator(sel(KEYS.sajuCta))), `${row.grade} 본편 길`).toBe(true);
    }
  } finally {
    await tab.close();
  }
});

it("TC-epic-20261220-i2-010 2판 결과 화면에서 저장·공유 묶음을 보면 노출 이벤트가, 링크를 복사하면 공유 이벤트가 나가고 매개변수에 문구가 없다", async () => {
  const { token, rows } = seedTen(2);
  const row = rowOf(rows, "hankichi");
  const tab = await openTab(browser, web.baseUrl, { width: 375, token, clipboard: true });
  try {
    const page = tab.page;
    const read = () => allGtagCalls(page);
    expect(await acceptConsent(page), "동의 띠").toBe(true);
    await visit(page, resultUrl(row.kstDay));
    expect(await visible(page.locator(sel(KEYS.itemList))), "항목 목록").toBe(true);
    expect((await itemRows(page, KEYS.itemList)).map(({ line }) => line)).toEqual(linesV2(row));

    expect(await settledEvents(read, "omikuji_share_view", 0), "스크롤 전").toEqual([]);
    expect(await scrollTo(page, KEYS.shareBox)).toBe(true);
    const views = await settledEvents(read, "omikuji_share_view", 1);
    expect(views).toHaveLength(1);

    expect(await tap(page.locator(sel(KEYS.copyLink)))).toBe(true);
    const shares = await settledEvents(read, "omikuji_share", 1);
    expect(shares.map((params) => params.method)).toEqual(["link"]);
    expect(await settledEvents(read, "omikuji_share_view", 1)).toHaveLength(1);

    expect(leaks([...views, ...shares], secretsOf(row))).toEqual([]);
  } finally {
    await tab.close();
  }
});

it("TC-epic-20261220-i2-011 2판 결과 화면은 대길·대흉 모두 본편 길을 보이고 노출·누름 이벤트가 나가며 매개변수에 문구가 없다", async () => {
  const { token, rows } = seedTen(2);
  const tab = await openTab(browser, web.baseUrl, { width: 375, token });
  try {
    const page = tab.page;
    expect(await acceptConsent(page), "동의 띠").toBe(true);
    // 대흉을 나중에 열어 그 화면에서 이어 누른다
    for (const grade of ["daikichi", "daikyo"] as const) {
      const row = rowOf(rows, grade);
      await visit(page, resultUrl(row.kstDay));
      expect(await visible(page.locator(sel(KEYS.itemList))), `${grade} 항목 목록`).toBe(true);
      expect((await itemRows(page, KEYS.itemList)).map(({ line }) => line), grade).toEqual(linesV2(row));
      expect(await scrollTo(page, KEYS.sajuCta), `${grade} 본편 길`).toBe(true);
      const views = await settledEvents(() => pageGtagCalls(page), "omikuji_saju_cta_view", 1);
      expect(views, grade).toHaveLength(1);
      expect(leaks(views, secretsOf(row)), grade).toEqual([]);
    }

    expect(await tap(page.locator(sel(KEYS.sajuCta)))).toBe(true);
    const moved = await page.waitForURL(/\/birth/, { timeout: 15_000 }).then(
      () => true,
      () => false,
    );
    expect(moved, "생년월일 입력으로 이동").toBe(true);
    const clicks = await settledEvents(() => allGtagCalls(page), "omikuji_saju_cta_click", 1);
    expect(clicks).toHaveLength(1);
    expect(leaks(clicks, secretsOf(rowOf(rows, "daikyo")))).toEqual([]);
  } finally {
    await tab.close();
  }
});

it("TC-epic-20261220-i2-014 1판 쪽지 열 등급의 결과 주소가 처음 글 그대로 열리고 구설·이사 줄이 없으며 행 값이 바뀌지 않는다", async () => {
  const { token, rows } = seedTen(1);
  const before = readDrawFile(web.dataDir).slips;
  expect(before.filter((row) => row.drawToken === token)).toEqual(rows);

  const tab = await openTab(browser, web.baseUrl, { width: 375, token });
  try {
    const page = tab.page;
    for (const row of rows) {
      expect(await visit(page, resultUrl(row.kstDay)), row.grade).toBe(200);
      expect(await visible(page.locator(sel(KEYS.gradeName))), `${row.grade} 등급 이름`).toBe(true);
      const { v1 } = gradeOf(row.grade);
      expect(await textOf(page.locator(sel(KEYS.gradeName))), row.grade).toBe(v1.ko);
      expect(await textOf(page.locator(sel(KEYS.gradeHanja))), row.grade).toBe(v1.hanja);
      expect(await sijoOf(page), row.grade).toEqual(poemOf(1, row.grade, row.poemNo));

      const lines = linesV1(row);
      const shown = await itemRows(page, KEYS.itemList);
      expect(shown, row.grade).toEqual(
        ITEMS_V1.map(({ item, label }, at) => ({ key: `ux.epic_20261220.02.item_${item}`, label, line: lines[at] })),
      );
      expect(shown.filter(({ label }) => label === "이사" || label === "구설"), row.grade).toEqual([]);
      for (const keys of [I2_KEYS.itemMove, I2_KEYS.itemGossip, I2_KEYS.openFail]) {
        expect(await countKey(page, keys), `${row.grade} ${keys[0]}`).toBe(0);
      }
      expect(readDrawFile(web.dataDir).slips, `${row.grade} 행 값과 행 수`).toEqual(before);
    }
  } finally {
    await tab.close();
  }
});

/** 옛 일곱 단계의 이름과 1번 시조·풀이다. 처음 결과 글을 그대로 옮겼다. */
const LEGACY: readonly { grade: IssueDrawInput["grade"]; ko: string; sijo: readonly string[]; reading: string }[] = [
  {
    grade: "daeun",
    ko: "대운",
    sijo: ["동쪽 산 솔가지에 아침 해 걸렸으니", "먹 갈아 펴는 종이 바람마저 순하구나", "오늘은 마음 가는 길 그대로 걸으시라"],
    reading:
      "막혔던 일이 하나씩 풀리는 날이에요. 미뤄 둔 시작이 있다면 오늘 가볍게 첫걸음을 내디뎌 보세요. 좋은 일은 곁의 사람과 나눌수록 오래가요.",
  },
  {
    grade: "jungun",
    ko: "중운",
    sijo: ["들녘에 이삭 익어 고개를 숙였으니", "참새 떼 노랫소리 논두렁에 가득하다", "땀 흘린 그 자리마다 거둘 것이 있으리라"],
    reading:
      "그동안 해 온 일이 조금씩 열매를 맺는 날이에요. 눈에 띄는 성과가 아니어도 어제보다 한 걸음 나아간 게 보여요. 오늘 끝낸 일을 적어 두면 내일 힘이 돼요.",
  },
  {
    grade: "soun",
    ko: "소운",
    sijo: ["처마 끝 낙숫물이 돌 위에 떨어지니", "한 방울 또 한 방울 작은 홈을 팠구나", "서두르지 말고서 쉬엄쉬엄 가시라"],
    reading:
      "작은 일이 차곡차곡 쌓이는 날이에요. 큰 변화는 없어도 오늘 한 일은 분명히 남아요. 할 일 가운데 쉬운 것부터 하나씩 끝내 보세요.",
  },
  {
    grade: "botong",
    ko: "보통",
    sijo: ["장터에 해가 높아 사람들 오가는데", "떡장수 엿장수가 저마다 바쁘구나", "오늘은 여느 날처럼 제 할 일을 하시라"],
    reading:
      "특별한 일 없이 평소처럼 지나가는 날이에요. 무난한 하루를 잘 보내는 것도 쉬운 일이 아니에요. 늘 하던 일을 늘 하던 대로 차분히 해 보세요.",
  },
  {
    grade: "sohyung",
    ko: "소흉",
    sijo: ["소나기 지나간 뒤 길바닥이 질척하니", "새 신을 신은 날은 돌다리로 건너가오", "젖은 땅 해 나면 마르니 마음 쓰지 마시라"],
    reading:
      "오늘은 자잘한 일이 조금씩 어긋날 수 있어요. 약속 시간이 밀리거나 물건을 깜빡해도 금방 되돌릴 수 있는 일이에요. 오늘은 지나가는 소나기 같은 날이라 내일이면 맑아져요.",
  },
  {
    grade: "junghyung",
    ko: "중흉",
    sijo: ["얼음장 밑으로도 시냇물은 흐르나니", "겨울이 길다 한들 오는 봄을 어이 하리", "차가운 날일수록 손 맞잡고 가시라"],
    reading:
      "오늘은 하는 일마다 마음이 쉽게 지칠 수 있어요. 혼자 다 해내려 하지 말고 가까운 사람에게 도움을 청해 보세요. 오늘은 잠깐 추운 날씨일 뿐이고 볕 드는 날은 곧 와요.",
  },
  {
    grade: "daehyung",
    ko: "대흉",
    sijo: ["먹구름 낮게 깔려 빗소리 잦아드니", "서두른 걸음일랑 처마 밑에 쉬어 가오", "비 그친 뒤의 하늘이 더 맑은 줄 아시라"],
    reading:
      "오늘은 일이 마음먹은 대로 흘러가지 않을 수 있어요. 운세는 오늘의 날씨 같아서 내일이면 또 바뀌어요. 큰 결정은 하루 미뤄 두고 나를 아끼는 데 시간을 써 보세요.",
  },
];

it("TC-epic-20261220-i2-015 옛 일곱 단계 기록의 결과 주소가 처음 결과 그대로 열리고 기록 값이 바뀌지 않는다", async () => {
  const token = newToken();
  const store = createFileDrawStore(web.dataDir);
  // 넣은 날짜를 그대로 연다. 도중에 자정을 넘겨도 주소가 밀리지 않는다.
  const seeded = LEGACY.map((legacy, at) => ({ ...legacy, kstDay: kstDaysAgo(at + 1) }));
  for (const { grade, kstDay } of seeded) {
    const issued = await store.issueDraw({
      drawId: crypto.randomUUID(),
      requestKey: crypto.randomUUID(),
      token,
      kstDay,
      grade,
      verseNo: 1,
      issuedAt: new Date(`${kstDay}T03:00:00.000Z`),
    });
    expect(issued.kind, grade).toBe("issued");
  }
  const before = readDrawFile(web.dataDir);
  expect(before.draws.filter((row) => row.token === token).map((row) => row.grade)).toEqual(LEGACY.map(({ grade }) => grade));
  expect(before.slips.filter((row) => row.drawToken === token)).toEqual([]);

  const tab = await openTab(browser, web.baseUrl, { width: 375, token });
  try {
    const page = tab.page;
    for (const legacy of seeded) {
      expect(await visit(page, resultUrl(legacy.kstDay)), legacy.grade).toBe(200);
      expect(await visible(page.locator(sel(KEYS.gradeName))), `${legacy.grade} 단계 이름`).toBe(true);
      expect(await textOf(page.locator(sel(KEYS.gradeName))), legacy.grade).toBe(legacy.ko);
      expect(await sijoOf(page), legacy.grade).toEqual(legacy.sijo);
      expect(await textOf(page.locator(sel(KEYS.reading))), legacy.grade).toBe(legacy.reading);
      for (const keys of [KEYS.itemList, I2_KEYS.itemMove, I2_KEYS.itemGossip, I2_KEYS.openFail]) {
        expect(await countKey(page, keys), `${legacy.grade} ${keys[0]}`).toBe(0);
      }
      const after = readDrawFile(web.dataDir);
      expect(after.draws, `${legacy.grade} 옛 기록`).toEqual(before.draws);
      expect(after.slips, `${legacy.grade} 쪽지 기록`).toEqual(before.slips);
    }
  } finally {
    await tab.close();
  }
});

it("TC-epic-20261220-i2-017 없는 결과 주소를 열면 오류 상태가 그려지고 다시 열기와 뽑기 화면으로 가기가 동작한다", async () => {
  const tab = await openTab(browser, web.baseUrl, { width: 375, token: newToken() });
  try {
    const page = tab.page;
    await visit(page, `${web.baseUrl}/ko/santong`);
    expect(await visible(page.locator(sel(I2_KEYS.remaining))), "오늘 남은 횟수").toBe(true);
    const remaining = await textOf(page.locator(sel(I2_KEYS.remaining)));
    expect(remaining).not.toBe("");

    const missing = resultUrl(kstDaysAgo(20));
    await visit(page, missing);
    const landed = page.url();
    expect(await visible(page.locator(sel(I2_KEYS.openFail))), "오류 안내").toBe(true);
    expect(await textOf(page.locator(sel(I2_KEYS.openFail)))).toBe(OPEN_FAIL);
    expect(await countKey(page, KEYS.gradeName)).toBe(0);
    expect(await countKey(page, KEYS.itemList)).toBe(0);

    // 다시 열기는 화면 전체를 새로 받거나 서버 화면만 다시 받는다. 어느 쪽이든 같은 경로 요청이 는다.
    const opens = () => tab.requests.filter((request) => new URL(request.url).pathname === new URL(landed).pathname).length;
    await sleep(1000);
    const opened = opens();
    expect(await tap(page.locator(sel(I2_KEYS.openRetry))), "다시 열기").toBe(true);
    await sleep(3000);
    expect(opens(), "같은 주소를 다시 부른 수").toBeGreaterThan(opened);
    expect(new URL(page.url()).pathname).toBe(new URL(landed).pathname);
    expect(await visible(page.locator(sel(I2_KEYS.openFail))), "다시 연 뒤 오류 안내").toBe(true);

    expect(await tap(page.locator(sel(I2_KEYS.backToDraw))), "뽑기 화면으로 가기").toBe(true);
    const moved = await page
      .waitForURL((url) => /^(\/ko)?\/santong\/?$/.test(url.pathname), { timeout: 15_000 })
      .then(
        () => true,
        () => false,
      );
    expect(moved).toBe(true);
    expect(await visible(page.locator(sel(I2_KEYS.remaining)))).toBe(true);
    expect(await textOf(page.locator(sel(I2_KEYS.remaining)))).toBe(remaining);
  } finally {
    await tab.close();
  }
});
