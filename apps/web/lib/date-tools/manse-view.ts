/**
 * 만세력 결과 화면과 일간 글 한 언어를 받는다. 활자·그림·글이 첫 화면 묶음에 들어가지 않게 결과를 그리려 할 때 처음 부른다.
 */
import type { AppLocale } from "@/i18n/config";

type ManseDayCopy = typeof import("@/content/date-tools/manse/day/ko.json");

const TEXTS: Readonly<Record<AppLocale, () => Promise<{ default: ManseDayCopy }>>> = {
  ko: () => import("@/content/date-tools/manse/day/ko.json"),
  en: () => import("@/content/date-tools/manse/day/ko.json"),
  ja: () => import("@/content/date-tools/manse/day/ko.json"),
  "zh-hant": () => import("@/content/date-tools/manse/day/ko.json"),
  th: () => import("@/content/date-tools/manse/day/ko.json"),
  vi: () => import("@/content/date-tools/manse/day/ko.json"),
};

export interface ManseView {
  ManseResult: typeof import("@/components/date-tools/ManseResult").ManseResult;
  day: ManseDayCopy;
}

export async function loadManseView(locale: AppLocale): Promise<ManseView> {
  const [{ ManseResult }, { default: day }] = await Promise.all([import("@/components/date-tools/ManseResult"), TEXTS[locale]()]);
  return { ManseResult, day };
}
