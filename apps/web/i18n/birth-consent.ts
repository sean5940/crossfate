/**
 * 결과를 만들기 전 동의 칸의 문구다. 신년 운세는 입력을 저장하지 않아 안내와 칸의 말이 따로 있다. 페이지가 서버에서 골라 폼에 넘기므로 다른 언어의 브라우저 묶음에는 실리지 않는다.
 *
 * 베트남어 처리방침은 초대한 사람에게 궁합이 보이는 것에 따로 동의를 받는다고 적었다. 그 칸이 아직 없다. 베트남어를 열기 전에 초대받은 사람의 폼에 더한다.
 */
import { requiredBirthConsents, type BirthConsentField } from "@/lib/birth-consent";

import vi from "./vi/birth-consent.json";
import zhHant from "./zh-hant/birth-consent.json";

export interface BirthConsentCopy {
  notice: string;
  policyLink: string;
  items: readonly { field: BirthConsentField; label: string }[];
  error: string;
}

interface ConsentTexts {
  notice: string;
  labels: Partial<Record<BirthConsentField, string>>;
}

interface ConsentFile extends ConsentTexts {
  policyLink: string;
  error: string;
  newyear: ConsentTexts;
}

const FILES: Readonly<Record<string, ConsentFile>> = { "zh-hant": zhHant, vi };

/** 동의를 받지 않는 언어면 undefined 다. 받는 언어인데 문구가 없으면 던진다. */
export function birthConsentCopy(locale: string, screen: "result" | "newyear" = "result"): BirthConsentCopy | undefined {
  const fields = requiredBirthConsents(locale);
  if (fields.length === 0) return undefined;
  const file = FILES[locale];
  if (file === undefined) throw new Error(`동의 문구가 없는 언어입니다: ${locale}`);
  const texts = screen === "newyear" ? file.newyear : file;
  const items = fields.map((field) => {
    const label = texts.labels[field];
    if (label === undefined) throw new Error(`동의 칸 문구가 없습니다: ${locale} ${field}`);
    return { field, label };
  });
  return { notice: texts.notice, policyLink: file.policyLink, items, error: file.error };
}
