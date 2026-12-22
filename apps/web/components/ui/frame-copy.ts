/** 공통 틀의 문구를 언어로 고른다. */
import type { AppLocale } from "@/i18n/config";
import en from "@/i18n/en/frame.json";
import ko from "@/i18n/ko/frame.json";
import { screenMessages } from "@/lib/i18n/stretch";

const COPY: Readonly<Record<AppLocale, (typeof ko)["frame"]>> = screenMessages({ ko: ko.frame, en: en.frame });

export function frameCopy(locale: AppLocale): (typeof ko)["frame"] {
  return COPY[locale];
}
