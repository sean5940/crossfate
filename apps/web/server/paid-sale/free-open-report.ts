/**
 * 무료 열기 때 결과·궁합 상세 자리에 펼칠 풀이를 만든다 (UX-epic-20261220-03, ADR-0069 2.8).
 *
 * 구매·열기 단계를 거치지 않고 같은 리포트 내용 포트(`report-content-source.ts`)를 바로 부른다.
 * 그래서 산 사람과 사지 않은 사람이 같은 제목·같은 섹션을 본다.
 * 결과 리포트는 성별이 없으면 만들 수 없다. 그때 올해 문장이 있는 언어(`FORTUNE_CALENDAR_LOCALES`)는 올해 자세한 풀이 세 섹션을 대신 펼친다.
 * 빈 본문 섹션은 거른다. 펼칠 섹션이 없으면 빈 배열을 내고 화면이 불러오기 오류를 그린다.
 */

import "server-only";

import type { AppLocale } from "@/i18n/config";
import { isFortuneCalendarLocale } from "@/i18n/fortune-calendar-locales";
import { fortuneScreens } from "@/i18n/fortune-calendar-screens";
import { periodDeepMessages } from "@/components/fortune-calendar/messages";
import { loadPeriodDeepBody } from "@/server/fortune-calendar/deep-content";
import { kstYear } from "@/server/fortune-calendar/kst-period";
import { getReportContentSource, type ReportSection } from "@/server/open-step/report-content-source";

export type FreeOpenProduct = "luck-deep" | "match-deep";

export interface FreeOpenReportContent {
  /** 리포트가 없으면 null 이고 화면이 기본 제목을 쓴다. */
  title: string | null;
  sections: readonly ReportSection[];
}

function filledSections(sections: readonly ReportSection[]): readonly ReportSection[] {
  return sections.filter((section) => section.title.trim() !== "" && section.body.trim() !== "");
}

async function yearFallback(subjectId: string, now: Date, locale: AppLocale): Promise<FreeOpenReportContent | null> {
  const year = kstYear(now);
  const body = await loadPeriodDeepBody({ product: "year-deep", subjectId, periodKey: String(year), locale });
  if (!body || body.product !== "year-deep") return null;
  return { title: periodDeepMessages(fortuneScreens(locale), "year-deep", String(year), true).title, sections: filledSections(body.sections) };
}

export async function loadFreeOpenReport(
  product: FreeOpenProduct,
  subjectId: string,
  now: Date,
  locale: AppLocale,
): Promise<FreeOpenReportContent> {
  const report = await getReportContentSource().report(product, subjectId, locale);
  if (report) {
    const sections = filledSections(report.sections);
    if (sections.length > 0) return { title: report.title, sections };
  }
  if (product === "luck-deep" && isFortuneCalendarLocale(locale)) {
    const fallback = await yearFallback(subjectId, now, locale);
    if (fallback && fallback.sections.length > 0) return fallback;
  }
  return { title: report?.title ?? null, sections: [] };
}
