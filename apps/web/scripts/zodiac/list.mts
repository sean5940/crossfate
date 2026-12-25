/** 만들어 두어야 할 띠 순서표 목록이다. 만드는 스크립트와 시험이 같은 목록을 읽는다. */
import { createHash } from "node:crypto";

import { ZODIAC_LOCALES } from "@/i18n/zodiac-locales";
import { posterPdfPath, posterPngPath } from "@/lib/zodiac/paths";

import { posterHtml, type PosterForm } from "./poster-html.mts";

export const FILE_MAX_BYTES = 1_500_000;

export interface PosterFile {
  form: PosterForm;
  path: string;
  html: string;
  /** 순서표 내용의 지문이다. 인형 그림의 판 값도 주소로 들어 있다. */
  hash: string;
}

export function listPosters(): readonly PosterFile[] {
  return ZODIAC_LOCALES.flatMap((locale) =>
    (["png", "pdf"] as const).map((form) => {
      const html = posterHtml(locale, form);
      return { form, path: form === "png" ? posterPngPath(locale) : posterPdfPath(locale), html, hash: createHash("sha256").update(html).digest("hex").slice(0, 16) };
    }),
  );
}
