/**
 * 포트원 결제창 스크립트를 결제창을 열 때 처음 불러온다 (ADR-0069 2.8).
 *
 * 무료 열기 동안 클라이언트 번들에 결제 모듈이 실리지 않게 npm 패키지를 가져오지 않는다. 동적 import 도 쓰지 않는다.
 * npm 패키지도 안에서는 같은 CDN 스크립트를 붙여 `window.PortOne` 을 쓴다. 여기서는 그 일을 직접 한다.
 * 결제 갈래(무료 열기를 끈 경우)는 결제창을 열 때만 이 함수를 부르므로 결제하지 않는 화면은 스크립트를 받지 않는다.
 */

export const PORTONE_SDK_URL = "https://cdn.portone.io/v2/browser-sdk.js";

/** 결제창 요청이다. 필드는 포트원 V2 `requestPayment` 요청을 그대로 따른다. */
export type PortOnePaymentRequest = Record<string, unknown>;

/** 결제창 응답이다. `code` 가 있으면 실패·취소다. */
export interface PortOnePaymentResponse {
  paymentId: string;
  code?: string;
  message?: string;
}

export interface PortOneBrowser {
  /** 응답이 없으면 모바일 결제창으로 이동한 것이다. */
  requestPayment(request: PortOnePaymentRequest): Promise<PortOnePaymentResponse | undefined>;
}

declare global {
  interface Window {
    PortOne?: PortOneBrowser;
  }
}

let loading: Promise<PortOneBrowser> | null = null;

/** 결제창 스크립트를 한 번만 붙이고 `window.PortOne` 을 돌려준다. 실패하면 다음 호출이 다시 시도한다. */
export function loadPortOne(): Promise<PortOneBrowser> {
  if (loading !== null) return loading;
  loading = new Promise<PortOneBrowser>((resolve, reject) => {
    if (window.PortOne) {
      resolve(window.PortOne);
      return;
    }
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${PORTONE_SDK_URL}"]`);
    const script = existing ?? document.createElement("script");
    script.addEventListener("load", () => {
      if (window.PortOne) resolve(window.PortOne);
      else reject(new Error("[portone] 결제창 스크립트를 불러왔지만 PortOne 이 없다"));
    });
    script.addEventListener("error", () => reject(new Error("[portone] 결제창 스크립트를 불러오지 못했다")));
    if (!existing) {
      script.src = PORTONE_SDK_URL;
      (document.head ?? document.body).appendChild(script);
    }
  });
  loading.catch(() => {
    loading = null;
  });
  return loading;
}
