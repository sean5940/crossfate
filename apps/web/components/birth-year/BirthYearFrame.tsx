/** 나이표·해 소개·삼재 쪽이 함께 쓰는 틀과 이어지는 길이다. */
import Link from "next/link";
import type { JSX, ReactNode } from "react";

import { krSeal } from "@/components/newyear/fonts";
import { KR_BODY, KR_BRAND, KrIcon } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import { PageFrame } from "@/components/ui/PageFrame";
import type { BirthYearLocale } from "@/i18n/birth-year-locales";
import { publicPath } from "@/i18n/public-path";
import { birthYearPack } from "@/server/birth-year/packs";

export function BirthYearFrame({
  locale,
  path,
  children,
}: {
  locale: BirthYearLocale;
  /** 언어 접두어가 없는 지금 주소다. */
  path: string;
  children: ReactNode;
}): JSX.Element {
  return (
    <div className={krSeal.variable}>
      <PageFrame
        locale={locale}
        pathname={publicPath(locale, path)}
        title={
          // 넓은 폭에서는 서랍이 서비스 이름을 보인다.
          <Link
            href={publicPath(locale, "")}
            prefetch={false}
            className="flex min-h-12 items-center min-[840px]:hidden"
          >
            {birthYearPack(locale).copy.nav.home}
          </Link>
        }
      >
        <div className="grid grid-cols-[minmax(0,1fr)] gap-10">{children}</div>
      </PageFrame>
    </div>
  );
}

export interface MoreLink {
  key: string;
  href: string;
  label: string;
}

/** 쪽 끝에서 이어지는 길이다. 첫 줄만 채운 버튼이다. */
export function MoreLinks({
  locale,
  uxKey,
  first,
  rest,
}: {
  locale: BirthYearLocale;
  uxKey: (name: string) => string;
  first: MoreLink;
  rest: readonly MoreLink[];
}): JSX.Element {
  return (
    <nav aria-labelledby="birth-year-more">
      <h2 id="birth-year-more" className={`${KR_BRAND} mb-3`}>
        {birthYearPack(locale).copy.nav.more}
      </h2>
      <Button href={publicPath(locale, first.href)} uxKey={uxKey(`to_${first.key}`)} className="max-w-[560px]">
        {first.label}
      </Button>
      <ul className="mt-4 border-t border-(--kr-seam-line)">
        {rest.map(({ key, href, label }) => (
          <li key={key} className="border-b border-(--kr-seam-line)">
            <Link
              href={publicPath(locale, href)}
              prefetch={false}
              data-ux-key={uxKey(`to_${key}`)}
              className={`${KR_BODY} flex min-h-14 items-center justify-between gap-3 py-2`}
            >
              {label}
              <KrIcon name="next" size={20} />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
