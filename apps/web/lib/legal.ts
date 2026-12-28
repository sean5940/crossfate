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

import { localePath } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import aeAr from "@/i18n/legal/AE.ar.json";
import egAr from "@/i18n/legal/EG.ar.json";
import freeOpenRevision from "@/i18n/legal/free-open-revision.json";
import globalEn from "@/i18n/legal/GLOBAL.en.json";
import hkZhHant from "@/i18n/legal/HK.zh-hant.json";
import idId from "@/i18n/legal/ID.id.json";
import jpJa from "@/i18n/legal/JP.ja.json";
import krKo from "@/i18n/legal/KR.ko.json";
import myEn from "@/i18n/legal/MY.en.json";
import paymentProvidersRevision from "@/i18n/legal/payment-providers-revision.json";
import phEn from "@/i18n/legal/PH.en.json";
import privacy2027Revision from "@/i18n/legal/privacy-2027-revision.json";
import sgEn from "@/i18n/legal/SG.en.json";
import thTh from "@/i18n/legal/TH.th.json";
import twZhHant from "@/i18n/legal/TW.zh-hant.json";
import vnVi from "@/i18n/legal/VN.vi.json";
import wishSlipRevision from "@/i18n/legal/wish-slip-revision.json";

import { buildNotice, englishDate, koreanDate, kstDate, type Notice, type NoticeText } from "./notice";

/**
 * 문의 창구. 개인정보 보호법이 처리방침에 적게 하는 연락처라 사업자 등록 전에도
 * 둔다. Cloudflare Email Routing 으로 운영자 메일함에 넘긴다.
 */
export const CONTACT_EMAIL = "contact@crossfate.app";

/** 사업자 정보. */
export const BUSINESS = {
  serviceName: "교차운세",
  company: "제이콤비네이터(J-Combinator)",
  representative: "정성일",
  registrationNumber: "815-35-01854",
  address: "서울특별시 중랑구 겸재로15길 41-3, 302호 (면목동, 대성쉐르빌)",
  phone: "0502-1922-5940",
  hostingProvider: "Cloudflare, Inc.",
  /** 2026-10-12 중랑구청 통신판매업 신고증의 번호. */
  mailOrderRegistrationNumber: "제2026-서울중랑-1270호",
  /**
   * 공정위 사업자 정보 공개 페이지에 이 신고가 실린 것을 사람이 확인했는가. 2026-10-12 사용자가
   * 조회 링크로 들어가 조회되는 것을 확인했다. 구청 신고는 공정위 DB 에 늦게 올라와 그 전에
   * 링크를 걸면 캡차 뒤 "검색된 정보가 없습니다" 창만 뜬다.
   */
  ftcListed: true,
  /**
   * 결제대행사. 한국 밖에서 접속해 결제해도 포트원을 거쳐 KG이니시스(해외카드 특약)가 원화로 처리한다(2026-11-01 결정).
   * 화면에 그리지 않는 기록용 값이다. 화면 문구는 약관 판 JSON 이 갖는다.
   */
  paymentProvider: "포트원(PortOne), KG이니시스",
} as const;

/**
 * 영어 약관 아래 사업자 칸에 쓰는 영문 표기다. 2026-10-30 사용자가 영문 값으로 채우라고 정하고 표기는 에이전트에게 맡겼다.
 * 대표자는 로마자로 옮기고 주소는 도로명 주소 영문 표기 순서(호·번지·도로명·구·시·나라)로 적었다.
 */
export const BUSINESS_EN = {
  company: "J-Combinator",
  representative: "Sungil Jung",
  registrationNumber: BUSINESS.registrationNumber,
  address: "302, 41-3, Gyeomjae-ro 15-gil, Jungnang-gu, Seoul, Republic of Korea",
  phone: BUSINESS.phone,
  hostingProvider: BUSINESS.hostingProvider,
  mailOrderRegistrationNumber: "No. 2026-Seoul Jungnang-1270",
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
 * 없습니다" 창이 뜨고 캡차로 되돌아온다. 신고번호가 있어도 공정위 DB 에
 * 실린 것을 확인하기 전(ftcListed 가 false)에는 띄우지 않는다.
 */
export function ftcLookupReady(
  business: Pick<BusinessFields, "mailOrderRegistrationNumber"> & { ftcListed?: boolean } = BUSINESS,
): boolean {
  return Boolean(business.mailOrderRegistrationNumber) && business.ftcListed !== false;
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

/** 판 JSON 에 적는 공지 문구다. */
export interface LegalNoticeText extends NoticeText {
  /** 첫 화면 띠에 쓸 글. 바꾸는 까닭까지 첫 화면에 알릴 이용약관 판만 갖는다. */
  homeMessage?: string;
}

export interface LegalSection {
  heading: string;
  paragraphs: string[];
}

/** 문서 첫머리에 두는 바뀐 점 요약과 바로 앞 판으로 가는 링크 문구. previousDate 는 그 판의 적용일이다. */
export interface LegalChangeSummary {
  text: string;
  previousLabel: string;
  previousDate: string;
}

/** 바뀌기 전에 적용하던 판. 문서 본문과 같은 모양이고 제목으로 어느 때 판인지 밝힌다. */
export interface LegalVersion {
  title: string;
  updatedAt: string;
  intro: string;
  sections: LegalSection[];
  /**
   * 그 판의 개정 공지 문구. 적용 전에 맨 위에 있다가 더 새 판이 생겨 이전 판으로 내려간 판만 갖는다.
   * 지난 시각으로 그릴 때 `legalDocAt` 이 그 판의 예고 공지를 다시 낸다.
   */
  notice?: LegalNoticeText;
  /** 그 판이 본문일 때 첫머리에 보일 바뀐 점 요약. */
  changeSummary?: LegalChangeSummary;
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
  /**
   * 개정 공지 문구. 이용약관의 문구는 첫 화면 띠가 쓴다(`termsNotice`).
   * 다른 문서의 문구는 적용일 전 그 문서 화면 맨 위에 뜬다(`legalDocAt`).
   */
  notice?: LegalNoticeText;
  /** 적용일 전 새 판을 여는 접힘 문구. 적용일 전에 새 판을 미리 보여 줄 문서만 갖는다. */
  upcomingLabel?: string;
  /** 적용일 전 새 판의 제목. {date} 는 적용일로 채운다. */
  upcomingTitle?: string;
  /** 맨 위 판의 바뀐 점 요약. 적용일 전에는 `legalDocAt` 이 지금 판의 요약으로 바꿔 싣는다. */
  changeSummary?: LegalChangeSummary;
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
 * 결제대행사 개정(해외 접속 결제의 결제사·가격 명시) 판의 적용일(한국 날짜 "YYYY-MM-DD"). 이 한 값이 그 판을 켜고 끈다.
 *
 * 한국어 이용약관에는 한국 밖에서 접속하면 리포트가 2,900원이고 이때도 KG이니시스가 원화로 처리한다는 점을,
 * 영어 이용약관·처리방침에는 결제사 이름(PortOne·KG Inicis)과 해외 가격을 더한다.
 * 적용일은 KG이니시스 해외카드 특약 승인과 해외 결제 스위치(OVERSEAS_SALES)를 켜는 날에 묶여 아직 모른다.
 * null 인 동안에는 새 판도 개정 공지도 어느 화면에도
 * 나오지 않고 지금 판이 그대로 나간다. 날짜를 넣으면 `payment-providers-revision.json` 의 바뀐 문장을 지금
 * 맨 위 판에 갈아 끼운 새 판이 맨 위로 오고 지금 판은 이전 판(previous 첫째)으로 내려간다. 그 뒤는 처리방침
 * 2026-11-06 판과 같다. 적용일 전 TERMS_NOTICE_LEAD_DAYS 일부터 첫 화면 띠와 문서 화면 공지가 뜨고
 * 적용일이 되면 새 판이 본문이 된다.
 *
 * 날짜는 오늘부터 예고 기간(7일, 이용자에게 불리하면 30일)이 남는 날로 넣는다. 예고 시작일이 지금 맨 위 판의
 * 적용일보다 앞서면 아직 적용 전인 판을 지금 판으로 보이게 되므로 테스트가 막는다.
 */
export const PAYMENT_PROVIDERS_EFFECTIVE_DATE: string | null = null;

/**
 * 무료 공개 개정(모든 리포트를 무료로 열고 새 결제를 받지 않음) 판의 적용일(한국 날짜 "YYYY-MM-DD").
 * 적용일을 적는 자리는 여기 하나다. 약관·환불 정책 본문과 공지와 판 제목의 날짜가 모두 이 값에서 나온다.
 *
 * 문장은 `free-open-revision.json` 에 있고 한국어 판과 공통 영어 판의 이용약관·환불 정책에 얹는다. 2026-10-23 판은
 * 고치지 않고 이전 판으로 내린다. 약관이 적용일 7일 전부터 알린다고 약속하므로 배포가 이 날짜의 7일 전보다 늦어지면
 * 날짜를 그만큼 뒤로 미룬다. 결제대행사 개정과는 함께 켜지 못한다. 두 개정이 이용약관의 같은 적용일 문장을 바꾸어
 * 뒤에 얹는 이 개정이 바탕 문장을 찾지 못하고 던진다. 다시 유료로 바꿀 때는 이 판 위에 얹을 문장을 새로 쓴다.
 */
export const FREE_OPEN_TERMS_EFFECTIVE_DATE = "2026-12-30";

/**
 * 1,000원 소원지 개정(소원지의 값·글·환불 기준을 더함) 판의 적용일(한국 날짜 "YYYY-MM-DD").
 *
 * 문장은 `wish-slip-revision.json` 에 있고 한국어 판과 공통 영어 판의 이용약관·환불 정책에 얹는다. 무료 공개 개정 판의
 * 문장을 바탕으로 썼으므로 그 판이 있을 때만 그 위에 쌓는다. 12월 30일 판은 이미 알린 글이라 고치지 않는다.
 * 처리방침의 소원지 문장은 2027년 1월 판에 들어 있어 세 문서의 적용일이 같아야 한다. 소원지는 이 날보다 먼저
 * 판다(`lib/wish/product.ts` 의 `WISH_SALE_START`). 그동안 사는 사람에게는 이 판을 먼저 적용하는 데 결제 화면에서 따로 동의를 받는다.
 */
export const WISH_SLIP_TERMS_EFFECTIVE_DATE = "2027-01-08";

/**
 * 처리방침 2027년 1월 판(실제로 다루는 정보에 맞춰 문장을 고침)의 적용일(한국 날짜 "YYYY-MM-DD").
 *
 * 본문 문장은 `privacy-2027-revision.json` 에 있고 한국어 판과 공통 영어 판의 처리방침에 얹는다. 본문 밖에서 끼우는
 * 반응 기록 항목과 Google Analytics 항목의 새 글은 `privacy-2027-sections.json` 에 있고 같은 날 바뀐다
 * (`components/legal/privacy-inserts.ts`). 처리방침이 적용일 7일 전부터 알린다고 약속하므로 배포가 그보다 늦어지면
 * 날짜를 그만큼 뒤로 미룬다. 결제대행사 개정과는 함께 켜지 못한다. 두 개정이 영어 처리방침의 같은 문장을 바꾼다.
 */
export const PRIVACY_2027_EFFECTIVE_DATE = "2027-01-08";

/** 개정 판 JSON 의 문서 하나. 적지 않은 절과 문단은 바탕 판 그대로다. */
interface RevisionPatch {
  previousTitle: string;
  previousLabel?: string;
  upcomingLabel: string;
  upcomingTitle: string;
  notice: LegalNoticeText;
  /** 새 판 첫머리의 바뀐 점 요약. */
  changeSummary?: LegalChangeSummary;
  /** 소개 문단을 바꿀 때만 적는다. */
  intro?: string;
  /** from 문단을 to 문단들로 갈아 끼운다. */
  replace?: { from: string; to: string[] }[];
  /** 제목이 from 인 절을 to 절로 갈아 끼운다. */
  replaceSections?: { from: string; to: LegalSection }[];
  /** 제목이 after 인 절 바로 뒤에 새 절을 끼운다. 적은 차례로 끼우므로 앞에서 끼운 절 뒤에도 이어 끼울 수 있다. */
  insertAfter?: { after: string; section: LegalSection }[];
  /** 본문 전체를 새로 쓸 때만 적는다. */
  sections?: LegalSection[];
}

const PAYMENT_PROVIDERS_REVISION: Record<string, Record<string, RevisionPatch>> = paymentProvidersRevision;
const FREE_OPEN_REVISION: Record<string, Record<string, RevisionPatch>> = freeOpenRevision;
const PRIVACY_2027_REVISION: Record<string, Record<string, RevisionPatch>> = privacy2027Revision;
const WISH_SLIP_REVISION: Record<string, Record<string, RevisionPatch>> = wishSlipRevision;

/** 판 이름. 영어는 공통 영어 판이고 나머지는 '나라.언어' 다(editions.ts 의 pickLegalEdition 과 같은 꼴). */
function editionKey(locale: Locale, visitorCountry?: string | null): string | null {
  if (locale === "en") return "GLOBAL.en";
  const edition = editionFor(locale, visitorCountry);
  return edition ? `${edition.country}.${edition.locale}` : null;
}

/** 판의 날짜를 그 판 언어의 표기로 찍는다. 영어 판만 영어 꼴이다. */
export function legalDateText(locale: Locale, date: string): string {
  return locale === "ko" ? koreanDate(date) : englishDate(date);
}

/**
 * 지금 맨 위 판에 개정 문장을 갈아 끼워 새 판을 만들고 지금 판을 이전 판 맨 앞으로 내린다.
 * from 문단이나 절, 새 절을 끼울 앞 절을 찾지 못하면 던진다. 바탕 판 문장이 바뀌어 개정이 조용히 빠지는 일을 막는다.
 */
export function applyRevision(
  doc: LegalDocument,
  patch: RevisionPatch,
  effectiveDate: string,
  locale: Locale,
): LegalDocument {
  const dateText = legalDateText(locale, effectiveDate);
  const dated = (text: string) => text.replaceAll("{effectiveDate}", dateText);
  const datedSection = (s: LegalSection): LegalSection => ({ heading: s.heading, paragraphs: s.paragraphs.map(dated) });
  const replace = patch.replace ?? [];
  const replaceSections = patch.replaceSections ?? [];
  const used = new Set<string>();
  const patched = doc.sections.map((s) => {
    const whole = replaceSections.find((r) => r.from === s.heading);
    if (whole) {
      used.add(whole.from);
      return datedSection(whole.to);
    }
    return {
      ...s,
      paragraphs: s.paragraphs.flatMap((p) => {
        const hit = replace.find((r) => r.from === p);
        if (!hit) return [p];
        used.add(hit.from);
        return hit.to.map(dated);
      }),
    };
  });
  const missing = [...replaceSections, ...replace].filter((r) => !used.has(r.from));
  if (missing.length > 0) {
    throw new Error(`${doc.slug} 개정 문장의 바탕 문단을 찾지 못했습니다: ${missing[0]!.from.slice(0, 40)}`);
  }
  const sections = patch.sections?.map(datedSection) ?? patched;
  for (const { after, section } of patch.insertAfter ?? []) {
    const at = sections.findIndex((s) => s.heading === after);
    if (at < 0) throw new Error(`${doc.slug} 개정에서 새 절을 끼울 앞 절을 찾지 못했습니다: ${after}`);
    sections.splice(at + 1, 0, datedSection(section));
  }
  const before: LegalVersion = {
    title: fmt(patch.previousTitle, { date: legalDateText(locale, doc.updatedAt) }),
    updatedAt: doc.updatedAt,
    intro: doc.intro,
    sections: doc.sections,
    // 이 판도 아직 적용 전일 수 있다. 그때 이 판을 알리던 글이 사라지지 않게 남긴다(`legalDocAt`).
    ...(doc.notice && { notice: doc.notice }),
    // 새 판의 적용일 전까지는 이 판이 본문이라 첫머리의 바뀐 점 요약도 남긴다(`legalDocAt`).
    ...(doc.changeSummary && { changeSummary: doc.changeSummary }),
  };
  return {
    ...doc,
    updatedAt: effectiveDate,
    intro: patch.intro ?? doc.intro,
    sections,
    notice: patch.notice,
    changeSummary: patch.changeSummary,
    upcomingLabel: patch.upcomingLabel,
    upcomingTitle: patch.upcomingTitle,
    previousLabel: doc.previousLabel ?? patch.previousLabel,
    previous: [before, ...(doc.previous ?? [])],
  };
}

/**
 * 자리 표시를 채우기 전의 판 문서. 적용일이 정해진 개정을 바탕 판 위에 차례로 쌓는다. 이용약관과 환불 정책은 소원지 개정 판이,
 * 처리방침은 2027년 1월 판이 맨 위다.
 * 이용약관만 읽는 곳은 privacyDate 에 null 을 넘긴다.
 */
function rawLegalDocs(
  locale: Locale,
  visitorCountry: string | null | undefined,
  revisionDate: string | null,
  freeOpenDate: string | null,
  privacyDate: string | null,
  wishSlipDate: string | null = WISH_SLIP_TERMS_EFFECTIVE_DATE,
): LegalDocument[] {
  // 영어 화면은 접속 나라와 무관하게 공통 영어 판 하나를 쓴다(ADR-0014). editions.ts 가 이 파일을 가져오므로 여기서 직접 가른다
  const base: LegalDocument[] = locale === "en" ? globalEn : (editionFor(locale, visitorCountry)?.docs ?? []);
  const key = editionKey(locale, visitorCountry);
  if (!key) return base;

  const stack = (docs: LegalDocument[], revision: Record<string, Record<string, RevisionPatch>>, date: string | null) => {
    const patches = date ? revision[key] : undefined;
    if (!date || !patches) return docs;
    return docs.map((doc) => {
      const patch = Object.hasOwn(patches, doc.slug) ? patches[doc.slug] : undefined;
      return patch ? applyRevision(doc, patch, date, locale) : doc;
    });
  };
  const paid = stack(base, PAYMENT_PROVIDERS_REVISION, revisionDate);
  const free = stack(paid, FREE_OPEN_REVISION, freeOpenDate);
  // 소원지 개정은 무료 공개 개정 판의 문장을 바탕으로 쓴다. 그 판을 빼고 보는 시험에서는 함께 뺀다.
  const wish = stack(free, WISH_SLIP_REVISION, freeOpenDate && wishSlipDate);
  return stack(wish, PRIVACY_2027_REVISION, privacyDate);
}

/**
 * 화면에 보여 줄 약관 문서. 유료 상품 목록과 문의 메일을 본문의 {prices}, {email}
 * 자리에 넣는다. 한 언어를 여러 나라가 쓰면 접속한 나라의 판을 고른다.
 * revisionDate·freeOpenDate·privacyDate·wishSlipDate 는 시험이 날짜를 넣는 용도라 화면은 기본값을 쓴다.
 */
export function legalDocs(
  locale: Locale,
  visitorCountry?: string | null,
  revisionDate: string | null = PAYMENT_PROVIDERS_EFFECTIVE_DATE,
  freeOpenDate: string | null = FREE_OPEN_TERMS_EFFECTIVE_DATE,
  privacyDate: string | null = PRIVACY_2027_EFFECTIVE_DATE,
  wishSlipDate: string | null = WISH_SLIP_TERMS_EFFECTIVE_DATE,
): LegalDocument[] {
  const prices = productList(locale).map((p) => `${p.name} ${p.priceLabel}`).join(", ");
  const fill = (sections: LegalSection[]) =>
    sections.map((s) => ({
      ...s,
      paragraphs: s.paragraphs.map((p) => fmt(p, { prices, email: CONTACT_EMAIL })),
    }));
  return rawLegalDocs(locale, visitorCountry, revisionDate, freeOpenDate, privacyDate, wishSlipDate).map((doc) => ({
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

/**
 * 결제를 켜며 개정한 약관·처리방침·환불 정책을 적용한 날(한국 날짜). 이용약관 판 JSON 맨 위 판의 updatedAt 과 같다.
 * 처리방침은 2026-11-06 판(직장 그룹)이 따로 있다. 그 적용일은 판 JSON 의 updatedAt 이고 `legalDocAt` 이 읽는다.
 * 결제대행사 개정 판의 적용일은 PAYMENT_PROVIDERS_EFFECTIVE_DATE, 무료 공개 개정 판의 적용일은
 * FREE_OPEN_TERMS_EFFECTIVE_DATE, 소원지 개정 판의 적용일은 WISH_SLIP_TERMS_EFFECTIVE_DATE 다.
 */
export const TERMS_EFFECTIVE_DATE = "2026-10-23";

/** 적용일 며칠 전부터 첫 화면에 알리는가. 이용자에게 불리한 개정이라 30일이 필요하면 이 값을 고친다. */
export const TERMS_NOTICE_LEAD_DAYS = 7;

/**
 * 알릴 판을 고른다. 적용일이 오늘이거나 아직 오지 않은 판 가운데 가장 가까운 판이다. 없으면 null 이다.
 * 적용 전인 판이 둘일 때 맨 위 판만 보면 먼저 적용할 판의 알림이 사라진다.
 */
export function nearestEditionToNotify(
  doc: Pick<LegalDocument, "updatedAt" | "notice" | "previous">,
  now: Date,
): { updatedAt: string; notice?: LegalNoticeText } | null {
  const today = kstDate(now);
  if (today === null) return null;
  // 판은 최신순이라 뒤로 갈수록 적용일이 이르다.
  return [doc, ...(doc.previous ?? [])].filter((edition) => edition.updatedAt >= today).at(-1) ?? null;
}

/**
 * 첫 화면에 띄울 약관 개정 공지. 운영 판(영어는 공통 영어 판)의 이용약관에서 `nearestEditionToNotify` 가 고른 판에
 * notice 문구가 있고 지금이 공지 기간 안일 때만 값을 낸다. 문구의 링크는 이 언어의 이용약관 화면을 가리킨다.
 * effectiveDate·revisionDate·freeOpenDate 는 테스트가 날짜를 넣는 용도라 화면은 기본값을 쓴다.
 */
export function termsNotice(
  locale: Locale,
  now: Date,
  effectiveDate?: string,
  revisionDate: string | null = PAYMENT_PROVIDERS_EFFECTIVE_DATE,
  freeOpenDate: string | null = FREE_OPEN_TERMS_EFFECTIVE_DATE,
): Notice | null {
  const terms = rawLegalDocs(locale, undefined, revisionDate, freeOpenDate, null).find((d) => d.slug === "terms");
  const edition = terms && nearestEditionToNotify(terms, now);
  if (!edition?.notice) return null;
  return termsNoticeWith(locale, now, edition.notice, effectiveDate ?? edition.updatedAt);
}

/**
 * 첫 화면에 띄울 약관 개정 공지다. 뜨는 기간·날짜·링크는 `termsNotice` 와 같고 글만 한 줄로 바꾼다.
 * 알릴 판에 첫 화면용 글(homeMessage)이 있으면 그 글을 쓰고 없으면 받은 message 를 쓴다.
 * 첫 화면에는 결제 이야기를 두지 않으므로 바뀌는 내용은 링크 끝의 전문이 알린다(ADR-0078 2.6).
 */
export function homeTermsNotice(locale: Locale, now: Date, message: string): Notice | null {
  const terms = rawLegalDocs(
    locale,
    undefined,
    PAYMENT_PROVIDERS_EFFECTIVE_DATE,
    FREE_OPEN_TERMS_EFFECTIVE_DATE,
    null,
  ).find((d) => d.slug === "terms");
  const edition = terms && nearestEditionToNotify(terms, now);
  if (!edition?.notice) return null;
  const { linkLabel, homeMessage } = edition.notice;
  return termsNoticeWith(locale, now, { linkLabel, message: homeMessage ?? message }, edition.updatedAt);
}

function termsNoticeWith(
  locale: Locale,
  now: Date,
  text: NoticeText,
  effectiveDate: string,
): Notice | null {
  return buildNotice(now, {
    text,
    href: localePath(locale, "/legal/terms"),
    effectiveDate,
    leadDays: TERMS_NOTICE_LEAD_DAYS,
    formatDate: (date) => legalDateText(locale, date),
  });
}

/** 적용일 전 새 판을 담는 자리의 id. 개정 공지 링크가 이 자리를 가리킨다. */
export const UPCOMING_VERSION_ANCHOR = "upcoming-version";

/** 한 시각에 화면이 보여 줄 문서. */
export interface LegalDocumentAt {
  /** 그 시각에 적용 중인 판을 본문으로 둔 문서. */
  doc: LegalDocument;
  /** 적용일이 아직 오지 않은 새 판. 없으면 null 이다. */
  upcoming: LegalVersion | null;
  /** 문서 화면 맨 위의 개정 공지. 공지 기간 밖이거나 문구가 없으면 null 이다. */
  notice: Notice | null;
}

/**
 * 판 JSON 의 맨 위 판은 가장 새 판이다. 그 판의 updatedAt(적용일, 한국 날짜)이 아직 오지 않았으면
 * 바로 앞 판(previous 첫째)을 지금 판으로 보여 주고 새 판은 따로 낸다. 적용일 이전 판정은 서버 시계로 한다.
 * 적용일 전 TERMS_NOTICE_LEAD_DAYS 일부터는 문서의 notice 문구로 공지를 낸다. 적용일이 되면 새 판이
 * 지금 판이 되고 공지는 내려간다. 처리방침이 "적용일 7일 전부터 이 페이지에 알립니다"라고 약속한 자리다.
 *
 * 적용일이 오지 않은 판이 둘 이상일 수 있다(적용 전 판을 두고 그 뒤 판을 또 더한 경우, 지난 시각으로 그리는 시험).
 * 그래서 맨 위 판부터 최신순으로 내려가며 적용일이 지난 첫 판을 지금 판으로 둔다. 새 판으로는 그 바로 다음 판만
 * 미리 보이고 공지도 그 판의 notice 로 낸다. 이전 판으로 내려간 판의 notice 는 그 판 항목에 남겨 둔다.
 */
export function legalDocAt(doc: LegalDocument, now: Date, locale: Locale): LegalDocumentAt {
  const today = kstDate(now);
  const previous = doc.previous ?? [];
  if (today === null || today >= doc.updatedAt || previous.length === 0) {
    return { doc, upcoming: null, notice: null };
  }

  const chain: LegalVersion[] = [
    {
      title: doc.title,
      updatedAt: doc.updatedAt,
      intro: doc.intro,
      sections: doc.sections,
      notice: doc.notice,
      changeSummary: doc.changeSummary,
    },
    ...previous,
  ];
  // 모든 판의 적용일이 아직 오지 않았으면 가장 옛 판을 지금 판으로 둔다(판이 둘뿐일 때의 예전 동작과 같다).
  const found = chain.findIndex((v) => v.updatedAt <= today);
  const at = found === -1 ? chain.length - 1 : found;
  const inForce = chain[at]!;
  const next = chain[at - 1]!;

  const upcoming: LegalVersion = {
    title: fmt(doc.upcomingTitle ?? "{date}", { date: legalDateText(locale, next.updatedAt) }),
    updatedAt: next.updatedAt,
    intro: next.intro,
    sections: next.sections,
  };
  const current: LegalDocument = {
    ...doc,
    updatedAt: inForce.updatedAt,
    intro: inForce.intro,
    sections: inForce.sections,
    // 요약은 본문이 된 판의 것만 싣는다. 새 판의 요약이 적용일 전 지금 판 위에 뜨지 않게 한다.
    changeSummary: inForce.changeSummary,
    previous: chain.slice(at + 1),
  };
  const notice = next.notice
    ? buildNotice(now, {
        text: next.notice,
        href: `${localePath(locale, `/legal/${doc.slug}`)}#${UPCOMING_VERSION_ANCHOR}`,
        effectiveDate: next.updatedAt,
        leadDays: TERMS_NOTICE_LEAD_DAYS,
        formatDate: (date) => legalDateText(locale, date),
      })
    : null;
  return { doc: current, upcoming, notice };
}
