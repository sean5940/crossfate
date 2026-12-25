/** 만들어 두어야 할 육십갑자 한 장의 목록이다. 만드는 스크립트와 시험이 같은 목록을 읽는다. */
import { createHash } from "node:crypto";

import { GANJI_POSTER_PDF, GANJI_POSTER_PNG } from "@/lib/ganji/paths";

import { posterHtml, type PosterForm } from "./poster-html.mts";

export const FILE_MAX_BYTES = 1_500_000;

export interface PosterFile {
  form: PosterForm;
  path: string;
  html: string;
  /** 내용의 지문이다. */
  hash: string;
}

export function listPosters(): readonly PosterFile[] {
  return (["png", "pdf"] as const).map((form) => {
    const html = posterHtml(form);
    return { form, path: form === "png" ? GANJI_POSTER_PNG : GANJI_POSTER_PDF, html, hash: createHash("sha256").update(html).digest("hex").slice(0, 16) };
  });
}
