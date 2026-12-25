/** 만들어 두어야 할 궁합표 파일 목록이다. 만드는 스크립트와 시험이 같은 목록을 읽는다. */
import { createHash } from "node:crypto";

import { ZODIAC_MATCH_LOCALES, type ZodiacMatchLocale } from "@/i18n/zodiac-match-locales";
import { zodiacTablePath } from "@/lib/zodiac-match/paths";

import { printHtml } from "./print-html.mts";

export const FILE_MAX_BYTES = 1_000_000;

export interface TableFile {
  locale: ZodiacMatchLocale;
  pdf: string;
  png: string;
  html: string;
  /** 인쇄본 내용의 지문이다. `manifest.json` 에 적힌 값과 다르면 다시 뽑는다. */
  hash: string;
}

export function listTableFiles(): Promise<readonly TableFile[]> {
  return Promise.all(
    ZODIAC_MATCH_LOCALES.map(async (locale) => {
      const html = await printHtml(locale);
      return { locale, pdf: zodiacTablePath(locale, "pdf"), png: zodiacTablePath(locale, "png"), html, hash: createHash("sha256").update(html).digest("hex").slice(0, 16) };
    }),
  );
}
