// 환불 정책 문의 문장의 `{email}` 자리에 들어가는 값과 같은 값이다(`KR.ko.json`, lib/legal.ts).
import { CONTACT_EMAIL } from "@/lib/legal";

export function getRefundContact(): string {
  return CONTACT_EMAIL;
}
