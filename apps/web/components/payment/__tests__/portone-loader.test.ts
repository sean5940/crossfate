// @vitest-environment jsdom
/**
 * 포트원 결제창 스크립트를 결제창을 열 때만 붙이는지 본다(ADR-0069 2.8).
 * npm 패키지를 가져오지 않으므로 이 로더가 CDN 스크립트를 한 번 붙이고 `window.PortOne` 을 돌려줘야 한다.
 * 로더는 모듈 안에 진행 중 약속을 두므로 시험마다 모듈을 새로 읽는다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  delete window.PortOne;
  document.head.innerHTML = "";
  vi.resetModules();
});

const fakePortOne = { requestPayment: async () => ({ paymentId: "p-1" }) };

async function freshLoader() {
  return import("../portone-loader");
}

function scripts(src: string): HTMLScriptElement[] {
  return [...document.querySelectorAll<HTMLScriptElement>(`script[src="${src}"]`)];
}

describe("포트원 결제창 스크립트 로더", () => {
  it("부르기 전에는 스크립트를 붙이지 않는다", async () => {
    const { PORTONE_SDK_URL } = await freshLoader();

    expect(scripts(PORTONE_SDK_URL)).toHaveLength(0);
  });

  it("부르면 스크립트를 한 번만 붙이고 불러온 뒤 PortOne 을 돌려준다", async () => {
    const { PORTONE_SDK_URL, loadPortOne } = await freshLoader();

    const first = loadPortOne();
    const second = loadPortOne();
    const [script] = scripts(PORTONE_SDK_URL);
    window.PortOne = fakePortOne;
    script?.dispatchEvent(new Event("load"));

    expect([await first, await second, scripts(PORTONE_SDK_URL).length]).toEqual([fakePortOne, fakePortOne, 1]);
  });

  it("이미 PortOne 이 있으면 스크립트를 붙이지 않고 그것을 돌려준다", async () => {
    window.PortOne = fakePortOne;
    const { PORTONE_SDK_URL, loadPortOne } = await freshLoader();

    expect(await loadPortOne()).toBe(fakePortOne);
    expect(scripts(PORTONE_SDK_URL)).toHaveLength(0);
  });

  it("스크립트를 못 불러오면 거절하고 다음 호출이 다시 시도한다", async () => {
    const { PORTONE_SDK_URL, loadPortOne } = await freshLoader();

    const failed = loadPortOne();
    scripts(PORTONE_SDK_URL)[0]?.dispatchEvent(new Event("error"));
    await expect(failed).rejects.toThrow("[portone]");

    const retry = loadPortOne();
    window.PortOne = fakePortOne;
    scripts(PORTONE_SDK_URL)[0]?.dispatchEvent(new Event("load"));
    expect(await retry).toBe(fakePortOne);
  });
});
