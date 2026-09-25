import { notFound } from "next/navigation";

import type { Locale } from "@crossfate/narrate";

import { isEnabledLocale } from "./config";
import { getMessages } from "./messages";

/** 페이지 매개변수의 언어를 확인한다. 켜지 않은 언어면 404 로 보낸다. */
export function pageLocale(value: string): Locale {
  if (!isEnabledLocale(value)) notFound();
  return value;
}

/** 페이지에서 언어와 그 언어의 문구를 함께 꺼낸다. */
export async function pageContext(params: Promise<{ locale: string }>) {
  const locale = pageLocale((await params).locale);
  return { locale, ...getMessages(locale) };
}
