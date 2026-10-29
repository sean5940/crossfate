"use client";

import Link from "next/link";

import { useI18n } from "@/i18n/client";
import { localePath } from "@/i18n/config";

/**
 * 찾을 수 없는 화면의 표시 부분.
 *
 * 언어 레이아웃 안쪽이라 화면 언어 문구를 쓸 수 있다. not-found 는 params 를 받지 못해서
 * 레이아웃이 넘긴 문구(I18nProvider)를 읽는다. 라우트마다 uxKey 만 다르게 넘겨 쓴다.
 */
export function NotFoundScreen({ uxKey }: { uxKey: string }) {
  const { locale, t: messages } = useI18n();
  const t = messages.notFound;

  return (
    <main data-ux-key={uxKey} className="mx-auto w-full max-w-md px-6 pt-20 text-center sm:pt-28">
      <p className="font-display text-xs tracking-[0.35em] text-[var(--color-gold)]/70">404</p>
      <h1 className="mt-4 font-display text-3xl font-bold">{t.title}</h1>
      <p className="mt-4 text-[14px] leading-relaxed text-[var(--color-muted)]">{t.body}</p>
      <div className="mt-10 flex gap-2">
        <Link
          href={localePath(locale, "/")}
          className="flex h-12 flex-1 items-center justify-center rounded-full border border-[var(--color-line)] text-[14px] font-semibold"
        >
          {t.home}
        </Link>
        <Link
          href={localePath(locale, "/birth")}
          className="flex h-12 flex-1 items-center justify-center rounded-full bg-[var(--color-gold)] text-[14px] font-semibold text-[var(--color-ink)]"
        >
          {t.birth}
        </Link>
      </div>
    </main>
  );
}
