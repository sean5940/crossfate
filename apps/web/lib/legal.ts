/**
 * 약관과 정책.
 *
 * 유료 상품을 두면 이용약관과 개인정보처리방침과 환불 정책이 있어야 한다.
 * 사업자 정보는 상호·대표자·주소·전화·사업자등록번호·호스팅 제공자를 채웠다.
 * 통신판매업 신고번호는 아직 없어 비워 두고 화면에서는 그 줄을 뺀다. 없는 것을
 * 있는 것처럼 적지 않는다.
 *
 * 약관은 번역으로 옮기지 않는다. 나라마다 소비자보호·개인정보·디지털 콘텐츠
 * 판매·점술 관련 법을 따로 분석해 그 나라 약관을 쓴다. 한 언어를 여러 나라가
 * 쓰므로 약관은 '나라 × 언어' 판(edition)으로 둔다. 파일은 i18n/legal/<나라>.<언어>.json
 * 이다. 현지 검토를 마치기 전의 판은 draft 로 두고 화면에 내보내지 않는다.
 */

import { productList, type Locale } from "@crossfate/narrate";

import { fmt } from "@/i18n/format";
import aeAr from "@/i18n/legal/AE.ar.json";
import egAr from "@/i18n/legal/EG.ar.json";
import hkZhHant from "@/i18n/legal/HK.zh-hant.json";
import idId from "@/i18n/legal/ID.id.json";
import jpJa from "@/i18n/legal/JP.ja.json";
import krKo from "@/i18n/legal/KR.ko.json";
import myEn from "@/i18n/legal/MY.en.json";
import phEn from "@/i18n/legal/PH.en.json";
import sgEn from "@/i18n/legal/SG.en.json";
import thTh from "@/i18n/legal/TH.th.json";
import twZhHant from "@/i18n/legal/TW.zh-hant.json";
import vnVi from "@/i18n/legal/VN.vi.json";

/**
 * 문의 창구. 개인정보 보호법이 처리방침에 적게 하는 연락처라 사업자 등록 전에도
 * 둔다. Cloudflare Email Routing 으로 운영자 메일함에 넘긴다.
 */
export const CONTACT_EMAIL = "contact@crossfate.app";

/** 사업자 정보. 통신판매업 신고번호는 받으면 채운다. */
export const BUSINESS = {
  serviceName: "교차운세",
  company: "제이콤비네이터(J-Combinator)",
  representative: "정성일",
  registrationNumber: "815-35-01854",
  address: "서울특별시 중랑구 겸재로15길 41-3, 302호 (면목동, 대성쉐르빌)",
  phone: "0502-1922-5940",
  hostingProvider: "Cloudflare, Inc.",
  /** 통신판매업 신고를 마치면 채운다. */
  mailOrderRegistrationNumber: "",
  paymentProvider: "",
} as const;

/** businessReady 와 businessFooterFields 가 함께 보는 사업자 정보 최소 형태. */
interface BusinessFields {
  company: string;
  representative: string;
  address: string;
  registrationNumber: string;
  hostingProvider: string;
  phone: string;
  mailOrderRegistrationNumber: string;
}

/** 상호·대표자·주소·사업자등록번호·호스팅 제공자 다섯 필수 필드가 모두 찼는지 본다. */
export function businessReady(business: BusinessFields = BUSINESS): boolean {
  return Boolean(
    business.company &&
      business.representative &&
      business.address &&
      business.registrationNumber &&
      business.hostingProvider,
  );
}

/**
 * 공정위 조회 링크를 띄울지 본다. 공정위 페이지는 통신판매업 신고를 마친
 * 사업자만 싣는다. 신고 전에 링크를 걸면 캡차를 넘긴 뒤 "검색된 정보가
 * 없습니다" 창이 뜨고 캡차로 되돌아온다.
 */
export function ftcLookupReady(
  business: Pick<BusinessFields, "mailOrderRegistrationNumber"> = BUSINESS,
): boolean {
  return Boolean(business.mailOrderRegistrationNumber);
}

/** 공정위 사업자 정보 조회 링크. 등록번호의 하이픈을 지우고 붙인다. */
export function ftcBusinessLookupUrl(registrationNumber: string): string {
  return `https://www.ftc.go.kr/bizCommPop.do?wrkr_no=${registrationNumber.replace(/-/g, "")}`;
}

/**
 * 화면 footer 와 약관 카드에 그릴 사업자 정보 줄. 필수 다섯 필드가 덜 찼으면
 * businessReady 가 거짓이라 빈 배열을 낸다. 전화·통신판매업 신고번호는 선택
 * 칸이라 비어 있으면 그 줄만 뺀다.
 */
export function businessFooterFields(
  business: BusinessFields = BUSINESS,
): { key: string; value: string }[] {
  if (!businessReady(business)) return [];
  return [
    { key: "company", value: business.company },
    { key: "representative", value: business.representative },
    { key: "address", value: business.address },
    ...(business.phone ? [{ key: "phone", value: business.phone }] : []),
    { key: "email", value: CONTACT_EMAIL },
    { key: "registrationNumber", value: business.registrationNumber },
    ...(business.mailOrderRegistrationNumber
      ? [{ key: "mailOrderRegistrationNumber", value: business.mailOrderRegistrationNumber }]
      : []),
    { key: "hostingProvider", value: business.hostingProvider },
  ];
}

export interface LegalSection {
  heading: string;
  paragraphs: string[];
}

/** 바뀌기 전에 적용하던 판. 문서 본문과 같은 모양이고 제목으로 어느 때 판인지 밝힌다. */
export interface LegalVersion {
  title: string;
  updatedAt: string;
  intro: string;
  sections: LegalSection[];
}

export interface LegalDocument {
  slug: string;
  title: string;
  description: string;
  updatedAt: string;
  intro: string;
  sections: LegalSection[];
  /** 이전 판을 여는 링크 문구. previous 가 있는 문서만 갖는다. */
  previousLabel?: string;
  /** 바뀌기 전 판들. 최신순이다. */
  previous?: LegalVersion[];
}

/**
 * 주소에 쓰는 문서 이름. 언어와 상관없이 같다. commerce 는 일본 특정상거래법 표기처럼
 * 그 나라 법이 따로 요구하는 문서라 모든 판에 있지는 않다.
 */
export const LEGAL_SLUGS = ["terms", "privacy", "refund", "commerce"] as const;

/** 약관 판. 한 나라의 법을 기준으로 한 언어로 쓴 약관 묶음이다. */
export interface LegalEdition {
  /** ISO 3166-1 두 글자. */
  country: string;
  locale: Locale;
  /** live 만 화면에 나간다. draft 는 현지 법률 검토 전이다. */
  status: "live" | "draft";
  docs: LegalDocument[];
}

/**
 * 약관 판 목록. 초안(draft)은 docs/research/legal 의 나라별 조사를 근거로 썼고
 * 현지 법률 검토 전이다. 검토를 마치면 live 로 바꾼다. 그 전에 그 나라에서
 * 바꿔야 할 화면·코드는 docs/legal-launch-checklist.md 에 모아 둔다.
 */
export const EDITIONS: LegalEdition[] = [
  { country: "KR", locale: "ko", status: "live", docs: krKo },
  { country: "JP", locale: "ja", status: "draft", docs: jpJa },
  { country: "TW", locale: "zh-hant", status: "draft", docs: twZhHant },
  { country: "HK", locale: "zh-hant", status: "draft", docs: hkZhHant },
  { country: "TH", locale: "th", status: "draft", docs: thTh },
  { country: "VN", locale: "vi", status: "draft", docs: vnVi },
  { country: "ID", locale: "id", status: "draft", docs: idId },
  { country: "MY", locale: "en", status: "draft", docs: myEn },
  { country: "SG", locale: "en", status: "draft", docs: sgEn },
  { country: "PH", locale: "en", status: "draft", docs: phEn },
  { country: "AE", locale: "ar", status: "draft", docs: aeAr },
  { country: "EG", locale: "ar", status: "draft", docs: egAr },
];

/**
 * 이 화면 언어로 보여 줄 약관 판.
 *
 * 한 언어를 여러 나라가 쓰면 접속한 나라의 판을 먼저 고른다. 없으면 그 언어의
 * 첫 판이다. 운영 중인(live) 판이 없는 언어에는 약관 화면이 없다.
 */
export function editionFor(locale: Locale, visitorCountry?: string | null): LegalEdition | undefined {
  const live = EDITIONS.filter((e) => e.locale === locale && e.status === "live");
  return live.find((e) => e.country === visitorCountry?.toUpperCase()) ?? live[0];
}

/**
 * 화면에 보여 줄 약관 문서. 유료 상품 목록과 문의 메일을 본문의 {prices}, {email}
 * 자리에 넣는다. 한 언어를 여러 나라가 쓰면 접속한 나라의 판을 고른다.
 */
export function legalDocs(locale: Locale, visitorCountry?: string | null): LegalDocument[] {
  const prices = productList(locale).map((p) => `${p.name} ${p.priceLabel}`).join(", ");
  const fill = (sections: LegalSection[]) =>
    sections.map((s) => ({
      ...s,
      paragraphs: s.paragraphs.map((p) => fmt(p, { prices, email: CONTACT_EMAIL })),
    }));
  return (editionFor(locale, visitorCountry)?.docs ?? []).map((doc) => ({
    ...doc,
    sections: fill(doc.sections),
    // 이전 판 본문에도 같은 자리 표시가 있다. 이전 판이 없는 문서에는 previous 를 만들지 않는다
    ...(doc.previous && {
      previous: doc.previous.map((v) => ({ ...v, sections: fill(v.sections) })),
    }),
  }));
}

export function findLegal(
  locale: Locale,
  slug: string,
  visitorCountry?: string | null,
): LegalDocument | undefined {
  return legalDocs(locale, visitorCountry).find((d) => d.slug === slug);
}
