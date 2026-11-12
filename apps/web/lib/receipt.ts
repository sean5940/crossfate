/**
 * 결제 직후 보여 주는 계약 내용 줄.
 *
 * 구매 기록과 상품, 사업자 정보로 줄을 만든다. 같은 입력이면 같은 문자열이 나와야
 * 서버와 브라우저의 하이드레이션이 어긋나지 않는다. 그래서 현재 시각을 읽지 않는다.
 * 금액과 시각도 Intl 을 쓰지 않고 직접 찍는다. ICU 버전마다 결과가 다를 수 있다.
 */

import type { Locale, Product } from "@crossfate/narrate";

import { getOpenStepContractMessages } from "../components/open-step/checkout-messages";
import { CHECKOUT_LEGAL_MESSAGES_HAEYO_KO } from "../components/open-step/legal-editions";
import type { Purchase } from "./db";
import { getMessages } from "../i18n/messages";
import { formatPrice } from "../server/global-launch/sale-offer";
import { BUSINESS, BUSINESS_EN, CONTACT_EMAIL } from "./legal";

export interface ReceiptField {
  key: string;
  value: string;
}

const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

/** 해요체 판 청약철회 문장이다. 새 판 문구가 비어 있는 동안은 빈 문자열이고 어느 화면도 읽지 않는다. */
export const RECEIPT_WITHDRAWAL_KO: string = CHECKOUT_LEGAL_MESSAGES_HAEYO_KO["luck-deep"].withdrawalNotice;

/** 영수증 제공 방법 칸의 새 문장이다. 채우는 일은 이후 task 가 하고 지금은 빈 문자열이다. */
export const RECEIPT_DELIVERY_METHOD_KO = "";

/**
 * 계약 내용 줄에 적을 사업자. 영어 화면은 영어 약관과 같은 영문 표기(`BUSINESS_EN`)를 쓰고
 * 그 밖의 언어는 한국어 표기를 쓴다.
 */
export function receiptBusiness(locale: Locale): { company: string } {
  return locale === "en" ? BUSINESS_EN : BUSINESS;
}

/**
 * 구매 기록의 통화로 금액을 찍는다. 판매 제안 가격 줄(`formatPriceLine`)과 같은 표기다.
 * USD 는 "US$1.99" 다. KRW 는 영어 화면이면 "₩1,000" 이고 그 밖의 언어는 지금까지처럼 "1,000원" 이다.
 */
function formatPaidAmount(purchase: Purchase, amount: number, locale: Locale): string {
  return formatPrice(purchase.currency ?? "KRW", amount, locale === "en" ? "en" : "ko");
}

/** UTC 기준 ISO 시각을 한국 시각 "YYYY-MM-DD HH:mm" 으로 바꾼다. 읽을 수 없으면 null. */
function formatKst(iso: string): string | null {
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return null;
  return new Date(ms + KST_OFFSET_MS).toISOString().slice(0, 16).replace("T", " ");
}

/**
 * 결과를 만든 브라우저(소유자)에게만 계약 내용 줄을 낸다.
 *
 * 결과·궁합 주소는 공유되고 구매 기록은 주소를 연 누구에게나 보인다. 결제 번호와 금액까지
 * 링크를 받은 사람에게 보이면 안 되므로 소유자가 아니면 null 이다.
 */
export function receiptForOwner(
  owner: boolean,
  purchase: Purchase | null,
  product: Pick<Product, "name">,
  business: { company: string },
  locale: Locale,
): ReceiptField[] | null {
  if (!owner || !purchase) return null;
  return receiptFields(purchase, product, business, locale);
}

/**
 * 계약 내용 줄. 결제가 끝난 기록(settled, 결제 아이디 있음, 환불 없음)에만 만든다.
 * 무료 기간 기록이나 환불된 기록은 null 이다.
 */
export function receiptFields(
  purchase: Purchase,
  product: Pick<Product, "name">,
  business: { company: string },
  locale: Locale,
): ReceiptField[] | null {
  if (!purchase.settled || !purchase.paymentId || purchase.refundedAt) return null;
  if (purchase.amount === null) return null;
  const paidAt = formatKst(purchase.paidAt);
  if (paidAt === null) return null;

  const ui = getMessages(locale).ui;
  return [
    { key: "company", value: business.company },
    { key: "product", value: product.name },
    { key: "amount", value: formatPaidAmount(purchase, purchase.amount, locale) },
    { key: "paidAt", value: paidAt },
    { key: "paymentNo", value: purchase.paymentId },
    { key: "delivery", value: getOpenStepContractMessages(locale).deliveryMethod },
    { key: "withdrawal", value: ui.paywall.withdrawalNote },
    { key: "contact", value: CONTACT_EMAIL },
  ];
}
