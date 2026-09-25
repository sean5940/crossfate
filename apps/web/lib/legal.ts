/**
 * 약관과 정책.
 *
 * 유료 상품을 두면 이용약관과 개인정보처리방침과 환불 정책이 있어야 한다.
 * 사업자 정보는 아직 정해지지 않았으므로 비워 두되, 비어 있다는 것을
 * 화면에 그대로 밝힌다. 없는 것을 있는 것처럼 적지 않는다.
 *
 * 지금 본문은 한국 법을 기준으로 쓴 한국어판 하나다(i18n/ko/legal.json).
 * 다른 나라로 열 때는 번역으로 옮기지 않는다. 나라마다 소비자보호·개인정보·
 * 디지털 콘텐츠 판매·점술 관련 법을 따로 분석해 그 나라 약관을 쓴다.
 * 한 언어를 여러 나라가 쓰므로 약관은 언어가 아니라 나라 단위로 둔다.
 */

import { productList, type Locale } from "@crossfate/narrate";

import { fmt } from "@/i18n/format";
import { getMessages } from "@/i18n/messages";

/**
 * 문의 창구. 개인정보 보호법이 처리방침에 적게 하는 연락처라 사업자 등록 전에도
 * 둔다. Cloudflare Email Routing 으로 운영자 메일함에 넘긴다.
 */
export const CONTACT_EMAIL = "contact@crossfate.app";

/** 사업자 정보. 등록을 마치면 채운다. */
export const BUSINESS = {
  serviceName: "교차운세",
  /** 아직 정해지지 않은 값은 비워 둔다. */
  company: "",
  representative: "",
  registrationNumber: "",
  address: "",
  paymentProvider: "",
} as const;

export function businessReady(): boolean {
  return Boolean(BUSINESS.company && BUSINESS.registrationNumber);
}

export interface LegalSection {
  heading: string;
  paragraphs: string[];
}

export interface LegalDocument {
  slug: string;
  title: string;
  description: string;
  updatedAt: string;
  intro: string;
  sections: LegalSection[];
}

/** 주소에 쓰는 문서 이름. 언어와 상관없이 같다. */
export const LEGAL_SLUGS = ["terms", "privacy", "refund"] as const;

/** 유료 상품 목록과 문의 메일을 본문의 {prices}, {email} 자리에 넣는다. */
export function legalDocs(locale: Locale): LegalDocument[] {
  const prices = productList(locale).map((p) => `${p.name} ${p.priceLabel}`).join(", ");
  return getMessages(locale).legal.map((doc) => ({
    ...doc,
    sections: doc.sections.map((s) => ({
      ...s,
      paragraphs: s.paragraphs.map((p) => fmt(p, { prices, email: CONTACT_EMAIL })),
    })),
  }));
}

export function findLegal(locale: Locale, slug: string): LegalDocument | undefined {
  return legalDocs(locale).find((d) => d.slug === slug);
}
