/**
 * 미리보기 스모크 (ADR-0043 2.4).
 */

export type SmokeCheckId = "home" | "result" | "checkout" | "checkout_purchase_button";

export const SMOKE_CHECK_LABELS_KO: Record<SmokeCheckId, string> = {
  home: "홈",
  result: "결과 화면",
  checkout: "결제 화면",
  checkout_purchase_button: "결제 화면 구매 버튼",
};

/** 결제 화면 구매 버튼의 `data-ux-key` 값이다(`components/checkout/CheckoutScreen.tsx`). */
export const CHECKOUT_PURCHASE_BUTTON_KEY = "ux.open_to_unlock.04.pay_button";

/** `status` 가 null 이면 응답 없음이나 출처 벗어남이다. */
export interface PageObservation {
  status: number | null;
}

export interface SmokeObservations {
  home: PageObservation;
  result: PageObservation;
  checkout: PageObservation & { purchaseButtonVisible: boolean };
}

export interface SmokeCheck {
  id: SmokeCheckId;
  ok: boolean;
  detail: string;
}

function pageCheck(id: SmokeCheckId, observation: PageObservation): SmokeCheck {
  const { status } = observation;
  const label = SMOKE_CHECK_LABELS_KO[id];
  if (status === null) return { id, ok: false, detail: `${label}: 응답 없음` };
  if (status >= 500) return { id, ok: false, detail: `${label}: 상태 ${status}` };
  return { id, ok: true, detail: `${label}: 상태 ${status}` };
}

/**
 * 늘 넷이고 위 순서다. 응답 없음·500 이상만 실패다. 구매 버튼은 보임·안 보임을 적기만 한다.
 * 서비스를 무료로 풀어(ADR-0069 2.8) 결제 화면에 구매 버튼이 없는 것이 정상이라 실패로 세지 않는다.
 */
export function evaluateSmoke(observations: SmokeObservations): SmokeCheck[] {
  const button = observations.checkout.purchaseButtonVisible;
  const label = SMOKE_CHECK_LABELS_KO.checkout_purchase_button;
  return [
    pageCheck("home", observations.home),
    pageCheck("result", observations.result),
    pageCheck("checkout", observations.checkout),
    { id: "checkout_purchase_button", ok: true, detail: `${label}: ${button ? "보임" : "안 보임"}` },
  ];
}

/** throw 하지 않는다. 실패는 관측값으로 낸다. */
export interface SmokeDriver {
  observe(baseUrl: string): Promise<SmokeObservations>;
}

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

/** 못 연 화면이 있을 때 처음부터 보는 횟수. 다 채우면 마지막 관측값을 낸다. */
export const SMOKE_ATTEMPTS = 3;
const SMOKE_RETRY_WAIT_MS = 10_000;

/**
 * 미리보기 버전을 올린 직후에 폼 제출이 응답하지 않는 일이 있었다(2026-12-22 두 번, 몇 분 뒤에는 정상).
 * 응답 없음일 때만 다시 본다. 500 이상은 앱 결함이라 곧바로 낸다.
 */
export function withSmokeRetry(
  driver: SmokeDriver,
  wait: (ms: number) => Promise<void> = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
): SmokeDriver {
  return {
    async observe(baseUrl) {
      let seen = await driver.observe(baseUrl);
      for (let attempt = 1; attempt < SMOKE_ATTEMPTS; attempt += 1) {
        const statuses = [seen.home.status, seen.result.status, seen.checkout.status];
        if (!statuses.includes(null) || statuses.some((status) => status !== null && status >= 500)) break;
        await wait(SMOKE_RETRY_WAIT_MS);
        seen = await driver.observe(baseUrl);
      }
      return seen;
    },
  };
}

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
  return withSmokeRetry({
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
      } catch (error) {
        console.error(`미리보기 스모크가 멈춘 까닭: ${error instanceof Error ? error.message.split("\n")[0] : String(error)}`);
        // 여기까지 채운 관측값이 그대로 판정 입력이다. 못 연 화면은 응답 없음으로 남는다.
      } finally {
        await browser?.close().catch(() => undefined);
      }
      return result;
    },
  });
}
