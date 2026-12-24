/** 결과를 만들기 전 동의 칸의 문구다. 페이지가 서버에서 골라 폼에 넘기므로 다른 언어의 브라우저 묶음에는 실리지 않는다. */
import { requiredBirthConsents, type BirthConsentField } from "@/lib/birth-consent";

import vi from "./vi/birth-consent.json";
import zhHant from "./zh-hant/birth-consent.json";

export interface BirthConsentCopy {
  notice: string;
  policyLink: string;
  items: readonly { field: BirthConsentField; label: string }[];
  error: string;
}

interface ConsentFile {
  notice: string;
  policyLink: string;
  labels: Partial<Record<BirthConsentField, string>>;
  error: string;
}

const FILES: Readonly<Record<string, ConsentFile>> = { "zh-hant": zhHant, vi };

/** 동의를 받지 않는 언어면 undefined 다. 받는 언어인데 문구가 없으면 던진다. */
export function birthConsentCopy(locale: string): BirthConsentCopy | undefined {
  const fields = requiredBirthConsents(locale);
  if (fields.length === 0) return undefined;
  const file = FILES[locale];
  if (file === undefined) throw new Error(`동의 문구가 없는 언어입니다: ${locale}`);
  const items = fields.map((field) => {
    const label = file.labels[field];
    if (label === undefined) throw new Error(`동의 칸 문구가 없습니다: ${locale} ${field}`);
    return { field, label };
  });
  return { notice: file.notice, policyLink: file.policyLink, items, error: file.error };
}
