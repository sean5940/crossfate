import { readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { checkLocale } from "./check-locale.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const locales = readdirSync(join(ROOT, "packages/narrate/src/locales")).filter((l) => l !== "ko");

// 번역 파일이 한국어 기준본과 같은 모양이어야 화면이 빈칸이나 {자리}를 드러내지 않는다.
describe("번역 파일", () => {
  it.each(locales)("%s 는 기준본과 키·자리 표시·태그가 같고 한글이 남지 않는다", (locale) => {
    expect(checkLocale(locale)).toEqual([]);
  });
});
