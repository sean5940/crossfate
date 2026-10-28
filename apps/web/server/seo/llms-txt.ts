// TASK-0a 스텁, 몸체는 TASK-7 이 채운다.

export const LLMS_TXT_CONTENT_TYPE = "text/markdown; charset=utf-8";

export const LLMS_TXT_SECTIONS: readonly [
  { lang: "ko"; heading: "## 한국어" },
  { lang: "en"; heading: "## English" },
] = [
  { lang: "ko", heading: "## 한국어" },
  { lang: "en", heading: "## English" },
];

export function buildLlmsTxt(): string {
  return "";
}
