// 시험 진입점이라 운영 코드가 import 하지 않는다.
import { decodeCustomData } from "@/lib/payment/verify";
import type { PaymentCheckout } from "@/lib/purchase";
import type { PortOneCheckoutParams } from "@/server/payment/checkout-params";

export interface CheckoutTarget {
  productId: string | null;
  targetId: string | null;
}

const RETURN_PATH = /^\/api\/payment\/return\/[^/]+\/([^/]+)\/([^/?#]+)/;

/**
 * 결제창 요청 값에서 상품 id 와 대상 id 를 읽는다.
 * customData 를 먼저 읽고, 비었거나 해석되지 않으면 redirectUrl 경로에서 읽는다. 둘 다 안 되면 둘 다 null 이다.
 */
export function readCheckoutTarget(checkout: PaymentCheckout | PortOneCheckoutParams): CheckoutTarget {
  const custom = decodeCustomData(checkout.customData);
  if (custom) return { productId: custom.productId, targetId: custom.targetId };

  if ("redirectUrl" in checkout) {
    const matched = RETURN_PATH.exec(checkout.redirectUrl);
    if (matched?.[1] && matched[2]) {
      try {
        return { productId: matched[1], targetId: decodeURIComponent(matched[2]) };
      } catch {
        return { productId: null, targetId: null };
      }
    }
  }
  return { productId: null, targetId: null };
}
