/** 세 쪽이 함께 쓰는 틀과 작은 부품이다. */
import Link from "next/link";
import type { JSX, ReactNode } from "react";

import { DdiGreetingSend } from "@/components/newyear/DdiGreetingSend";
import { KR_BODY, KR_CAPTION, KR_DISPLAY, KR_HEADLINE, KR_LABEL, KrIcon, KrPiece } from "@/components/newyear/kr-ui";
import { dateWords } from "@/components/date-tools/messages";
import { frameCopy } from "@/components/ui/frame-copy";
import { PageFrame } from "@/components/ui/PageFrame";
import { dateToolCopy } from "@/content/date-tools";
import { JESA_COMMON } from "@/content/jesa/common";
import { JESA_ENTRY } from "@/content/jesa/entry";
import { JESA_CHECKED, JESA_SOURCES, type JesaSourceKey } from "@/content/jesa/sources";
import { fmt } from "@/i18n/format";
import type { JesaLocale } from "@/i18n/jesa-locales";
import { publicPath } from "@/i18n/public-path";
import { JESA_JIBANG_PATH } from "@/lib/jesa/paths";

import { jesaKey, type JesaPage } from "./keys";

export const READ = "max-w-[680px]";
/** 링크로 뛰어온 제목이 머리줄에 가리지 않게 한다. */
export const ANCHOR = "scroll-mt-20";
export const HEAD_CELL = `${KR_CAPTION} border-b-2 border-(--kr-text) py-2 pr-3 text-left align-bottom font-bold`;
export const CELL = "border-b border-(--kr-seam-line) py-3 pr-3 text-left align-top";

export interface Jump {
  id: string;
  label: string;
}

export function JesaFrame({ page, locale, path, title, jumps, children }: { page: JesaPage; locale: JesaLocale; path: string; title: string; jumps: readonly Jump[]; children: ReactNode }): JSX.Element {
  const homeHref = publicPath(locale, "");
  return (
    <PageFrame
      locale={locale}
      pathname={path}
      title={
        // 넓은 폭에서는 서랍이 서비스 이름을 보인다.
        <Link href={homeHref} prefetch={false} className="flex min-h-12 items-center min-[840px]:hidden">
          {frameCopy(locale).brand}
        </Link>
      }
    >
      <nav aria-label={JESA_COMMON.crumbs} data-print-hide="" data-ux-key={jesaKey(page, "crumbs")}>
        <ol className={`${KR_CAPTION} -mt-4 flex flex-wrap items-center gap-x-2`}>
          <li>
            <Link href={homeHref} prefetch={false} className="inline-flex min-h-9 items-center underline underline-offset-4">
              {JESA_COMMON.home}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page">{title}</li>
        </ol>
      </nav>
      <h1 className={KR_DISPLAY}>{title}</h1>
      <nav aria-label={title} data-print-hide="" data-ux-key={jesaKey(page, "jumps")} className="mt-2">
        <ul className="flex gap-0.5">
          {jumps.map(({ id, label }) => (
            <li key={id} className="flex-auto">
              <a href={`#${id}`} className={`${KR_LABEL} flex min-h-11 items-center justify-center border-b-2 border-(--kr-text-muted) px-1 whitespace-nowrap`}>
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      {children}
    </PageFrame>
  );
}

/** 근거 표지다. 색이 아니라 글로 밝히고 묶음마다 한 번만 붙인다. */
export function Basis({ children }: { children: string }): JSX.Element {
  return (
    <p data-basis="" className={`${KR_CAPTION} mt-1 text-(--kr-text-muted)`}>
      {JESA_COMMON.basis} · {children}
    </p>
  );
}

export function Items({ items, className = "mt-4" }: { items: readonly string[]; className?: string }): JSX.Element {
  return (
    <ul className={`${KR_BODY} ${READ} ${className} space-y-2`}>
      {items.map((item) => (
        <li key={item} className="flex gap-2.5">
          <span aria-hidden="true" className="mt-3 h-0.5 w-2 shrink-0 bg-(--kr-text-muted)" />
          <span className="min-w-0">{item}</span>
        </li>
      ))}
    </ul>
  );
}

/** 이 쪽을 가족에게 보낸다. 넣은 값이 없어 주소만 나간다. */
export function SendPiece({ page, path, text }: { page: JesaPage; path: string; text: string }): JSX.Element {
  const { title, ...words } = JESA_COMMON.send;
  return (
    <div data-print-hide="">
      <KrPiece>
        <h2 className={KR_HEADLINE}>{title}</h2>
        <DdiGreetingSend text={text} path={path} words={words} uxKey={jesaKey(page, "send")} />
      </KrPiece>
    </div>
  );
}

export function More({ page, links }: { page: JesaPage; links: readonly { key: string; label: string; href: string | undefined }[] }): JSX.Element {
  return (
    <div data-print-hide="">
      <KrPiece tone="ssuk">
        <h2 className={KR_HEADLINE}>{JESA_COMMON.more}</h2>
        <ul className="mt-2">
          {links.map(({ key, label, href }) =>
            href === undefined ? null : (
              <li key={key} className="border-t border-(--kr-seam-line)">
                <Link href={href} prefetch={false} data-ux-key={jesaKey(page, `to_${key}`)} className={`${KR_BODY} flex min-h-12 items-center justify-between gap-3 py-2`}>
                  {label}
                  <KrIcon name="next" size={20} />
                </Link>
              </li>
            ),
          )}
        </ul>
      </KrPiece>
    </div>
  );
}

export function Sources({ page, locale, keys }: { page: JesaPage; locale: JesaLocale; keys: readonly JesaSourceKey[] }): JSX.Element {
  const date = dateWords(dateToolCopy(locale).date, JESA_CHECKED).fullWeekday;
  return (
    <KrPiece>
      <h2 className={KR_HEADLINE}>{JESA_COMMON.sources}</h2>
      <p className={`${KR_LABEL} mt-1`}>{fmt(JESA_COMMON.checked, { date })}</p>
      <ul data-ux-key={jesaKey(page, "sources")} className="mt-3 grid gap-x-8 min-[1100px]:grid-cols-2">
        {keys.map((key) => (
          <li key={key}>
            <a href={JESA_SOURCES[key].url} rel="noopener" target="_blank" className={`${KR_LABEL} flex min-h-11 items-center py-1 underline underline-offset-4`}>
              {JESA_SOURCES[key].name}
            </a>
          </li>
        ))}
      </ul>
    </KrPiece>
  );
}

/** 지방을 말하는 글 옆에서 지방 쓰는 법으로 간다. */
export function SeeJibang({ page, locale, className }: { page: JesaPage; locale: JesaLocale; className: string }): JSX.Element {
  return (
    <Link href={publicPath(locale, JESA_JIBANG_PATH)} prefetch={false} data-print-hide="" data-ux-key={jesaKey(page, "to_jibang")} className={`${KR_LABEL} ${className} inline-flex min-h-11 items-center underline underline-offset-4`}>
      {JESA_ENTRY[locale].seeJibang}
    </Link>
  );
}
