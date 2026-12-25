"use client";

import type { ReactNode } from "react";

import { provideNewyearCopy, type NewyearCopyBundle } from "@/components/newyear/newyear-copy";
import type { NewyearLocale } from "@/i18n/newyear-locales";

/**
 * 서버가 준 지금 언어의 문구를 브라우저 쪽 `newyear-copy` 에 채운다.
 * 자식이 그려지기 전에 있어야 해서 effect 가 아니라 그리는 동안 채운다. 부모가 늘 자식보다 먼저 그려진다.
 */
export function NewyearCopySeed({
  locale,
  copy,
  children,
}: {
  locale: NewyearLocale;
  copy: NewyearCopyBundle;
  children: ReactNode;
}) {
  provideNewyearCopy(locale, copy);
  return children;
}
