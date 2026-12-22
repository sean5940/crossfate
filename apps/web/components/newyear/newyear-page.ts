import { notFound } from "next/navigation";

import { pageContext } from "@/i18n/server";
import type { NewyearLocale } from "@/server/newyear/texts";

/** 신년 쪽의 언어를 꺼낸다. 꺼진 언어와 신년 글이 없는 언어는 404 다. */
export async function newyearPageLocale(params: Promise<{ locale: string }>): Promise<NewyearLocale> {
  const { locale } = await pageContext(params);
  if (locale !== "ko" && locale !== "en") notFound();
  return locale;
}
