import type { Metadata } from "next";
import Link from "next/link";

import { localePath } from "@/i18n/config";
import { pageContext } from "@/i18n/server";

type Params = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { ui } = await pageContext(params);
  return { title: ui.deleted.metaTitle, robots: { index: false, follow: false } };
}

/** 결과를 지운 뒤 오는 화면. 무엇이 지워졌고 무엇이 남는지 밝힌다. */
export default async function DeletedPage({ params }: Params) {
  const { locale, ui } = await pageContext(params);
  const t = ui.deleted;

  return (
    <main className="mx-auto w-full max-w-md px-6 pt-20 sm:pt-28">
      <h1 className="font-display text-3xl font-bold">{t.title}</h1>
      <div className="mt-5 space-y-3">
        {t.body.map((p) => (
          <p key={p} className="text-[14px] leading-relaxed text-[var(--color-text)]/85">
            {p}
          </p>
        ))}
      </div>
      <Link
        href={localePath(locale, "/")}
        className="mt-10 flex h-12 items-center justify-center rounded-full border border-[var(--color-line)] text-[14px] font-semibold"
      >
        {t.home}
      </Link>
    </main>
  );
}
