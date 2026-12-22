// @vitest-environment node
/**
 * 결과 화면 인수 시험(TC-012·013·014·017). 운영 빌드 위 Playwright chromium 이다.
 *
 * 시험용 저장소는 서버 작업 폴더의 파일 `DrawStore` 다(`draw-flow.test.ts` 머리 설명).
 * 새 판 쪽지는 실제 `issueSlip` 으로, 옛 일곱 단계 기록은 `issueDraw` 로 넣는다. 시험마다 토큰을 따로 쓴다.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import type { Browser } from "playwright";

import { createFileDrawStore } from "@/server/omikuji/file-draw-store";
import type { DrawStore, IssueDrawInput, IssueSlipInput } from "@/server/omikuji/draw-store";

import { launchChromium } from "../three-js-bucket/web-server";
import {
  GRADE_TABLE,
  ITEM_TABLE,
  KEYS,
  PRICE_AFTER_NUMBER,
  allGtagCalls,
  answerConsent,
  countKey,
  eventsNamed,
  firstIndex,
  itemKey,
  keysInOrder,
  kstDaysAgo,
  newToken,
  openTab,
  ownParams,
  pageGtagCalls,
  sel,
  sleep,
  stickLabel,
  tap,
  textOf,
  visible,
  visit,
  type SlipGrade,
  type Tab,
} from "./support/kit";
import { startMeasuredWeb, type MeasuredWeb } from "./support/web";

vi.setConfig({ testTimeout: 600_000, hookTimeout: 2_400_000 });

let web: MeasuredWeb;
let browser: Browser;
let store: DrawStore;

beforeAll(async () => {
  web = await startMeasuredWeb();
  browser = await launchChromium({ webgl: true });
  store = createFileDrawStore(web.dataDir);
});

afterAll(async () => {
  await browser?.close().catch(() => undefined);
  await web?.stop();
});

interface SeededSlip {
  token: string;
  kstDay: string;
  grade: SlipGrade;
  stickNo: number;
  ok: boolean;
  drawId: string;
}

/** 쪽지 한 장을 실제 `issueSlip` 으로 넣는다. 스텁이 exhausted 를 돌려주거나 던지면 `ok` 가 거짓이다. */
async function seedSlip(token: string, daysAgo: number, grade: SlipGrade, stickNo: number): Promise<SeededSlip> {
  const kstDay = kstDaysAgo(daysAgo);
  const input: IssueSlipInput = {
    drawToken: token,
    requestKey: crypto.randomUUID(),
    kstDay,
    issuedAt: new Date(Date.now() - daysAgo * 86_400_000).toISOString(),
    outcome: { grade, stickNo, poemNo: 1, artNo: 1, itemLines: [1, 1, 1, 1, 1, 1, 1, 1] } as IssueSlipInput["outcome"],
  };
  try {
    const result = await store.issueSlip(input);
    const ok = !("status" in result) && result.stickNo === stickNo;
    return { token, kstDay, grade, stickNo, ok, drawId: "drawId" in result ? result.drawId : "" };
  } catch {
    return { token, kstDay, grade, stickNo, ok: false, drawId: "" };
  }
}

function resultUrl(kstDay: string, drawIndex = 1): string {
  return `${web.baseUrl}/omikuji/result/${kstDay}/${drawIndex}`;
}

async function openResult(tab: Tab, kstDay: string): Promise<void> {
  await visit(tab.page, resultUrl(kstDay));
  await answerConsent(tab.page, "accept");
}

describe("epic-20261220 결과 화면", () => {
  for (const [index, row] of GRADE_TABLE.entries()) {
    it(`TC-epic-20261220-012 열 등급 각각의 결과 화면에 번호·등급 이름·그림·시조 세 줄·여덟 항목·본편 길이 정한 순서로 보인다 (${row.ko})`, async () => {
      const token = newToken();
      const stickNo = 11 + index * 7;
      const seeded = await seedSlip(token, index + 1, row.grade, stickNo);
      const tab = await openTab(browser, web.baseUrl, { width: 375, token });
      try {
        await openResult(tab, seeded.kstDay);
        const page = tab.page;
        expect(await visible(page.locator(sel(KEYS.stickLine)), 15_000)).toBe(true);
        expect(seeded.ok).toBe(true);
        expect(await countKey(page, KEYS.notFoundTitle)).toBe(0);

        const order = await keysInOrder(page);
        const positions = [
          KEYS.stickLine,
          KEYS.gradeName,
          KEYS.gradeHanja,
          KEYS.resultArt,
          KEYS.sijoChojang,
          KEYS.sijoJungjang,
          KEYS.sijoJongjang,
          KEYS.itemList,
          KEYS.sajuCta,
        ].map((keys) => firstIndex(order, keys));
        expect(positions.every((position) => position >= 0)).toBe(true);
        expect([...positions].sort((a, b) => a - b)).toEqual(positions);

        expect(await textOf(page.locator(sel(KEYS.stickLine)))).toBe(stickLabel(stickNo));
        expect(await textOf(page.locator(sel(KEYS.gradeName)))).toContain(row.ko);
        expect(await textOf(page.locator(sel(KEYS.gradeHanja)))).toContain(row.hanja);

        // 별칭마다 「Key 요소 안의 img」 와 「Key 가 붙은 img」 를 따로 만든다. 묶은 선택자에 img 를 붙이면 마지막 별칭에만 붙는다.
        const artSelector = KEYS.resultArt.flatMap((key) => [`[data-ux-key="${key}"] img`, `img[data-ux-key="${key}"]`]).join(", ");
        const art = page.locator(artSelector).first();
        const src = (await art.getAttribute("src", { timeout: 3000 }).catch(() => null)) ?? "";
        expect(src).toMatch(new RegExp(`/omikuji/art/${row.grade}-\\d+\\.svg`));
        expect(((await art.getAttribute("alt", { timeout: 3000 }).catch(() => null)) ?? "").trim().length).toBeGreaterThan(0);

        for (const keys of [KEYS.sijoChojang, KEYS.sijoJungjang, KEYS.sijoJongjang]) {
          expect((await textOf(page.locator(sel(keys)))).length).toBeGreaterThan(0);
        }

        const itemPositions = ITEM_TABLE.map(({ item }) => firstIndex(order, itemKey(item)));
        expect(itemPositions.every((position) => position >= 0)).toBe(true);
        expect([...itemPositions].sort((a, b) => a - b)).toEqual(itemPositions);
        for (const { item, label } of ITEM_TABLE) {
          const text = await textOf(page.locator(sel(itemKey(item))));
          expect(text.startsWith(label) || text.includes(label), item).toBe(true);
          expect(text.replace(label, "").trim().length, item).toBeGreaterThan(0);
        }
      } finally {
        await tab.close();
      }
    });
  }

  it("TC-epic-20261220-013 새 판 결과 화면에서 저장·공유 버튼을 보이고 공유하면 공유 이벤트가 나간다", async () => {
    const token = newToken();
    const seeded = await seedSlip(token, 12, "kichi", 37);
    const tab = await openTab(browser, web.baseUrl, { width: 375, token, clipboard: true });
    try {
      await openResult(tab, seeded.kstDay);
      const shareBox = tab.page.locator(sel(KEYS.shareBox)).first();
      await shareBox.scrollIntoViewIfNeeded({ timeout: 10_000 }).catch(() => undefined);
      expect(await visible(shareBox, 15_000)).toBe(true);
      expect(await visible(tab.page.locator(sel(KEYS.stickLine)), 5000)).toBe(true);
      expect(seeded.ok).toBe(true);

      expect(await tap(tab.page.locator(sel(KEYS.copyLink)))).toBe(true);
      await sleep(1500);

      const calls = await allGtagCalls(tab.page);
      expect(eventsNamed(calls, "omikuji_share_view")).toHaveLength(1);
      const shares = eventsNamed(calls, "omikuji_share");
      expect(shares).toHaveLength(1);
      expect(shares[0]?.method).toBe("link");
      const forbidden = [String(seeded.stickNo), token, seeded.drawId].filter((value) => value.length > 0);
      for (const params of [...eventsNamed(calls, "omikuji_share_view"), ...shares]) {
        const values = Object.values(ownParams(params)).map((value) => String(value));
        expect(values.filter((value) => forbidden.some((bad) => value === bad || (bad.length > 4 && value.includes(bad))))).toEqual([]);
      }
    } finally {
      await tab.close();
    }
  });

  it("TC-epic-20261220-014 새 판 결과 화면은 흉 계열에서도 본편 길을 보이고 누르면 본편 이벤트가 나간다", async () => {
    const token = newToken();
    const good = await seedSlip(token, 13, "daikichi", 5);
    const bad = await seedSlip(token, 14, "daikyo", 95);
    const tab = await openTab(browser, web.baseUrl, { width: 375, token });
    try {
      const viewsPerPage: number[] = [];
      for (const seeded of [good, bad]) {
        await openResult(tab, seeded.kstDay);
        const cta = tab.page.locator(sel(KEYS.sajuCta)).first();
        await cta.scrollIntoViewIfNeeded({ timeout: 10_000 }).catch(() => undefined);
        expect(await visible(cta, 15_000)).toBe(true);
        expect(await visible(tab.page.locator(sel(KEYS.stickLine)), 5000)).toBe(true);
        await sleep(1000);
        viewsPerPage.push(eventsNamed(await pageGtagCalls(tab.page), "omikuji_saju_cta_view").length);
      }
      expect([good.ok, bad.ok]).toEqual([true, true]);
      expect(viewsPerPage).toEqual([1, 1]);

      expect(await tap(tab.page.locator(sel(KEYS.sajuCta)))).toBe(true);
      const moved = await tab.page.waitForURL(/\/birth/, { timeout: 15_000 }).then(
        () => true,
        () => false,
      );
      expect(moved).toBe(true);
      expect(eventsNamed(await allGtagCalls(tab.page), "omikuji_saju_cta_click")).toHaveLength(1);
      expect(await visible(tab.page.locator("form input").first())).toBe(true);
      const body = (await tab.page.locator("body").innerText().catch(() => "")) ?? "";
      expect(PRICE_AFTER_NUMBER.test(body)).toBe(false);
      expect(await tab.page.locator('a[href*="checkout"]').count()).toBe(0);
    } finally {
      await tab.close();
    }
  });

  it("TC-epic-20261220-017 옛 일곱 단계 기록의 결과 주소가 처음 결과 그대로 열리고 기록 값이 바뀌지 않는다", async () => {
    // 옛 일곱 단계와 처음 단계 이름이다. 문구 번호는 모두 1번으로 고정한다.
    const LEGACY: readonly { grade: IssueDrawInput["grade"]; ko: string; hyung: boolean }[] = [
      { grade: "daeun", ko: "대운", hyung: false },
      { grade: "jungun", ko: "중운", hyung: false },
      { grade: "soun", ko: "소운", hyung: false },
      { grade: "botong", ko: "보통", hyung: false },
      { grade: "sohyung", ko: "소흉", hyung: true },
      { grade: "junghyung", ko: "중흉", hyung: true },
      { grade: "daehyung", ko: "대흉", hyung: true },
    ];
    const token = newToken();
    const seededDays: string[] = [];
    for (const [index, legacy] of LEGACY.entries()) {
      const kstDay = kstDaysAgo(20 + index);
      seededDays.push(kstDay);
      const issued = await store.issueDraw({
        drawId: crypto.randomUUID(),
        requestKey: crypto.randomUUID(),
        token,
        kstDay,
        grade: legacy.grade,
        verseNo: 1,
        issuedAt: new Date(Date.now() - (20 + index) * 86_400_000),
      });
      expect(issued.kind).toBe("issued");
    }
    const snapshot = async () =>
      (await store.listDrawRows())
        .filter((row) => row.token === token)
        .map((row) => `${row.kstDay}/${row.drawIndex}/${row.grade}/${row.verseNo}`)
        .sort();
    const before = await snapshot();

    const tab = await openTab(browser, web.baseUrl, { width: 375, token });
    try {
      for (const [index, legacy] of LEGACY.entries()) {
        const kstDay = seededDays[index] ?? "";
        await openResult(tab, kstDay);
        const page = tab.page;
        expect(await visible(page.locator(sel(KEYS.gradeName)), 15_000), legacy.grade).toBe(true);
        expect(await textOf(page.locator(sel(KEYS.gradeName))), legacy.grade).toContain(legacy.ko);
        const first = {
          sijo: await Promise.all([KEYS.sijoChojang, KEYS.sijoJungjang, KEYS.sijoJongjang].map((keys) => textOf(page.locator(sel(keys))))),
          reading: await textOf(page.locator(sel(KEYS.reading))),
        };
        expect(first.sijo.every((line) => line.length > 0), legacy.grade).toBe(true);
        expect(first.reading.length, legacy.grade).toBeGreaterThan(0);
        for (const keys of [KEYS.stickLine, KEYS.gradeHanja, KEYS.itemList, KEYS.notFoundTitle]) {
          expect(await countKey(page, keys), `${legacy.grade} ${keys[0]}`).toBe(0);
        }
        if (legacy.hyung) {
          expect(await countKey(page, KEYS.sajuCta), legacy.grade).toBe(0);
          await sleep(500);
          expect(eventsNamed(await pageGtagCalls(page), "omikuji_saju_cta_view"), legacy.grade).toEqual([]);
        }

        // 다시 열어도 처음 결과 그대로다.
        await visit(page, resultUrl(kstDay));
        const again = {
          sijo: await Promise.all([KEYS.sijoChojang, KEYS.sijoJungjang, KEYS.sijoJongjang].map((keys) => textOf(page.locator(sel(keys))))),
          reading: await textOf(page.locator(sel(KEYS.reading))),
        };
        expect(again, legacy.grade).toEqual(first);
      }
      expect(await snapshot()).toEqual(before);
      for (const kstDay of seededDays) {
        expect(await store.findSlipByDay(token, kstDay, 1).catch(() => null), kstDay).toBeNull();
      }

      // slip 행 수를 보는 단언이 헛돌지 않게 다른 날 slip 한 장을 넣어 저장되는지 본다.
      const control = await seedSlip(token, 40, "kichi", 50);
      expect(control.ok).toBe(true);
      // 늘 null 을 돌려주는 조회도 위 null 단언을 통과하므로 넣은 대조 slip 은 찾혀야 한다.
      expect(await store.findSlipByDay(token, control.kstDay, 1).catch(() => null)).not.toBeNull();
      expect(await snapshot()).toEqual(before);
    } finally {
      await tab.close();
    }
  });
});
