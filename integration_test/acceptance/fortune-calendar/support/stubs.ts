/**
 * 호출을 세는 스텁과 대역이다. 판정 없이 부른 값을 남기고 정해 둔 값을 돌려준다.
 *
 * - `countingRequester()`: `PaymentRequester` 스텁이다. 메서드는 `requestSinglePayment` 하나뿐이라 빌링키·정기 결제를 부를 길이 없다.
 *   부를 때마다 `calls` 에 `{ orderId, amount, orderName, returnPath }` 를 쌓는다.
 * - `creatorDouble()`: `ResultCreator` 대역이다. `create` 는 부를 때마다 새 결과 id(`r-new-1`, `r-new-2`, ...)와 그 id 의
 *   소유 쿠키 `own_<id>=<서명>` 을 `setCookie` 로 낸다. 서명은 open-to-unlock `sessions.ts` 의 `ownerCookieValue` 와 같다.
 *   `create`·`remove` 호출은 각각 `creates`·`removes` 에 남는다.
 * - `blockFetch()`: 전역 `fetch` 를 막고 센다. 어떤 주소도 내보내지 않고 거부하며 주소를 `urls` 에 남긴다.
 *   integration 시험에서 결제 대행사 같은 외부 호출이 없음을 보는 데 쓴다. 전역을 바꾸므로 시험이
 *   `afterEach(() => vi.unstubAllGlobals())` 로 되돌린다. widget 시험의 지연·reject·상태 코드는 open-to-unlock `fetch-swap.ts` 를 쓴다.
 *
 * apps/web 의 타입은 `import type` 으로만 가져온다.
 */

import type { CheckoutRequest, PaymentRequester } from "@/server/fortune-calendar/payment-requester";
import type { JoinBirthInput, ResultCreator } from "@/server/groups/result-creator";

import { stubFetch } from "../../open-to-unlock/support/fetch-swap";
import { ownerCookieName, ownerCookieValue } from "../../open-to-unlock/support/sessions";

export { countingCanceller } from "../../open-to-unlock/support/stubs";

type RequestInput = Parameters<PaymentRequester["requestSinglePayment"]>[0];

export function countingRequester(): { requester: PaymentRequester; calls: RequestInput[] } {
  const calls: RequestInput[] = [];
  const requester: PaymentRequester = {
    requestSinglePayment: async (input): Promise<CheckoutRequest> => {
      calls.push(input);
      return {
        storeId: "store-test",
        channelKey: "channel-test",
        paymentId: input.orderId,
        orderName: input.orderName,
        totalAmount: input.amount,
        customData: "",
        orderId: input.orderId,
      };
    },
  };
  return { requester, calls };
}

export interface CreatorDouble {
  creator: ResultCreator;
  creates: { input: JoinBirthInput; locale: string; resultId: string }[];
  removes: string[];
}

export function creatorDouble(): CreatorDouble {
  const creates: CreatorDouble["creates"] = [];
  const removes: string[] = [];
  const creator: ResultCreator = {
    create: async (input, locale) => {
      const resultId = `r-new-${creates.length + 1}`;
      creates.push({ input, locale, resultId });
      return { resultId, setCookie: `${ownerCookieName(resultId)}=${ownerCookieValue(resultId)}` };
    },
    remove: async (resultId) => {
      removes.push(resultId);
    },
  };
  return { creator, creates, removes };
}

export function blockFetch() {
  const urls: string[] = [];
  const fn = stubFetch(async (input) => {
    const url = input instanceof Request ? input.url : String(input);
    urls.push(url);
    throw new TypeError(`시험 중에는 밖으로 보내지 않는다: ${url}`);
  });
  return { fn, urls };
}
