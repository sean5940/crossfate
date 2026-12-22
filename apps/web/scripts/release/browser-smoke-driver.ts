/**
 * 미리보기 스모크의 Playwright 드라이버 (ADR-0043 2.4, ADR-0058 6절). `preview-smoke.ts` 에서 옮겼고 동작은 그대로다.
 * Playwright 는 함수 안에서 동적 import 하므로 이 파일을 import 해도 Playwright 를 읽지 않는다.
 *
 * 운영자가 Node 로 직접 읽는 파일이다. 상대 import 에 `.ts` 확장자를 붙이고 지워도 남는 문법만 쓴다.
 */

import { CHECKOUT_PURCHASE_BUTTON_KEY, type SmokeDriver, type SmokeObservations } from "./preview-smoke.ts";

// Playwright 는 운영자 PC 에서만 쓴다. 타입 의존을 만들지 않으려고 쓰는 면만 좁게 적는다.
interface PwResponse {
  status(): number;
}
interface PwLocator {
  first(): PwLocator;
  click(): Promise<void>;
  waitFor(options: { state: "visible"; timeout: number }): Promise<void>;
  isVisible(): Promise<boolean>;
}
interface PwPage {
  goto(url: string, options: { waitUntil: "networkidle" }): Promise<PwResponse | null>;
  fill(selector: string, value: string): Promise<void>;
  locator(selector: string): PwLocator;
  getByRole(role: "button", options: { name: RegExp }): PwLocator;
  waitForURL(pattern: string, options: { timeout: number }): Promise<void>;
  url(): string;
}
interface PwBrowser {
  newPage(): Promise<PwPage>;
  close(): Promise<void>;
}
interface PwModule {
  chromium: { launch(options?: { channel: string }): Promise<PwBrowser> };
}

const NAV_TIMEOUT_MS = 15_000;

function sameOrigin(base: string, url: string): boolean {
  try {
    return new URL(url).origin === new URL(base).origin;
  } catch {
    return false;
  }
}

/**
 * Playwright 드라이버다. CI 에서 돌지 않는다. 기존 연기 테스트(`scripts/smoke.mjs`)와 같은 입력 단계로
 * 결과를 만들고 결과 화면과 결제 화면을 연다. 브라우저가 미리보기 출처를 벗어나면 그 화면은 응답 없음이다.
 */
export function createBrowserSmokeDriver(): SmokeDriver {
  return {
    async observe(baseUrl) {
      const base = baseUrl.replace(/\/+$/, "");
      const result: SmokeObservations = {
        home: { status: null },
        result: { status: null },
        checkout: { status: null, purchaseButtonVisible: false },
      };
      let browser: PwBrowser | null = null;
      try {
        const specifier = "playwright";
        const pw = (await import(specifier)) as PwModule;
        // 번들된 chromium 이 없는 환경이 흔해 시스템 Chrome 을 먼저 쓴다.
        browser = await pw.chromium.launch({ channel: "chrome" }).catch(() => pw.chromium.launch());
        const page = await browser.newPage();

        const home = await page.goto(`${base}/`, { waitUntil: "networkidle" });
        result.home.status = sameOrigin(base, page.url()) && home ? home.status() : null;

        await page.goto(`${base}/birth`, { waitUntil: "networkidle" });
        await page.fill('input[name="nickname"]', "지민");
        await page.fill('input[name="date"]', "19940315");
        await page.fill('input[name="time"]', "0720");
        await page.locator('label:has-text("여성")').click();
        await page.getByRole("button", { name: /내 운세 보기|계산하는 중/ }).click();
        await page.waitForURL("**/result/**", { timeout: NAV_TIMEOUT_MS });
        const resultUrl = page.url().split("?")[0]?.split("#")[0] ?? page.url();
        if (!sameOrigin(base, resultUrl)) return result;

        const resultPage = await page.goto(resultUrl, { waitUntil: "networkidle" });
        result.result.status = sameOrigin(base, page.url()) && resultPage ? resultPage.status() : null;

        const checkoutPage = await page.goto(`${resultUrl}/checkout`, { waitUntil: "networkidle" });
        const inOrigin = sameOrigin(base, page.url());
        result.checkout.status = inOrigin && checkoutPage ? checkoutPage.status() : null;
        if (inOrigin) {
          result.checkout.purchaseButtonVisible = await page
            .locator(`[data-ux-key="${CHECKOUT_PURCHASE_BUTTON_KEY}"]`)
            .first()
            .isVisible();
        }
      } catch {
        // 여기까지 채운 관측값이 그대로 판정 입력이다. 못 연 화면은 응답 없음으로 남는다.
      } finally {
        await browser?.close().catch(() => undefined);
      }
      return result;
    },
  };
}
