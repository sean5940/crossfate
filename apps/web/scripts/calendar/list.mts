/** 만들어 두어야 할 달력 파일 목록이다. 만드는 스크립트와 시험이 같은 목록을 읽는다. 아직 닫힌 언어도 담는다. */
import { createHash } from "node:crypto";

import type { AppLocale } from "@/i18n/config";
import { CALENDAR_FEEDS, feedPath, sheetPdfPath, sheetPngPath, type CalendarSheet } from "@/lib/calendar/paths";
import { feedText } from "@/server/calendar/ics";

import { printHtml } from "./print-html.mts";

export const FILE_MAX_BYTES = 1_500_000;

export const FILE_LOCALES: readonly AppLocale[] = ["ko", "en", "ja", "zh-hant", "th", "vi"];

export interface SheetFile {
  sheet: CalendarSheet;
  locale: AppLocale;
  pdf: string;
  /** 연간 한 장에만 있다. */
  png: string | null;
  html: string;
  /** 인쇄본 내용의 지문이다. `manifest.json` 에 적힌 값과 다르면 다시 뽑는다. */
  hash: string;
}

export function listSheetFiles(): readonly SheetFile[] {
  return FILE_LOCALES.flatMap((locale) =>
    (["year", "months"] as const).map((sheet) => {
      const html = printHtml(sheet, locale);
      return {
        sheet,
        locale,
        pdf: sheetPdfPath(sheet, locale),
        png: sheet === "year" ? sheetPngPath(locale) : null,
        html,
        hash: createHash("sha256").update(html).digest("hex").slice(0, 16),
      };
    }),
  );
}

export function listFeedFiles(): readonly { path: string; text: string }[] {
  return FILE_LOCALES.flatMap((locale) => CALENDAR_FEEDS.map((feed) => ({ path: feedPath(feed, locale), text: feedText(feed, locale) })));
}
