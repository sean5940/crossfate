/** 다른 놀이 화면의 끝에 놓는 이름 궁합 링크다. 그 언어에 화면이 없으면 그리지 않는다. */
import type { JSX } from "react";

import { KR_BODY, KR_CAPTION, KrIcon } from "@/components/newyear/kr-ui";
import { Link } from "@/components/ui/Link";
import { NAME_MATCH_ENTRY } from "@/content/name-match/entry";
import { isNameMatchLocale } from "@/i18n/name-match-locales";
import { findPublicPage } from "@/server/seo/public-pages";

export function NameMatchLink({ locale, uxKey, className = "" }: { locale: string; uxKey: string; className?: string }): JSX.Element | null {
  const href = isNameMatchLocale(locale) ? findPublicPage("name_match")?.paths.get(locale) : undefined;
  if (href === undefined || !isNameMatchLocale(locale)) return null;
  const { name, desc } = NAME_MATCH_ENTRY[locale];
  return (
    <Link href={href} prefetch={false} data-ux-key={uxKey} data-cf-template="" className={`flex min-h-14 items-center justify-between gap-3 border-y border-(--kr-seam-line) py-2 ${className}`}>
      <span>
        <span className={`${KR_BODY} block font-bold`}>{name}</span>
        <span className={`${KR_CAPTION} block text-(--kr-text-muted)`}>{desc}</span>
      </span>
      <KrIcon name="next" size={20} />
    </Link>
  );
}
