/** 만들어 두어야 할 입춘첩 파일 목록이다. 만드는 스크립트와 시험이 같은 목록을 읽는다. */
import { createHash } from "node:crypto";

import { paperPath, pdfPath, picturePath } from "@/lib/ipchun/paths";
import { IPCHUN_SHEETS } from "@/lib/ipchun/sheets";

import { paperSvg, pictureHtml, sheetHtml } from "./sheet-html.mts";

/** 그림은 누른 사람만 받지만 휴대폰에서 바로 뜨게 작게 굽는다. */
export const MAX_BYTES = { svg: 200_000, png: 200_000, pdf: 1_500_000 } as const;

export interface IpchunFile {
  form: keyof typeof MAX_BYTES;
  path: string;
  source: string;
  /** 내용의 지문이다. */
  hash: string;
}

export function listFiles(): readonly IpchunFile[] {
  const file = (form: IpchunFile["form"], path: string, source: string): IpchunFile => ({ form, path, source, hash: createHash("sha256").update(source).digest("hex").slice(0, 16) });
  return IPCHUN_SHEETS.flatMap((phrase) => [file("svg", paperPath(phrase.id), paperSvg(phrase)), file("png", picturePath(phrase.id), pictureHtml(phrase)), file("pdf", pdfPath(phrase.id), sheetHtml(phrase))]);
}
