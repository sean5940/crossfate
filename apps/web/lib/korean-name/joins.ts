/** 한국 이름 화면이 두 말을 이을 때 넣는 부호다. 번체는 전각 부호를 쓰고 빈칸을 두지 않는다. 태국어는 쉼표 대신 빈칸으로 잇는다. */
import type { KoreanNameLocale } from "@/i18n/korean-name-locales";

export function nameJoins(locale: KoreanNameLocale): { list: string; label: string } {
  if (locale === "zh-hant") return { list: "\uff0c", label: "\uff1a" };
  return { list: locale === "th" ? " " : ", ", label: ": " };
}
