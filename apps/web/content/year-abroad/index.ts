/**
 * 해외 사람에게 한국 설날을 소개하는 글이다(`/en/year/2027`, `/th/year/2027`). 네 언어 글이 다 딸려 오므로 서버에서만 부른다.
 * 날짜와 나이는 틀의 `{이름}` 자리에 계산한 값을 넣는다. 합삭 시각과 띠 이야기는 2027년에 맞춘 글이다.
 *
 * `why.china` 와 `card.china` 는 중국과 같은 시각을 쓰는 도시다. 번체만 타이베이로 적는다.
 * `visit` 은 연휴에 한국에 가는 사람에게 하는 말이다. 새해 공지가 나오면 고친다. 근거와 뺀 이야기는 ADR-0169 에 있다.
 */
import type { AbroadYearLocale } from "@/i18n/birth-year-locales";

import en from "./en.json";
import ja from "./ja.json";
import th from "./th.json";
import zhHant from "./zh-hant.json";

/** `who.note` 는 표 아래에 한 줄 더 적을 말이 있는 언어에만 있다. */
export type AbroadYearCopy = typeof en & { who: { note?: string } };

const COPY: Readonly<Record<AbroadYearLocale, AbroadYearCopy>> = { en, ja, "zh-hant": zhHant, th };

export function abroadYearCopy(locale: AbroadYearLocale): AbroadYearCopy {
  return COPY[locale];
}

/** `visit.sources` 와 같은 차례의 주소다. */
export const VISIT_SOURCE_URLS: readonly string[] = [
  "https://english.visitkorea.or.kr/svc/contents/infoHtmlView.do?vcontsId=1567033",
  "https://www.newsis.com/view/NISX20260211_0003510898",
  "https://www.museum.go.kr/MUSEUM/contents/M0101000000.do",
  "https://view.asiae.co.kr/article/2026021309533520068",
  "https://info.korail.com/info/selectBbsNttView.do?bbsNo=199&key=911&nttNo=26019",
  "https://www.korea.kr/news/policyNewsView.do?newsId=148970171",
  "https://mediahub.seoul.go.kr/archives/2017019",
  "https://english.visitkorea.or.kr/svc/contents/contentsView.do?vcontsId=198570",
];
