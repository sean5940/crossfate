/**
 * TC-006 「진입을 누른 결과」 도우미다.
 *
 * 결제 진입을 누르면 서버 액션이 결과 id 를 받는다. 시험은 결과 id 를 손으로 넣지 않고
 * 결과 페이지 렌더 트리의 진입 컴포넌트 prop(`action`·`targetId`)에서 얻는다.
 * 트리 걷기는 children 밖 prop 값(요소·배열)도 내려가고 async 서버 컴포넌트는 펼치지 않는다.
 *
 * 폼 칸은 SaleCheckoutForm.baseStart(76~96줄)가 보내는 값과 같다: locale·productId·targetId·consent·offerCurrency·offerAmount.
 */

import { vi } from "vitest";

import { settle } from "../../open-to-unlock/support/assert-helpers";
import type { Settled } from "../../open-to-unlock/support/assert-helpers";
import { stubPortoneEnv } from "../../fortune-calendar/support/b26-confirm-redirect";

export type EntryAction = (previous: object, formData: FormData) => Promise<unknown>;

export interface EntryProps {
  action: EntryAction;
  targetId: string;
  productId: unknown;
  sale: unknown;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

/** 렌더 트리에서 `props.action` 이 함수이고 `props.targetId` 가 문자열인 첫 요소의 prop 이다. 없으면 null. */
export function findEntryProps(root: unknown): EntryProps | null {
  const seen = new Set<object>();
  const walk = (node: unknown): EntryProps | null => {
    if (!isRecord(node) || seen.has(node)) return null;
    seen.add(node);
    if (Array.isArray(node)) {
      for (const child of node) {
        const found = walk(child);
        if (found !== null) return found;
      }
      return null;
    }
    const props = node.props;
    if (!isRecord(props)) return null;
    if (typeof props.action === "function" && typeof props.targetId === "string") {
      const product = props.product;
      return {
        action: props.action as EntryAction,
        targetId: props.targetId,
        productId: isRecord(product) ? product.id : undefined,
        sale: props.sale,
      };
    }
    for (const value of Object.values(props)) {
      const found = walk(value);
      if (found !== null) return found;
    }
    return null;
  };
  return walk(root);
}

/** 제출한 칸이다. 보고에 그대로 적을 수 있게 순서대로 낸다. */
export function formEntries(formData: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [name, value] of formData.entries()) out[name] = String(value);
  return out;
}

/** baseStart 와 같은 칸으로 FormData 를 만든다. targetId 는 prop 값 그대로다. */
export function checkoutFormData(locale: string, entry: EntryProps): FormData {
  const sale = isRecord(entry.sale) ? entry.sale : {};
  const formData = new FormData();
  formData.set("locale", locale);
  formData.set("productId", String(entry.productId));
  formData.set("targetId", entry.targetId);
  formData.set("consent", "on");
  formData.set("offerCurrency", String(sale.currency));
  formData.set("offerAmount", String(sale.amount));
  return formData;
}

/** 포트원 시험 설정을 건 채 진입 액션을 부르고 설정을 되돌린다. */
export async function pressEntry(locale: string, entry: EntryProps): Promise<{ submitted: Record<string, string>; settled: Settled<unknown> }> {
  const formData = checkoutFormData(locale, entry);
  const submitted = formEntries(formData);
  stubPortoneEnv();
  try {
    return { submitted, settled: await settle(() => entry.action({}, formData)) };
  } finally {
    vi.unstubAllEnvs();
  }
}
