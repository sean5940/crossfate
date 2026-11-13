/**
 * 리포트 내용 포트다 (ADR-0001 6절 `ReportContentSource`). 시험이 이 모듈을 대역으로 바꾸는 지점이다.
 *
 * 저장된 결과·궁합을 읽어 결과 페이지와 궁합 페이지가 유료 본문을 만드는 계산을 그대로 따라가고,
 * 그 리포트를 `report-sections.ts` 로 제목과 섹션 문자열로 편다. 리포트가 없으면 null 이다.
 * 리포트 언어는 끝 선택 인자 `locale` 로 정하고 없으면 `ko` 다.
 * 앱 코드는 `report-content.ts` 만 이 모듈을 부른다.
 * 시험은 `vi.mock` 으로 이 모듈을 바꿔 픽스처 리포트를 낸다.
 */

import "server-only";

import { crossRead } from "@crossfate/axes";
import { computeAll } from "@crossfate/engines";
import { matchRead } from "@crossfate/match";
import {
  buildLuckReport,
  buildMatchProfile,
  buildMatchReport,
  buildProfile,
  fallbackNames,
} from "@crossfate/narrate";

import type { AppLocale } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import { getMatch, getReading } from "@/lib/store";
import { FIXED_READING_REFERENCE_TIME } from "@/server/reading-reference-time";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import { luckReportToContent, matchReportToContent } from "./report-sections";

export interface ReportSection {
  title: string;
  body: string;
}

export interface ReportContent {
  title: string;
  sections: ReportSection[];
}

export interface ReportContentSource {
  /** 리포트가 없으면 null 이다. */
  report(product: PremiumProduct, subjectId: string, locale?: AppLocale): Promise<ReportContent | null>;
}

// 결과 페이지의 `buildLuckReport` 호출과 같은 순서다. 성별이 없어 열 해 흐름을 못 만들면 리포트가 없다.
async function luckContent(subjectId: string, locale: AppLocale): Promise<ReportContent | null> {
  const stored = await getReading(subjectId);
  if (!stored) return null;

  const report = buildLuckReport(computeAll(stored.input, FIXED_READING_REFERENCE_TIME), locale);
  if (!report) return null;

  return luckReportToContent(report, getMessages(locale).ui);
}

// 궁합 페이지의 `buildMatchReport` 호출과 같은 순서다. 축을 합치는 순서도 같다.
async function matchContent(subjectId: string, locale: AppLocale): Promise<ReportContent | null> {
  const match = await getMatch(subjectId);
  if (!match) return null;

  const [a, b] = await Promise.all([getReading(match.a), getReading(match.b)]);
  if (!a || !b) return null;

  const fallback = fallbackNames(locale);
  const nameA = a.nickname ?? fallback.first;
  const nameB = b.nickname ?? fallback.second;

  const readingsA = computeAll(a.input, FIXED_READING_REFERENCE_TIME);
  const readingsB = computeAll(b.input, FIXED_READING_REFERENCE_TIME);
  const crossA = crossRead(readingsA);
  const crossB = crossRead(readingsB);
  const reading = matchRead(crossA, crossB);

  const profile = buildMatchProfile(
    reading,
    { name: nameA, profile: buildProfile(crossA, a.nickname, locale) },
    { name: nameB, profile: buildProfile(crossB, b.nickname, locale) },
    locale,
  );

  const report = buildMatchReport(
    [...profile.strengths, ...profile.ordinary, ...profile.frictions, ...profile.neutral],
    crossA,
    crossB,
    readingsA,
    readingsB,
    nameA,
    nameB,
    locale,
  );

  return matchReportToContent(report, getMessages(locale).ui);
}

export function getReportContentSource(): ReportContentSource {
  return {
    report: (product, subjectId, locale = "ko") =>
      product === "luck-deep" ? luckContent(subjectId, locale) : matchContent(subjectId, locale),
  };
}
