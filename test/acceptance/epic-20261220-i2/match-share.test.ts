// @vitest-environment node
/**
 * 무료 열기 빌드의 궁합 공유 상자 인수 시험(TC-018)이다. 운영 빌드 위 Playwright chromium 이다.
 * 궁합은 앞 에픽 `paid.test.ts` 처럼 서버의 저장 파일에 직접 넣고 구매 기록은 두지 않는다.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

import type { Browser } from "playwright";
import { afterAll, beforeAll, expect, it, vi } from "vitest";

import { isFreeOpen } from "@/server/paid-sale/free-open";

import { openTab, sel, textOf, visible, visit } from "../epic-20261220/support/kit";
import { startMeasuredWeb, type MeasuredWeb } from "../epic-20261220/support/web";
import { launchChromium } from "../three-js-bucket/web-server";

import { FREE_NOTICE, PRICE, termsIn } from "./support/expected";
import { I2_KEYS, KAKAO_INIT, NATIVE_SHARE_INIT, collectText, scrollTo } from "./support/page";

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

/** 지어낸 생년월일 둘로 궁합 하나를 넣고 아이디를 돌려준다. */
function seedMatch(): string {
  const file = path.join(web.dataDir, "store.json");
  const db = existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>) : {};
  const createdAt = new Date().toISOString();
  const [a, b, id] = [crypto.randomUUID(), crypto.randomUUID(), crypto.randomUUID()];
  const readings = {
    ...(db.readings as object | undefined),
    [a]: { id: a, input: { date: "1990-05-15" }, createdAt },
    [b]: { id: b, input: { date: "1992-11-03" }, createdAt },
  };
  const matches = { ...(db.matches as object | undefined), [id]: { id, a, b, createdAt } };
  mkdirSync(web.dataDir, { recursive: true });
  writeFileSync(
    file,
    JSON.stringify({ ...db, readings, matches, purchases: db.purchases ?? {}, reactions: db.reactions ?? [] }, null, 2),
    "utf8",
  );
  return id;
}

it("TC-epic-20261220-i2-018 무료 열기 빌드의 새 브라우저 궁합 공유 상자에 결제·가격 글이 없고 무료 안내 한 줄이 보인다", async () => {
  expect(isFreeOpen(), "전제가 깨졌다: 무료 열기가 꺼져 있다").toBe(true);

  const id = seedMatch();
  const tab = await openTab(browser, web.baseUrl, { width: 375, extraInit: [KAKAO_INIT, NATIVE_SHARE_INIT] });
  try {
    const page = tab.page;
    expect(await visit(page, `${web.baseUrl}/ko/match/${id}`)).toBe(200);
    expect(await scrollTo(page, I2_KEYS.matchShareBox), "공유 상자").toBe(true);
    for (const keys of [I2_KEYS.matchShareTitle, I2_KEYS.matchShareKakao, I2_KEYS.matchShareCopy, I2_KEYS.matchShareNative]) {
      expect(await visible(page.locator(sel(I2_KEYS.matchShareBox)).locator(sel(keys))), keys[0]).toBe(true);
    }

    const text = await collectText(page, sel(I2_KEYS.matchShareBox));
    expect(termsIn(text, ["결제", "구매"])).toEqual([]);
    expect(PRICE.test(text), "가격 꼴").toBe(false);
    const notice = page.locator(sel(I2_KEYS.matchShareBox)).locator(sel(I2_KEYS.freeNotice));
    expect(await notice.count(), "무료 안내 줄 수").toBe(1);
    expect(await visible(notice)).toBe(true);
    expect(await textOf(notice)).toBe(FREE_NOTICE);
  } finally {
    await tab.close();
  }
});
